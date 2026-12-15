// Local analysis only. A take's audio and original cues stay intact. The drawing
// track can be rebuilt without requesting another voice or changing the cut clock.
import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const FPS = 24;
const inFlight = new Map();
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Each frame covers exactly 2,000 samples. Do not accumulate rounded frame durations.
export async function loudnessOf(wav) {
  const { stdout: pcm } = await run(
    'ffmpeg',
    ['-v', 'error', '-nostdin', '-i', wav, '-ac', '1', '-ar', '48000', '-f', 's16le', '-'],
    { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 },
  );
  const levels = [];
  for (let start = 0; start < pcm.length; start += 4000) {
    let sum = 0;
    const end = Math.min(start + 4000, pcm.length);
    for (let i = start; i < end; i += 2) sum += (pcm.readInt16LE(i) / 32768) ** 2;
    levels.push(Math.sqrt((sum * 2) / (end - start)));
  }
  const peak = Math.max(0.001, [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.95)] || 0);
  return levels.map((level) => Math.min(1, Math.round((1000 * level) / peak) / 1000));
}

// Rhubarb 1.14's optional diagnostic log gives the sounds inside a long mouth
// hold. Its JSON mouth cues are the fallback when the log format is different.
export function readSounds(log) {
  const phones = [];
  for (const [, a, b, name] of log.matchAll(/##phone\[(\d+\.\d+)-(\d+\.\d+)\]: (\w+)/g))
    if (+b > +a) phones.push([+a, +b, name]);
  return phones;
}

async function measure(wav, words, rhubarb) {
  const folder = await mkdtemp(join(tmpdir(), 'sitcom-lips-'));
  const script = join(folder, 'words.txt'),
    trace = join(folder, 'sounds.log');
  try {
    if (words) await writeFile(script, words + '\n');
    const { stdout } = await run(
      rhubarb,
      [
        '-q',
        '--threads',
        '2',
        '-f',
        'json',
        '--logLevel',
        'Debug',
        '--logFile',
        trace,
        ...(words ? ['-d', script] : []),
        wav,
      ],
      { timeout: 120000, maxBuffer: 8 * 1024 * 1024 },
    );
    const cues = JSON.parse(stdout).mouthCues.map(({ start, end, value }) => [start, end, value]);
    if (
      !cues.length ||
      !cues.every(([a, b, k]) => Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b >= a && /^[A-HX]$/.test(k))
    )
      throw new Error('Invalid mouth cues');
    const log = await readFile(trace, 'utf8').catch(() => '');
    const phones = readSounds(log);
    const heard = [...log.matchAll(/##utterance\[[^\]]+\]: (.+)/g)].map((m) => m[1]).join(' ');
    return { cues, phones, heard, levels: await loudnessOf(wav) };
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

// A different delivery, playback speed or spoken text deserves a new analysis.
// Cache raw observations, so changing interpolation never reruns recognition.
export async function analyseSpeech({ wav, text, rhubarb, cache }) {
  const words = (text ?? '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const key = hash(JSON.stringify(['guided-v1', hash(await readFile(wav)), words]));
  const path = join(cache, key + '.json');
  if (!inFlight.has(path)) {
    const task = async () => {
      const saved = await readFile(path, 'utf8')
        .then(JSON.parse)
        .catch(() => null);
      if (saved?.key === key && saved.data && saved.check === hash(JSON.stringify(saved.data))) return saved.data;
      if (!rhubarb) throw new Error('Rhubarb unavailable');
      const data = await measure(wav, words, rhubarb);
      const temp = path + '.' + randomUUID() + '.tmp';
      try {
        await mkdir(cache, { recursive: true });
        await writeFile(temp, JSON.stringify({ key, check: hash(JSON.stringify(data)), data }));
        await rename(temp, path);
      } catch (error) {
        // Read-only take folders should still get the measured track.
        await rm(temp, { force: true }).catch(() => {});
        return { ...data, cacheWarning: 'measurements could not be saved (' + (error.code ?? 'write failed') + ')' };
      }
      return data;
    };
    inFlight.set(
      path,
      task().finally(() => inFlight.delete(path)),
    );
  }
  return inFlight.get(path);
}

// Sounds map to visible poses, not letters in the script. I is spread "ee",
// R a relaxed rounded vowel, Q the shallow funnel for "sh", Y a tongue tip.
const shapes = {
  M: 'A',
  P: 'A',
  B: 'A',
  V: 'G',
  F: 'G',
  L: 'H',
  W: 'F',
  UW: 'F',
  IY: 'I',
  IH: 'I',
  Y: 'I',
  R: 'R',
  ER: 'R',
  UH: 'R',
  SH: 'Q',
  CH: 'Q',
  JH: 'Q',
  ZH: 'Q',
  DH: 'Y',
  TH: 'Y',
  AO: 'E',
  OW: 'E',
  EH: 'C',
  EY: 'C',
  AH: 'C',
  Schwa: 'C',
  HH: 'C',
  AA: 'D',
  AE: 'D',
  AY: 'D',
  AW: 'D',
  OY: 'E',
  S: 'B',
  Z: 'B',
  T: 'B',
  D: 'B',
  N: 'B',
  NG: 'B',
  K: 'B',
  G: 'B',
};
const at = (cues, sec) => cues.find(([s, e]) => sec >= s && sec < e)?.[2];
const frame = (t) => Math.round(t * FPS);
const contact = (k) => k === 'A' || k === 'G';

function runs(track) {
  const spans = [];
  for (let start = 0; start < track.length; ) {
    let end = start + 1;
    while (end < track.length && track[end] === track[start]) end++;
    spans.push({ start, end, key: track[start] });
    start = end;
  }
  return spans;
}

function landmarks(phones, cues) {
  // If sound detail is absent or incomplete, still protect measured closures.
  const marks = phones.filter(([, , name]) => contact(shapes[name])).map(([s, e, name]) => [s, e, shapes[name]]);
  for (const [s, e, k] of cues) if (contact(k) && !marks.some(([a, b]) => b > s && a < e)) marks.push([s, e, k]);
  return marks;
}

// Compare in speaking order. A recognizer can split GPU into three letters
// or insert a filler word even if it found each word in the script.
function reviewWords(text, heard) {
  const digits = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const tokens = (s) =>
    s
      .toLowerCase()
      .replaceAll('’', "'")
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\$(\d)\b(?![.,]\d)/g, (_, n) => digits[n] + (n === '1' ? ' dollar' : ' dollars'))
      .match(/[\p{L}\d']+/gu) ?? [];
  const wanted = tokens(text),
    got = tokens(heard);
  // A split compound ("micro drama") also sounds the same here.
  if (wanted.join('') === got.join('')) return;
  let i = 0;
  while (i < wanted.length && wanted[i] === got[i]) i++;
  // Do not present the machine's guessed words as a transcript.
  return 'check recognition near “' + wanted.slice(Math.max(0, i - 1), i + 4).join(' ') + '”';
}

export function planLips({ phones = [], cues = [], levels, heard }, count, text = '') {
  const track = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / FPS,
      key = at(cues, t) ?? 'X';
    const phone = phones.find(([s, e]) => t >= s && t < e);
    if (!phone) return phones.length && (levels[i] ?? 0) < 0.08 ? 'X' : key;
    const [s, e, name] = phone;
    if (name === 'Noise') return 'X';
    // Round off the ends of diphthongs (for instance "now" or "go").
    if (e - s >= 0.12 && t > s + (e - s) * 0.6) {
      if (name === 'AW') return 'E';
      if (name === 'OW') return 'F';
      if (name === 'AY' || name === 'EY') return 'I';
    }
    return shapes[name] ?? key;
  });
  const marks = landmarks(phones, cues);
  // Energy is only a veto over a sustained gap. A quiet consonant or a
  // whisper by itself should never make a mouth bounce to rest.
  const low = track.map((_, i) => (levels[i] ?? 0) < 0.035);
  for (const { start, end, key } of runs(low)) {
    if (!key || end - start < 3) continue;
    for (let i = start; i < end; i++) track[i] = 'X';
  }
  // Give even a sub-frame burst one contact frame. Do not borrow from a
  // vowel between two closures (the two P sounds in "people", for example).
  for (const [s, e, key] of marks) {
    const from = Math.min(count - 1, frame(s)),
      to = Math.min(count, Math.max(from + 1, frame(e)));
    if (s >= count / FPS || from < 0) continue;
    for (let i = from; i < to; i++) if (track[i] !== 'A' || key === 'A') track[i] = key;
  }
  // Suppress only a fleeting consonant between like vowels. A vowel
  // between consonants may be the entire visible beat of a fast syllable.
  // Use the unfiltered neighbours so one edit never erases the next beat.
  const raw = track.slice();
  for (let i = 1; i + 1 < count; i++) {
    if (raw[i] === 'B' && raw[i - 1] === raw[i + 1] && 'CDEFIR'.includes(raw[i - 1])) track[i] = raw[i - 1];
  }
  const lips = track.join('');
  const report = checkLips(lips, levels, marks);
  if (heard && text) {
    const warning = reviewWords(text, heard);
    if (warning) report.why.push(warning);
  }
  return { lips, report };
}

export function checkLips(lips, levels, marks = []) {
  const why = [],
    holds = runs(lips);
  const missed = marks.filter(([s, e, key]) => !lips.slice(Math.max(0, frame(s) - 1), frame(e) + 1).includes(key));
  const frozen = holds.filter(({ key, start, end }) => key !== 'X' && end - start >= 12);
  let silent = 0,
    loud = 0,
    still = 0,
    open = 0,
    span = 0,
    longest = 0;
  for (let i = 0; i < lips.length; i++) {
    const v = levels[i] ?? 0;
    if (v >= 0.3) loud++;
    if (v >= 0.3 && lips[i] === 'X') {
      still++;
      longest = Math.max(longest, ++span);
    } else span = 0;
    if (v < 0.05) {
      silent++;
      if ('CDEFHR'.includes(lips[i])) open++;
    }
  }
  if (missed.length) why.push('missing lip contact at ' + missed.map(([s]) => s.toFixed(2) + ' s').join(', '));
  for (const { start, end } of frozen)
    why.push('one mouth shape for ' + (end - start) + ' frames at ' + (start / FPS).toFixed(2) + ' s');
  const shutWhileLoud = loud ? +(still / loud).toFixed(2) : 0;
  const longestShut = +(longest / FPS).toFixed(2);
  const openWhileSilent = silent ? +(open / silent).toFixed(2) : 0;
  if (longestShut >= 0.3 || shutWhileLoud > 0.15)
    why.push(
      'mouth at rest for ' + Math.round(shutWhileLoud * 100) + '% of the loud part, ' + longestShut + ' s at a stretch',
    );
  if (silent >= 8 && openWhileSilent > 0.5)
    why.push('mouth open for ' + Math.round(openWhileSilent * 100) + '% of the silence');
  if (lips.length && !levels.some((v) => v >= 0.05)) why.push('no clear speech in recording');
  if (levels.slice(lips.length + 1).some((v) => v >= 0.3)) why.push('speech may extend past the line');
  return {
    frames: lips.length,
    contacts: marks.length,
    missed: missed.length,
    holds: frozen.length,
    shutWhileLoud,
    longestShut,
    openWhileSilent,
    why,
  };
}

// Give the renderer and the editor identical, seekable line-relative tracks.
// Limit concurrent recognition work even for a large cast.
export async function syncDialogue(lines, source) {
  const reports = [];
  let next = 0;
  async function worker() {
    while (next < lines.length) {
      const index = next++,
        line = lines[index];
      const { wav, text, cache, rhubarb } = source(line);
      let data, method;
      try {
        data = await analyseSpeech({ wav, text, cache, rhubarb });
        method = data.phones.length ? 'sounds' : 'shapes';
      } catch {
        // Existing recordings must remain playable without the optional tool.
        // Never cache this result as a successful recognition.
        data = { cues: line.cues, levels: await loudnessOf(wav) };
        method = 'previous cues';
      }
      const { lips, report } = planLips(data, line.endFrame - line.startFrame, text);
      line.lips = lips;
      if (data.cacheWarning) report.why.push(data.cacheWarning);
      if (method !== 'sounds') report.why.unshift('no detailed sound timings, using ' + method);
      reports[index] = { id: line.id, method, ...report };
    }
  }
  await Promise.all([worker(), worker()]);
  return reports;
}
