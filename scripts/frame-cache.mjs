// The Studio and standalone sketch renderers share one picture cache. Audio is mixed afterwards.
import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, readFile, readdir, rename, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const FPS = 24;
const WEEK = 7 * 24 * 3600 * 1000;

// Turn each frame's SVG into a PNG with rsvg-convert, eight at a time, and feed them in order to one FFmpeg.
// `clocks` is the list of frame numbers to draw, in order.
async function drawFrames(svgAt, clocks, picture, cwd, encoding) {
  const convert = svg => new Promise((done,fail)=>{
    const child = spawn('rsvg-convert',['-f','png'],{cwd,stdio:['pipe','pipe','pipe']}), chunks = [], errors = [];
    child.stdout.on('data',chunk=>chunks.push(chunk));
    child.stderr.on('data',chunk=>errors.push(chunk));
    child.once('error',error=>fail(error.code==='ENOENT' ? new Error('Studio draws frames with rsvg-convert, which is not installed. Install librsvg (on a Mac: brew install librsvg), then render again.') : error));
    child.once('close',code=>code===0 ? done(Buffer.concat(chunks)) : fail(new Error('rsvg-convert could not draw a frame: '+Buffer.concat(errors).toString().slice(0,300))));
    child.stdin.on('error',()=>{});
    child.stdin.end(svg);
  });
  const first = await convert(svgAt(clocks[0]));   // fail early, with a clear message, before FFmpeg starts
  const encoder = spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-',
    ...encoding,'-r',String(FPS),'-f','mp4',picture],{cwd,stdio:['pipe','ignore','pipe']});
  let complaint = '';
  encoder.stderr.on('data',chunk=>{complaint+=chunk;});
  const closed = new Promise((done,fail)=>{
    encoder.once('error',fail);
    encoder.once('close',code=>code===0 ? done() : fail(new Error('FFmpeg could not encode the frames: '+complaint.slice(0,300))));
  });
  encoder.stdin.on('error',()=>{});
  try {
    for (let start=0; start<clocks.length; start+=8) {
      const batch = await Promise.all(clocks.slice(start,start+8).map((clock,index)=>start+index===0 ? first : convert(svgAt(clock))));
      for (const png of batch) if (!encoder.stdin.write(png)) await Promise.race([once(encoder.stdin,'drain'),closed]);
    }
  } catch (error) { encoder.kill(); await closed.catch(()=>{}); throw error; }
  encoder.stdin.end();
  await closed;
}

// Only these IDs come from the drawing counter. Preserve real asset names, numbers and references.
function stableSvg(svg) {
  const serials = new Map();
  return svg.replace(/(id="|url\(#|href="#)((?:head|eye|grey|dots|face|shade|hat|body|back|crop)\d+)(?=[shu]?["\)])/g,
    (_, prefix, id) => {
      if (!serials.has(id)) serials.set(id, serials.size);
      return prefix + 'local-' + serials.get(id);
    });
}

const checksum = data => createHash('sha256').update(data).digest('hex').slice(0, 40);

// Anchor each one-second piece to its shot. Inserting a pause earlier in the scene
// then leaves the boundaries of every subsequent shot exactly where they were.
export async function renderPicture({ svgAt, cuts, frames, picture, cache, cwd, run, master = false, progress = () => {} }) {
  const encoding = ['-c:v','libx264','-preset',master ? 'slow' : 'medium','-crf',master ? '12' : '18','-pix_fmt','yuv420p'];
  const ordered = [...cuts].sort((a,b) => a.from-b.from);
  const tiled = ordered.at(-1)?.to === frames && ordered.every((cut,i) =>
    Number.isInteger(cut.to) && cut.to > cut.from && cut.from === (ordered[i-1]?.to ?? 0));
  const ranges = tiled ? ordered : [{ from:0, to:frames }];
  await mkdir(cache, { recursive:true });
  const entries = await readdir(cache);
  const saved = new Map();
  for (const name of entries) {
    const match = /^([a-f0-9]{40})-([a-f0-9]{40})\.mp4$/.exec(name);
    if (match) saved.set(match[1], { name, digest:match[2] });
  }
  const list = [], active = new Set(), now = new Date(), job = randomUUID();
  let drawn = 0, reused = 0;
  for (const cut of ranges) {
    for (let start = cut.from; start < cut.to; start += FPS) {
      const clocks = Array.from({ length:Math.min(cut.to-start,FPS) }, (_,i) => start+i);
      const hash = createHash('sha256').update(JSON.stringify([FPS, encoding]));
      const held = new Map();
      let bytes = 0;
      for (const clock of clocks) {
        const svg = svgAt(clock);
        hash.update(stableSvg(svg)).update('\0');
        if ((bytes += svg.length) < 64e6) held.set(clock, svg);
      }
      const key = hash.digest('hex').slice(0,40);
      let entry = saved.get(key);
      if (entry && !active.has(entry.name)) {
        const file = join(cache,entry.name);
        const data = await readFile(file).catch(error => {
          if (error.code !== 'ENOENT') throw error;
        });
        if (!data || checksum(data) !== entry.digest) entry = null;
        else await utimes(file,now,now);
      }
      if (entry) reused += clocks.length;
      else {
        const partial = join(cache,job+'.partial');
        try {
          await drawFrames(clock => held.get(clock) ?? svgAt(clock), clocks, partial, cwd, encoding);
          const digest = checksum(await readFile(partial));
          entry = { name:key+'-'+digest+'.mp4', digest };
          await rename(partial,join(cache,entry.name));
          saved.set(key,entry);
          drawn += clocks.length;
        } finally { await rm(partial,{force:true}); }
      }
      active.add(entry.name);
      // Relative, generated names let FFmpeg use safe mode, even in folders with spaces or apostrophes.
      list.push(`file '${entry.name}'\nduration ${(clocks.length/FPS).toFixed(9)}\n`);
      progress({drawn,reused,frames});
    }
  }
  const manifest = resolve(cache,job+'.txt');
  try {
    await writeFile(manifest,list.join(''));
    await run('ffmpeg',['-v','error','-y','-f','concat','-i',manifest,'-c','copy','-video_track_timescale','24000',picture]);
    await rename(manifest,join(cache,'join.txt'));
  } finally { await rm(manifest,{force:true}); }
  for (const name of entries) {
    if (active.has(name) || !/^(?:[a-f0-9]{40}(?:-[a-f0-9]{40})?\.mp4|[a-f0-9-]+\.partial)$/.test(name)) continue;
    const path = join(cache,name);
    const info = await stat(path).catch(error => { if (error.code !== 'ENOENT') throw error; });
    if (info && now-info.mtime > WEEK) await rm(path,{force:true});
  }
  return {drawn,reused};
}
