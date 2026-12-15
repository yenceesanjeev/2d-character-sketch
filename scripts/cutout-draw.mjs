// Cutout drawing: the simple-shape cast accepted in D067, and the code that directs it through a scene.
// This file has no Node or browser dependencies, so the Studio composition page and the command-line
// tool both import it and draw identical frames. Look rules: .agents/skills/cutout-characters/SKILL.md.
import { builtIn, dress, inserts, paint, wash, washBehind } from './cutout-sets.mjs';

// ---- Shared colours and drawing helpers ---------------------------------------------------------
const C = { white:'#ffffff', ink:'#2b2024', mouthLine:'#6b3324', mouth:'#5a231f', tongue:'#d0716a', teeth:'#fbf5e8' };
const EDGE = 1.8;
const shape = (fill, edge, d) => `<path fill="${fill}" stroke="${edge}" stroke-width="${EDGE}" stroke-linejoin="round" d="${d}"/>`;
const oval = (fill, edge, cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${edge}" stroke-width="${EDGE}"/>`;
const line = (color, width, d) => `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const tube = (d, width, fill, edge) => line(edge, width+EDGE*2, d)+line(fill, width, d);
export const mix = (a, b, t) => a+(b-a)*t;
export const mixPoint = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const rad = degrees => degrees*Math.PI/180;
let serial = 0;

// ---- Mouth chart: the nine shapes Rhubarb measures from a recording, plus a held smirk --------
const open = (h, w = 13) => `M${-w} 1Q0 -10 ${w} 1Q${w-2} ${h} 0 ${h+1}Q${2-w} ${h} ${-w} 1Z`;
const teeth = (w = 11) => `<path fill="${C.teeth}" d="M${2-w} 0Q0 -8.5 ${w-2} 0L${w-3} 2.4Q0 -4.6 ${3-w} 2.4Z"/>`;
const cavity = (h, w) => shape(C.mouth, C.mouthLine, open(h, w));
export const mouths = {
  X:line(C.mouthLine, 3, 'M-11 0Q0 5 11 -1'),
  S:line(C.mouthLine, 3, 'M-11 2Q3 7 13 -4'),
  A:line(C.mouthLine, 3, 'M-10 0Q0 2 10 0'),
  J:line(C.mouthLine, 3, 'M-13 -3Q0 10 13 -3'),
  N:line(C.mouthLine, 3, 'M-10 3Q0 -4 10 3'),
  W:line(C.mouthLine, 3, 'M-11 1Q-5 -4 0 0Q5 4 11 -1'),
  B:shape(C.teeth, C.mouthLine, 'M-12 0Q0 -6 12 0Q0 7 -12 0Z'),
  C:cavity(9)+teeth()+`<ellipse cx="0" cy="7" rx="6" ry="2.6" fill="${C.tongue}"/>`,
  D:cavity(15, 13.5)+teeth(11.5)+`<ellipse cx="0" cy="11" rx="7" ry="3.6" fill="${C.tongue}"/>`,
  E:cavity(10, 9.5)+teeth(8),
  F:`<ellipse cx="0" cy="1" rx="5" ry="5.6" fill="${C.mouth}" stroke="${C.mouthLine}" stroke-width="1.6"/>`,
  G:shape(C.teeth, C.mouthLine, 'M-11 0Q0 -6 11 0L10 3.5Q0 -1 -10 3.5Z'),
  H:cavity(10)+teeth()+`<ellipse cx="0" cy="3" rx="6" ry="3" fill="${C.tongue}"/>`,
  // Added 2026-11-26, for faces rather than speech: a pout, a tongue out, a yawn or wail, a queasy wobble,
  // a deep frown, gritted teeth and a trembling lip.
  P:`<ellipse cx="0" cy="1" rx="4.6" ry="3.6" fill="${C.mouthLine}"/>`,
  T:line(C.mouthLine, 3, 'M-12 -2Q0 8 12 -2')+`<path fill="${C.tongue}" stroke="${C.mouthLine}" stroke-width="1.4" d="M-5 3.4Q-6 13 0 13.5Q6 13 5 3.4Z"/>`,
  O:`<ellipse cx="0" cy="4" rx="10" ry="13" fill="${C.mouth}" stroke="${C.mouthLine}" stroke-width="1.8"/><ellipse cx="0" cy="12" rx="6" ry="3.6" fill="${C.tongue}"/>`,
  Z:line(C.mouthLine, 3, 'M-13 1Q-9.5 -4 -6.5 1T0 1T6.5 1T13 1'),
  U:line(C.mouthLine, 3, 'M-13 6Q0 -8 13 6'),
  K:shape(C.teeth, C.mouthLine, 'M-13 -4Q0 -6.5 13 -4Q15.5 1 13 6Q0 8.5 -13 6Q-15.5 1 -13 -4Z')+line(C.mouthLine, 1.2, 'M-13.5 1H13.5M-6.5 -4.6V6.6M0 -5V7M6.5 -4.6V6.6'),
  L:line(C.mouthLine, 3, 'M-8 3Q-4 -2 0 2T8 1'),
};

// Extra poses for a speaking screen or robot. Keep these sounds separate
// from the permanent expressions Studio lets a user design.
const screenLips = {
  I:shape(C.teeth,C.mouthLine,'M-13 0Q0 -5 13 0Q0 10 -13 0Z'),
  R:cavity(6,8)+teeth(6),
  Q:oval(C.mouth,C.mouthLine,0,1,8,3.7),
  Y:cavity(6,11)+teeth(9)+oval(C.tongue,C.mouthLine,0,4,5,2),
};

// ---- Expressions: only the lids and brows change. `near` is the eye closer to the camera --------
const brows = (lift = 0, tilt = 0, arch = 2.5) => ({ lift, tilt, arch });
const both = (lift, tilt, arch) => ({ near:brows(lift, tilt, arch), far:brows(lift, tilt, arch) });
export const expressions = {
  neutral:  { mouth:'X', ...both(0, 0, 2.5) },
  // Quiet dialogue choices. Both eyes stay open, and there is no extra head movement.
  attentive: { mouth:'X', big:1.04, ...both(2.5,-.6,3) },
  unsure:    { mouth:'W', lid:.08, gaze:[-2,1], ...both(2,-3,1.5) },
  dubious:   { mouth:'A', lid:.26, gaze:[3,0], ...both(-1,1.6,1) },
  dry:       { mouth:'A', lid:.22, ...both(0,0,.5) },
  fond:      { mouth:'J', lid:.14, ...both(1,-2,3) },
  amused:    { mouth:'S', lid:.12, ...both(2,.4,3.4) },
  resigned:  { mouth:'N', lid:.32, gaze:[0,2], ...both(.4,-.5,1) },
  concerned: { mouth:'N', big:1.02, ...both(1,-3,1) },
  serene:    { mouth:'X', lid:.15, ...both(1,-.5,3) },
  happy:     { mouth:'J', lid:.08, ...both(2,-1,3.5) },
  laugh:    { mouth:'D', eyes:'happy', ...both(6, -2, 6) },
  offer:    { mouth:'C', big:1.12, ...both(5, -2, 4) },
  smug:      { mouth:'S', lid:.26, near:brows(2.6,-.5,3), far:brows(1.6,.5,2.5) },
  wink:     { mouth:'S', wink:true, near:brows(0, 1, 2), far:brows(5, -1, 4) },
  defiant:  { mouth:'S', lid:.24, slant:1.2, near:brows(6, -2, 4), far:brows(-2, 5, 0) },
  skeptical: { mouth:'A', lid:.29, near:brows(1.8,1,2.8), far:brows(.6,1.5,1.8) },
  sideeye:  { mouth:'A', lid:.32, gaze:[6, 0], ...both(-1, 1, 0) },
  eyeroll:  { mouth:'A', lid:.1, gaze:[2, -7], ...both(5, -1, 3) },
  thinking:  { mouth:'W', gaze:[3,-3], ...both(2,-.6,2.5) },
  stern:    { mouth:'A', lid:.3, slant:2.4, ...both(-3, 5, 0) },
  angry:    { mouth:'N', lid:.36, slant:4, ...both(-5, 8, 0) },
  annoyed:  { mouth:'A', lid:.45, ...both(-2, 2, 0) },
  bored:     { mouth:'A', lid:.38, ...both(0,0,0) },
  tired:    { mouth:'A', lid:.4, ...both(0, -3, 1) },
  worried:   { mouth:'A', big:1.04, ...both(2,-3.5,1) },
  curious:   { mouth:'X', big:1.06, ...both(3.5,-1,3.8) },
  sheepish: { mouth:'W', gaze:[-4, 2], ...both(4, -5, 1) },
  sad:      { mouth:'N', lid:.22, gaze:[0, 3], ...both(3, -8, 0) },
  pained:   { mouth:'B', eyes:'squeeze', ...both(-2, 6, 0) },
  surprised:{ mouth:'F', eyes:'wide', ...both(8, -1, 5) },
  shocked:  { mouth:'D', eyes:'wide', big:1.1, ...both(9, -3, 4) },
  // Added 2026-11-26. These use layers the first 24 did not have: tears, a sweat drop, a blush, a colour over
  // the face (`tint`), eyes drawn as something other than dots, and a small mark beside the head.
  teary:    { mouth:'L', big:1.1, tears:'drop', gaze:[0, 2], ...both(4, -7, 1) },
  crying:   { mouth:'O', eyes:'squeeze', tears:'stream', ...both(3, -8, 0) },
  embarrassed:{ mouth:'W', blush:true, gaze:[-4, 3], ...both(3, -4, 1) },
  nervous:  { mouth:'K', big:1.05, sweat:true, ...both(5, -5, 1) },
  relieved: { mouth:'X', eyes:'shut', sweat:true, ...both(4, -4, 3) },
  scared:   { mouth:'K', eyes:'wide', big:1.1, tint:'#bcd3ea', sweat:true, ...both(8, -6, 1) },
  furious:  { mouth:'K', lid:.3, slant:4.5, tint:'#d8412f', mark:'vein', ...both(-6, 9, 0) },
  disgusted:{ mouth:'U', lid:.42, near:brows(-4, 6, 0), far:brows(3, 2, 2) },
  sick:     { mouth:'Z', lid:.36, tint:'#8fb05c', ...both(2, -5, 0) },
  pout:     { mouth:'P', lid:.2, ...both(-2, 3, 0) },
  innocent: { mouth:'P', gaze:[5, -5], ...both(6, -1, 4) },
  cheeky:   { mouth:'T', wink:true, near:brows(0, 1, 2), far:brows(5, -1, 4) },
  proud:     { mouth:'J', lid:.2, ...both(2.5,0,3) },
  excited:  { mouth:'D', eyes:'star', ...both(8, -2, 6) },
  smitten:  { mouth:'J', eyes:'heart', blush:true, ...both(5, -2, 5) },
  confused: { mouth:'W', mark:'question', gaze:[0, -2], near:brows(7, -2, 5), far:brows(-2, 3, 0) },
  dizzy:    { mouth:'Z', eyes:'spiral', ...both(2, -3, 1) },
  dazed:    { mouth:'T', eyes:'cross', ...both(1, -2, 1) },
  yawn:     { mouth:'O', eyes:'squeeze', ...both(4, -3, 3) },
  asleep:   { mouth:'A', eyes:'shut', mark:'zzz', ...both(1, -2, 2) },
  // Added 2026-11-27 for agents, and anyone else: a typing bubble beside the head, and a spinner while waiting.
  typing:   { mouth:'X', mark:'typing', gaze:[3, -2], ...both(2, -1, 3) },
  loading:  { mouth:'A', mark:'loading', lid:.12, gaze:[0, -3], ...both(1, 0, 2) },
};

// ---- Hair styles: a mass behind the head, a fringe over the forehead, optional strands and extras
export const hairStyles = {
  swept:  { rx:5, ry:47, fringe:'M-56 -72C-60 -152 60 -152 56 -76C52 -90 42 -100 28 -101C6 -102 -22 -98 -40 -86Q-50 -80 -56 -72Z',
            strands:'M-34 -104Q-10 -117 22 -108M-22 -116Q2 -126 30 -116', lift:[[14, -67, 26, 11, -10]] },
  part:   { rx:4, ry:45, fringe:'M-56 -72C-60 -150 60 -150 56 -76C54 -92 46 -102 30 -104C10 -106 -14 -105 -34 -96Q-48 -88 -56 -72Z',
            strands:'M-30 -98Q-27 -118 -16 -129M-12 -109Q8 -117 30 -111' },
  unkempt:{ rx:5, ry:46, fringe:'M-56 -80C-60 -150 60 -150 56 -82C50 -100 38 -110 22 -110C4 -112 -20 -110 -38 -100Q-50 -92 -56 -80Z',
            strands:'M-26 -117Q-6 -125 16 -119', lift:[[-20, -64, 6, 9, -34], [24, -65, 6, 8, 30]] },
  short:  { rx:3, ry:44, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'' },
  fluffy: { rx:8, ry:50, fringe:'M-58 -70C-62 -152 62 -152 58 -72C52 -88 44 -94 34 -89C24 -100 10 -100 2 -90C-8 -100 -24 -100 -32 -89C-42 -96 -52 -86 -58 -70Z',
            strands:'', lift:[[-24, -62, 22, 16, 0], [4, -70, 24, 17, 0], [30, -62, 20, 15, 0]] },
  long:   { rx:6, ry:47, long:true, fringe:'M-56 -72C-60 -152 60 -152 56 -76C52 -90 42 -100 28 -101C6 -102 -22 -98 -40 -86Q-50 -80 -56 -72Z', strands:'' },
  bun:    { rx:3, ry:44, bun:true, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'' },
  bald:   { rx:0, ry:0, bald:true, fringe:'', strands:'' },
  // Added 2026-11-12 as a first batch to choose from. `fall` is how far down the side locks hang (22 is the
  // `long` length, 2 is the chin). `tail` is a ponytail behind the head, seen only as the head turns. `pig` is a
  // pair of pigtails that go round with the head. `block` is a squared top. `crest` is a ridge on a shaved head.
  afro:   { rx:17, ry:66, fringe:'M-58 -66C-62 -152 62 -152 58 -66C50 -92 36 -103 0 -104C-36 -103 -50 -92 -58 -66Z', strands:'' },
  receding:{ rx:2, ry:43, fringe:'M-56 -74C-60 -148 60 -148 56 -74C54 -94 46 -108 30 -113C20 -108 8 -104 0 -104C-8 -104 -20 -108 -30 -113C-46 -108 -54 -94 -56 -74Z', strands:'' },
  bangs:  { rx:6, ry:47, long:true, fringe:'M-57 -66C-61 -152 61 -152 57 -66L54 -85Q0 -93 -54 -85Z', strands:'' },
  bob:    { rx:8, ry:48, fall:-2, fringe:'M-57 -66C-61 -152 61 -152 57 -66L54 -85Q0 -93 -54 -85Z', strands:'' },
  lob:    { rx:7, ry:48, fall:8, fringe:'M-56 -72C-60 -152 60 -152 56 -76C52 -90 42 -100 28 -101C6 -102 -22 -98 -40 -86Q-50 -80 -56 -72Z', strands:'' },
  ponytail:{ rx:3, ry:44, tail:{ out:26, y:24, rx:13, ry:30 }, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'' },
  spiky:  { rx:3, ry:44, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'', lift:[[-30, -58, 7, 13, -8], [-15, -65, 7, 16, 8], [1, -68, 7, 18, 16], [17, -66, 7, 16, 24], [31, -59, 7, 13, 34]] },
  pigtails:{ rx:3, ry:44, pig:{ y:26, rx:12, ry:23 }, fringe:'M-57 -66C-61 -152 61 -152 57 -66L54 -85Q0 -93 -54 -85Z', strands:'' },
  buns:   { rx:3, ry:44, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'', lift:[[-35, -57, 12, 12, 0], [35, -57, 12, 12, 0]] },
  flattop:{ rx:2, ry:44, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'', block:{ w:44, top:30 } },
  mohawk: { rx:0, ry:0, crest:true, fringe:'', strands:'' },
  // A recently shaved head: close dots of new hair over the scalp, with no volume.
  stubble:{ rx:0, ry:0, dots:true, fringe:'M-56 -76C-60 -148 60 -148 56 -76C50 -94 40 -101 28 -101H-28C-40 -101 -50 -94 -56 -76Z', strands:'' },
  // A bare crown with hair left round the sides and back.
  balding:{ rx:8, ry:30, band:true, fringe:'', strands:'' },
  curtains:{ rx:5, ry:46, fringe:'M-56 -70C-60 -150 60 -150 56 -70C52 -90 30 -102 2 -112C-30 -102 -52 -90 -56 -70Z', strands:'M0 -112V-126' },
  // The fringe sits inside the face outline. The shape behind it turns with the skull.
  pixie: { rx:4, ry:46, lift:[[-14,-64,31,10,-12],[14,-67,16,9,17]],
    fringe:'M-58 -68Q-59 -153 0 -143Q59 -148 58 -69Q39 -80 29 -107Q19 -92 -1 -87L4 -94Q-24 -81 -42 -82L-33 -89Z',
    strands:'M22 -111Q8 -100 -15 -95M13 -116Q-6 -104 -26 -103' },
  'high-puff': { rx:4, ry:44, fringe:'M-57 -68Q-52 -152 0 -139Q53 -152 57 -68Q30 -108 0 -101Q-35 -107 -57 -68Z', puff:true },
  braids: { rx:5, ry:45, fringe:'M-56 -63C-63 -153 63 -153 56 -63Q19 -82 0 -106Q-17 -82 -56 -63Z',
    strands:'M0 -107V-132M-8 -109L-31 -96M8 -109L31 -96', braids:true },
  locs: { rx:9, ry:51, fringe:'M-57 -65C-64 -158 64 -158 57 -65L44 -79Q34 -69 29 -91Q17 -78 13 -96Q0 -83 -5 -96Q-22 -76 -22 -91Q-42 -67 -41 -84Z',
    strands:'M-16 -119Q-20 -103 -31 -94M6 -123Q6 -106 1 -100M18 -115Q19 -102 24 -95', locs:true },
  waves: { rx:8, ry:51, fringe:'M-57 -61Q-66 -144 0 -138Q62 -144 57 -62Q34 -65 19 -103Q12 -89 -5 -93Q-34 -101 -57 -61Z',
    strands:'M17 -110C4 -96 -16 -110 -32 -97', waves:true },
  pompadour: { rx:3, ry:44, fringe:'M-57 -71C-53 -143 52 -154 57 -71Q48 -103 24 -102Q-40 -117 -57 -71Z',
    strands:'M-33 -108Q-13 -121 18 -111', pomp:true },
  'low-bun': { rx:5, ry:46, fringe:'M-57 -69C-53 -155 53 -155 57 -69Q19 -96 0 -103Q-30 -89 -57 -69Z',
    strands:'M0 -102V-126M-8 -105L-39 -87M8 -105L39 -87', low:true },
  coils: { rx:8, ry:49, fringe:'M-57 -70C-56 -159 56 -159 57 -70Q48 -94 36 -87Q26 -98 17 -90Q6 -100 -5 -90Q-21 -99 -31 -88Q-45 -97 -57 -70Z',
    coils:true },
  mullet: { rx:5, ry:46, lift:[[-31,-62,19,12,-30],[1,-66,25,13,10],[32,-57,15,12,14]],
    fringe:'M-57 -69C-55 -152 55 -152 57 -69L34 -99L37 -90L7 -106L19 -94L-23 -102L-12 -96L-39 -97Z', mullet:true },
  'angled-bob': { rx:9, ry:48, fringe:'M-57 -68C-68 -153 64 -153 57 -65L36 -101Q6 -85 -36 -86L-33 -92Z',
    strands:'M25 -107Q-6 -92 -34 -95', angled:true },
};

export const topStyles = ['tee','shirt','open','hoodie','blazer','cardigan','polo','rugby','overalls','kurta','varsity','wrap','turtleneck','safari'];

// A body pose is where the near elbow and wrist go, and which hand drawing ends the arm.
export const NEAR = [-44, 18], FAR = [44, 18];
export const bodies = {
  lean: { elbow:[-72, 102], wrist:[-12, 124], hand:'loose' },   // forearms resting on the table
  explain:{ elbow:[-61, 79], wrist:[-90, 44], hand:'present' },
  aside:{ elbow:[-79, 75], wrist:[-115, 31], hand:'present' },
  consider:{ elbow:[-62, 92], wrist:[-25, 47], hand:'opening' },
  offer:{ elbow:[-72, 76], wrist:[-105, 23], hand:'present' },      // open palm lifted beside him
  self: { elbow:[-80, 88], wrist:[-20, 58], hand:'point' },     // finger turned to his own chest
  wave: { elbow:[-88, 90], wrist:[-108, 56], hand:'open' },     // a low flick of the hand: go on, then
  shrug:{ elbow:[-74, 84], wrist:[-110, 42], hand:'present', far:{ elbow:[75, 87], wrist:[106, 51], hand:'present' } },
  type: { elbow:[-70, 100], wrist:[-25, 121], hand:'loose', far:{ elbow:[70, 100], wrist:[25, 121], hand:'loose' }, typing:true },
  thinker:{ elbow:[-58, 94], wrist:[-15, 17], hand:'loose', tilt:-5 },   // fist under the chin
  point:{ elbow:[-86, 62], wrist:[-122, 44], hand:'point' },    // pointing away, at someone else
  temple:{ elbow:[-80, 56], wrist:[-50, -58], hand:'loose' },   // rubbing his temple
  pinch:{ elbow:[-64, 68], wrist:[-8, -46], hand:'loose' },     // pinching the bridge of his nose
  phone:{ elbow:[-72, 88], wrist:[-44, 42], hand:'loose', prop:'phone' },
  sip:  { elbow:[-66, 86], wrist:[-22, 30], hand:'loose', prop:'mug' },
  hang: { elbow:[-58, 74], wrist:[-52, 126], hand:'loose', far:{ elbow:[58, 74], wrist:[52, 126], hand:'loose' } },   // standing, arms at his sides
  pockets:{ elbow:[-62, 80], wrist:[-42, 120], hand:'loose', far:{ elbow:[62, 80], wrist:[42, 120], hand:'loose' } },
  cross:{ elbow:[-64, 88], wrist:[16, 74], hand:'loose', far:{ elbow:[64, 88], wrist:[-16, 80], hand:'loose' } },
  // Added 2026-11-12 for gestures made while talking. `front` draws the near arm over the head, for a hand at the face.
  count1:{ elbow:[-86, 72], wrist:[-80, 4], hand:'one' },       // counting on fingers, hand up beside the head
  count2:{ elbow:[-86, 72], wrist:[-80, 4], hand:'two' },
  count3:{ elbow:[-86, 72], wrist:[-80, 4], hand:'three' },
  quotes:{ elbow:[-84, 62], wrist:[-76, -12], hand:'two', far:{ elbow:[84, 62], wrist:[76, -12], hand:'two' } },      // air quotes, fingers up
  quotes2:{ elbow:[-84, 64], wrist:[-76, -6], hand:'quote', far:{ elbow:[84, 64], wrist:[76, -6], hand:'quote' } },   // air quotes, fingers bent
  thumb:{ elbow:[-84, 84], wrist:[-76, 34], hand:'thumb' },     // thumbs up
  stop: { elbow:[-64, 75], wrist:[-87, 15], hand:'open' },      // palm out in front: hold on
  handsup:{ elbow:[-92, 54], wrist:[-100, -18], hand:'open', far:{ elbow:[92, 54], wrist:[100, -18], hand:'open' } },   // both hands up
  hello:{ elbow:[-92, 50], wrist:[-112, -26], hand:'open' },    // a raised wave
  hello2:{ elbow:[-92, 50], wrist:[-94, -32], hand:'open' },
  idea: { elbow:[-82, 58], wrist:[-76, -22], hand:'one' },      // one finger up: here is a thought
  pump: { elbow:[-86, 74], wrist:[-78, 6], hand:'fist' },       // a raised fist
  pump2:{ elbow:[-84, 82], wrist:[-74, 26], hand:'fist' },
  hips: { elbow:[-88, 84], wrist:[-54, 112], hand:'loose', far:{ elbow:[88, 84], wrist:[54, 112], hand:'loose' } },    // hands on hips
  scratch:{ elbow:[-88, 34], wrist:[-52, -104], hand:'loose', tilt:4 },   // scratching the back of the head
  clap: { elbow:[-68, 86], wrist:[-7, 52], hand:'press', far:{ elbow:[68, 86], wrist:[7, 52], hand:'press' } },
  clap2:{ elbow:[-74, 86], wrist:[-30, 54], hand:'press', far:{ elbow:[74, 86], wrist:[30, 54], hand:'press' } },
  // One palm lies across the other, slightly higher, with both wrists still on their own sides.
  beg:  { elbow:[-60, 85], wrist:[-7, 42], hand:'clasp', far:{ elbow:[60, 89], wrist:[6, 38], hand:'clasp' } },
  snapready:{ elbow:[-77, 62], wrist:[-91, -8], hand:'pinch' },
  snapped:{ elbow:[-79, 64], wrist:[-100, 2], hand:'snap' },
  shh:  { elbow:[-62, 74], wrist:[-5, -6], hand:'one', front:true },      // a finger to the lips
  facepalm:{ elbow:[-66, 66], wrist:[-8, -34], hand:'open', front:true, tilt:5 },   // a hand over the face
  chinrub:{ elbow:[-60, 90], wrist:[-12, 14], hand:'loose', front:true },  // hand on the chin, in front
  carry:{ elbow:[-80, 98], wrist:[-94, 46], hand:'loose' },     // holding something up at chest height
  micup:{ elbow:[-70, 92], wrist:[-36, 44], hand:'loose' },   // a microphone held up under the chin, clear of the mouth
  show: { elbow:[-88, 66], wrist:[-100, 10], hand:'loose' },
  capshow:{ elbow:[-86, 84], wrist:[-92, 30], hand:'loose' },   // a cap held up beside the shoulder
  capon:{ elbow:[-96, 8], wrist:[-50, -84], hand:'loose', front:true },     // the hand at the side of the head, setting a cap down on it    // holding something out to be seen
  // Reaching toward another person, for moments two people share. Each comes twice: with the near arm (N) and
  // with the far arm (F), because which arm is on the partner's side depends on where they stand and how they are flipped.
  fiveN:{ elbow:[-84, 50], wrist:[-112, -28], hand:'open', far:{ elbow:[58, 74], wrist:[52, 126], hand:'loose' } },   fiveF:{ elbow:[-58, 74], wrist:[-52, 126], hand:'loose', far:{ elbow:[84, 50], wrist:[112, -28], hand:'open' } },
  shakeN:{ elbow:[-80, 80], wrist:[-116, 62], hand:'loose', far:{ elbow:[58, 74], wrist:[52, 126], hand:'loose' } },  shakeF:{ elbow:[-58, 74], wrist:[-52, 126], hand:'loose', far:{ elbow:[80, 80], wrist:[116, 62], hand:'loose' } },
  bumpN:{ elbow:[-80, 66], wrist:[-116, 40], hand:'fist', far:{ elbow:[58, 74], wrist:[52, 126], hand:'loose' } },    bumpF:{ elbow:[-58, 74], wrist:[-52, 126], hand:'loose', far:{ elbow:[80, 66], wrist:[116, 40], hand:'fist' } },
  giveN:{ elbow:[-80, 72], wrist:[-114, 48], hand:'open', far:{ elbow:[58, 74], wrist:[52, 126], hand:'loose' } },    giveF:{ elbow:[-58, 74], wrist:[-52, 126], hand:'loose', far:{ elbow:[80, 72], wrist:[114, 48], hand:'open' } },
};
export const props = {
  phone:`<rect x="-7" y="-31" width="14" height="25" rx="3" fill="#2f3238"/><rect x="-5" y="-28" width="10" height="17" rx="1.5" fill="#a9d6cf"/>`,
  // Redrawn 2026-12-11 on a director's note ("make sure the hands and cup are realistic"): a tapered ceramic mug with a
  // rim, coffee inside, a handle you could put fingers through, a glaze highlight and steam. The handle is on the side
  // away from the fingers, which wrap round the front of it (see `grip` in the kit).
  mug:`<path fill="none" stroke="#a89f8c" stroke-width="5.4" stroke-linecap="round" d="M-9 -32.5q-11.5 .5 -10.5 9q1 7.5 10.5 6.5"/><path fill="none" stroke="#f3efe6" stroke-width="2.6" stroke-linecap="round" d="M-9 -32.5q-11.5 .5 -10.5 9q1 7.5 10.5 6.5"/>`+
    `<path d="M-10.4 -37H10.4L8.8 -15.2Q8.6 -12.6 6.2 -12.6H-6.2Q-8.6 -12.6 -8.8 -15.2Z" fill="#f3efe6" stroke="#a89f8c" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9.9 -30H9.9L9.5 -25.4H-9.5Z" fill="#3f6f8f"/>`+
    `<ellipse cx="0" cy="-37" rx="10.4" ry="2.7" fill="#fbf9f3" stroke="#a89f8c" stroke-width="1.3"/><ellipse cx="0" cy="-36.7" rx="8" ry="1.7" fill="#4a2f1e"/><rect x="-7.6" y="-34" width="2.2" height="17" rx="1.1" fill="#ffffff" opacity=".5"/>`+
    `<path fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity=".6" d="M-3 -42q-3.4 -3.6 0 -7.2q3.2 -3.4 .4 -6.8M4 -42.5q-3 -3.4 0 -6.6"/>`,
  pen:`<path fill="none" stroke="#2f4f6c" stroke-width="3.4" stroke-linecap="round" d="M-3 -4L7 -36"/><path fill="none" stroke="#cfd4d8" stroke-width="3.4" stroke-linecap="round" d="M6.2 -33L7 -36"/>`,
  // Added 2026-11-12. Each is drawn at the wrist with the hand pointing up, like the three above.
  book:`<rect x="-13" y="-36" width="26" height="32" rx="2.5" fill="#b5533c" stroke="#8a3d2b" stroke-width="1.5"/><rect x="-13" y="-36" width="5" height="32" fill="#8a3d2b"/><rect x="-4" y="-29" width="13" height="4" rx="1" fill="#f1dfc0"/>`,
  clipboard:`<rect x="-14" y="-40" width="28" height="36" rx="3" fill="#b89a72" stroke="#8e7758" stroke-width="1.5"/><rect x="-11" y="-35" width="22" height="28" rx="1" fill="#f7f4ec"/><rect x="-6" y="-43" width="12" height="6" rx="2" fill="#8c9197"/><path stroke="#b9bfc4" stroke-width="1.6" d="M-8 -29H8M-8 -24H8M-8 -19H4"/>`,
  mic:`<rect x="-3.5" y="-26" width="7" height="24" rx="3" fill="#3a3d44"/><ellipse cx="0" cy="-33" rx="8" ry="9.5" fill="#70757d" stroke="#4b4f57" stroke-width="1.5"/><path stroke="#4b4f57" stroke-width="1" d="M-6 -36H6M-7 -32H7M-6 -28H6"/>`,
  cup:`<path fill="#f3efe6" stroke="#bdb5a4" stroke-width="1.5" d="M-9 -34H9L7 -8H-7Z"/><rect x="-10" y="-37" width="20" height="5" rx="2" fill="#6b4a3a"/><rect x="-8" y="-26" width="16" height="9" fill="#c9a37a"/>`,
  glass:`<path fill="#dcebee" fill-opacity=".75" stroke="#9fb4b9" stroke-width="1.5" d="M-8 -34H8L6 -8H-6Z"/><path fill="#8fc3d6" fill-opacity=".8" d="M-7 -24H7L6 -9H-6Z"/>`,
  bottle:`<rect x="-6" y="-30" width="12" height="24" rx="3.5" fill="#8fc3d6" fill-opacity=".85" stroke="#6ea0b3" stroke-width="1.5"/><rect x="-3" y="-38" width="6" height="9" rx="1.5" fill="#8fc3d6" stroke="#6ea0b3" stroke-width="1.5"/><rect x="-3.5" y="-41" width="7" height="4" rx="1.5" fill="#3f6fa3"/><rect x="-6" y="-22" width="12" height="7" fill="#f7f4ec"/>`,
  tablet:`<rect x="-15" y="-40" width="30" height="36" rx="3.5" fill="#2f3238"/><rect x="-12.5" y="-37" width="25" height="30" rx="1.5" fill="#a9d6cf"/>`,
  folder:`<path fill="#e0b64f" stroke="#b58f33" stroke-width="1.5" d="M-15 -36H-4L-1 -40H15V-6H-15Z"/><path stroke="#b58f33" stroke-width="1.5" d="M-15 -31H15"/>`,
  sandwich:`<path fill="#e3c08a" stroke="#b9945c" stroke-width="1.5" d="M-13 -22L0 -38L13 -22Z"/><path fill="#7fae5a" d="M-14 -22H14L12 -18H-12Z"/><path fill="#d9644a" d="M-12 -18H12L11 -15H-11Z"/><path fill="#e3c08a" stroke="#b9945c" stroke-width="1.5" d="M-13 -15H13L11 -8H-11Z"/>`,
  apple:`<circle cx="0" cy="-19" r="10.5" fill="#c9433a" stroke="#9c2f29" stroke-width="1.5"/><path fill="none" stroke="#6b4a2f" stroke-width="2" stroke-linecap="round" d="M0 -29Q1 -34 4 -36"/><ellipse cx="6" cy="-34" rx="5" ry="2.6" fill="#7fae5a" transform="rotate(-25 6 -34)"/>`,
  pizza:`<path fill="#f0c860" stroke="#c9963f" stroke-width="1.5" d="M-14 -34Q0 -41 14 -34L0 -4Z"/><path fill="none" stroke="#c9843f" stroke-width="4" stroke-linecap="round" d="M-13 -34Q0 -41 13 -34"/><circle cx="-3" cy="-26" r="3" fill="#c9433a"/><circle cx="5" cy="-22" r="2.6" fill="#c9433a"/><circle cx="0" cy="-15" r="2.4" fill="#c9433a"/>`,
  gift:`<rect x="-13" y="-30" width="26" height="24" rx="2" fill="#6a5acd" stroke="#4d419b" stroke-width="1.5"/><rect x="-3" y="-30" width="6" height="24" fill="#f0c94a"/><rect x="-13" y="-21" width="26" height="5" fill="#f0c94a"/><path fill="none" stroke="#f0c94a" stroke-width="3" stroke-linecap="round" d="M0 -30Q-10 -42 -9 -32M0 -30Q10 -42 9 -32"/>`,
  flowers:`<path fill="none" stroke="#5f8a4e" stroke-width="2.4" stroke-linecap="round" d="M0 -6V-26M-2 -8L-8 -26M2 -8L8 -26"/><circle cx="0" cy="-32" r="6" fill="#e8799a"/><circle cx="-10" cy="-30" r="5.5" fill="#f0c94a"/><circle cx="10" cy="-30" r="5.5" fill="#e06a4a"/><circle cx="0" cy="-32" r="2" fill="#f7e9b0"/><path fill="#e9dcc3" stroke="#bdb5a4" stroke-width="1.2" d="M-7 -16L7 -16L4 -3H-4Z"/>`,
  remote:`<rect x="-6" y="-36" width="12" height="32" rx="4" fill="#3a3d44"/><circle cx="0" cy="-30" r="2.4" fill="#c9433a"/><path stroke="#8c9197" stroke-width="2" stroke-linecap="round" d="M-2.5 -23H2.5M-2.5 -18H2.5M-2.5 -13H2.5"/>`,
  keys:`<circle cx="0" cy="-12" r="5.5" fill="none" stroke="#9aa0a6" stroke-width="2.2"/><path fill="none" stroke="#c9a84a" stroke-width="2.6" stroke-linecap="round" d="M2 -16L9 -31M9 -31L13 -29M7 -27L11 -25M-3 -16L-8 -30M-8 -30L-12 -28"/>`,
  card:`<rect x="-12" y="-30" width="24" height="16" rx="2.5" fill="#3f6fa3" stroke="#2f5580" stroke-width="1.5"/><rect x="-12" y="-26" width="24" height="3.5" fill="#22334a"/><rect x="-9" y="-19" width="9" height="2.5" rx="1" fill="#dfe8f1"/>`,
  trophy:`<path fill="#e0b64f" stroke="#b58f33" stroke-width="1.5" d="M-9 -40H9V-30Q9 -21 0 -20Q-9 -21 -9 -30Z"/><path fill="none" stroke="#b58f33" stroke-width="2.2" d="M-9 -37Q-16 -37 -15 -30Q-14 -25 -8 -26M9 -37Q16 -37 15 -30Q14 -25 8 -26"/><rect x="-2" y="-20" width="4" height="8" fill="#b58f33"/><rect x="-8" y="-12" width="16" height="6" rx="1.5" fill="#6b4a3a"/>`,
  sign:`<rect x="-2" y="-30" width="4" height="26" fill="#a3855f"/><rect x="-22" y="-58" width="44" height="30" rx="3" fill="#f7f4ec" stroke="#bdb5a4" stroke-width="1.5"/><path stroke="#8c9197" stroke-width="2.4" stroke-linecap="round" d="M-14 -48H14M-14 -40H8"/>`,
  // Added 2026-11-26: work, food, home, play and travel. Same rule: drawn at the wrist with the hand pointing up.
  // A thing that hangs from the hand (a briefcase, a bag, a suitcase) is drawn below the wrist.
  // A navy baseball cap lettered VC, held by its peak (2026-12-11, for "Are We in a Sitcom?": the director asked to see
  // the cap lifted and put on). It matches the worn cap of the look `ch002-vc`.
  cap:`<path fill="#1f3f8f" stroke="#162d68" stroke-width="2" stroke-linejoin="round" d="M-34 -14C-36 -52 36 -52 34 -14Q0 -22 -34 -14Z"/><path fill="#162d68" d="M-30 -15Q0 -2 30 -15Q0 -23 -30 -15Z"/><circle cx="0" cy="-44" r="3" fill="#162d68"/><text x="0" y="-24" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="17" fill="#ffffff">VC</text>`,
  // A spiral notepad held up, for Linda turning investor in "Are We in a Sitcom?" sc002 (2026-12-11).
  notepad:`<rect x="-14" y="-44" width="28" height="38" rx="2" fill="#f8f4e4" stroke="#bdb5a4" stroke-width="1.5"/><path fill="none" stroke="#9fb4c9" stroke-width="1.2" d="M-10 -30H10M-10 -24H10M-10 -18H8M-10 -12H6"/><path fill="none" stroke="#6f757c" stroke-width="1.6" d="M-9 -44v-4M-3 -44v-4M3 -44v-4M9 -44v-4"/>`,
  laptop:`<path fill="#cdd2d5" stroke="#9aa1a5" stroke-width="1.5" d="M-19 -36H19V-10H-19Z"/><rect x="-16" y="-33" width="32" height="20" rx="1" fill="#a9d6cf"/><path fill="#b4bbc0" stroke="#9aa1a5" stroke-width="1.5" d="M-22 -10H22L20 -5H-20Z"/>`,
  newspaper:`<path fill="#f3efe4" stroke="#bdb5a4" stroke-width="1.5" d="M-18 -40H18V-6H-18Z"/><rect x="-14" y="-36" width="28" height="6" fill="#55585f"/><rect x="-14" y="-26" width="12" height="10" fill="#c3bca8"/><path stroke="#9a9485" stroke-width="1.6" d="M2 -25H14M2 -21H14M2 -17H14M-14 -12H14"/>`,
  letter:`<rect x="-15" y="-32" width="30" height="20" rx="2" fill="#f7f4ec" stroke="#bdb5a4" stroke-width="1.5"/><path fill="none" stroke="#bdb5a4" stroke-width="1.5" d="M-15 -31L0 -20L15 -31"/><circle cx="0" cy="-19" r="3" fill="#c9433a"/>`,
  cash:`<g stroke="#4f8a5b" stroke-width="1.3">${[-24, 0, 24].map(turn => `<rect x="-7" y="-40" width="14" height="28" rx="1.5" fill="#8fc79a" transform="rotate(${turn} 0 -10)"/>`).join('')}</g><circle cx="0" cy="-27" r="3.4" fill="#4f8a5b"/>`,
  briefcase:`<path fill="none" stroke="#5c4433" stroke-width="3" d="M-7 -12V-20H7V-12"/><rect x="-19" y="-47" width="38" height="27" rx="4" fill="#8a6244" stroke="#5c4433" stroke-width="1.5"/><path stroke="#5c4433" stroke-width="1.5" d="M-19 -31H19"/><rect x="-4" y="-34" width="8" height="6" rx="1.5" fill="#e0b64f"/>`,
  bag:`<path fill="none" stroke="#a3855f" stroke-width="2.2" d="M-8 -24Q-8 -10 0 -10Q8 -10 8 -24"/><path fill="#e9d9b8" stroke="#bfa57a" stroke-width="1.5" d="M-15 -23H15L18 -56H-18Z"/><circle cx="0" cy="-39" r="6" fill="#d9644a"/>`,
  suitcase:`<path fill="none" stroke="#4b4f57" stroke-width="2.6" d="M-6 -12V-22M6 -12V-22M-6 -12H6"/><rect x="-17" y="-66" width="34" height="44" rx="5" fill="#3f8f8a" stroke="#2c6b67" stroke-width="1.5"/><path stroke="#2c6b67" stroke-width="1.5" d="M-8 -22V-66M8 -22V-66"/><circle cx="-11" cy="-69" r="3.2" fill="#3a3d44"/><circle cx="11" cy="-69" r="3.2" fill="#3a3d44"/>`,
  box:`<path fill="#c9a37a" stroke="#9c7a54" stroke-width="1.5" d="M-21 -36H21V-6H-21Z"/><path fill="#b58f66" stroke="#9c7a54" stroke-width="1.5" d="M-21 -36L-15 -43H27L21 -36Z"/><rect x="-4" y="-36" width="8" height="13" fill="#e9dcc3"/>`,
  umbrella:`<path fill="none" stroke="#5c4433" stroke-width="2.6" stroke-linecap="round" d="M0 -4V-58"/><path fill="#d9644a" stroke="#a8452f" stroke-width="1.5" d="M-34 -52Q0 -92 34 -52Q25 -59 17 -52Q8.5 -59 0 -52Q-8.5 -59 -17 -52Q-25 -59 -34 -52Z"/>`,
  cane:`<path fill="none" stroke="#7a5236" stroke-width="4" stroke-linecap="round" d="M-10 -4Q-10 -14 -2 -14Q4 -14 4 -22V-128"/>`,
  broom:`<path stroke="#b89a72" stroke-width="3.4" stroke-linecap="round" d="M0 -62V40"/><path fill="#d9b25a" stroke="#a98636" stroke-width="1.5" d="M-9 40H9L14 66H-14Z"/><path stroke="#a98636" stroke-width="1.2" d="M-5 46L-7 66M0 46V66M5 46L7 66"/>`,
  balloon:`<path fill="none" stroke="#8c9197" stroke-width="1.4" d="M0 -6Q5 -24 0 -40"/><ellipse cx="0" cy="-58" rx="15" ry="18.5" fill="#e0563f" stroke="#b03d2a" stroke-width="1.5"/><path fill="#b03d2a" d="M-3 -39H3L0 -43Z"/><ellipse cx="-5" cy="-65" rx="3.4" ry="5.5" fill="#fff" opacity=".4"/>`,
  wrench:`<path fill="#aab1b5" stroke="#7d858a" stroke-width="1.5" stroke-linejoin="round" d="M-3.4 -4V-28Q-11 -32 -9 -41L-3 -36H3L9 -41Q11 -32 3.4 -28V-4Z"/>`,
  hammer:`<rect x="-2.6" y="-34" width="5.2" height="32" rx="2" fill="#b89a72" stroke="#8e7758" stroke-width="1.3"/><path fill="#6f757c" stroke="#4b4f57" stroke-width="1.5" d="M-13 -44H9Q14 -40 9 -34H-13Z"/>`,
  paintbrush:`<rect x="-2.4" y="-28" width="4.8" height="26" rx="2" fill="#b89a72" stroke="#8e7758" stroke-width="1.2"/><rect x="-4" y="-34" width="8" height="7" fill="#aab1b5"/><path fill="#3f6fa3" d="M-4 -34Q-5 -44 0 -48Q5 -44 4 -34Z"/>`,
  spatula:`<rect x="-2" y="-26" width="4" height="24" rx="2" fill="#3a3d44"/><rect x="-8" y="-46" width="16" height="21" rx="3" fill="#aab1b5" stroke="#7d858a" stroke-width="1.4"/><path stroke="#7d858a" stroke-width="1.6" d="M-3 -42V-30M3 -42V-30"/>`,
  pan:`<rect x="-2.6" y="-22" width="5.2" height="20" rx="2.4" fill="#3a3d44"/><ellipse cx="0" cy="-33" rx="19" ry="12" fill="#4b4f57" stroke="#2f3238" stroke-width="1.5"/><ellipse cx="0" cy="-34" rx="14" ry="8" fill="#6f757c"/><ellipse cx="-2" cy="-34" rx="7" ry="4.6" fill="#f7f4ec"/><circle cx="-2" cy="-34" r="2.4" fill="#f0c230"/>`,
  tray:`<ellipse cx="0" cy="-12" rx="27" ry="5" fill="#aab1b5" stroke="#7d858a" stroke-width="1.5"/><path fill="#dcebee" fill-opacity=".8" stroke="#9fb4b9" stroke-width="1.3" d="M-17 -34H-7L-9 -14H-15Z"/><rect x="4" y="-30" width="14" height="16" rx="3" fill="#ece7db" stroke="#b9b2a2" stroke-width="1.3"/>`,
  cake:`<ellipse cx="0" cy="-8" rx="21" ry="4.5" fill="#f1ede2" stroke="#bdb5a4" stroke-width="1.3"/><rect x="-15" y="-25" width="30" height="17" rx="3" fill="#f3d9dc" stroke="#d6a9b0" stroke-width="1.5"/><path fill="#c9433a" d="M-15 -19Q-10 -14 -5 -19T5 -19T15 -19V-22H-15Z"/><rect x="-1.4" y="-35" width="2.8" height="10" fill="#6fb6dd"/><path fill="#f0a030" d="M0 -41Q3 -37 0 -34.6Q-3 -37 0 -41Z"/>`,
  icecream:`<path fill="#d9b06a" stroke="#b08a48" stroke-width="1.5" d="M-8 -24H8L0 -4Z"/><circle cx="0" cy="-30" r="9.6" fill="#f3b6c3" stroke="#d68a9c" stroke-width="1.5"/><circle cx="-3" cy="-33" r="2.4" fill="#fff" opacity=".5"/>`,
  burger:`<path fill="#d9a05a" stroke="#b07a3c" stroke-width="1.5" d="M-15 -24Q-15 -37 0 -37Q15 -37 15 -24Z"/><path fill="#7fae5a" d="M-17 -24H17L15 -20H-15Z"/><rect x="-15" y="-20" width="30" height="6" rx="2" fill="#6b3f2a"/><path fill="#f0c230" d="M-16 -14H16L12 -11H-12Z"/><rect x="-15" y="-11" width="30" height="6.5" rx="3" fill="#d9a05a" stroke="#b07a3c" stroke-width="1.5"/>`,
  donut:`<circle cx="0" cy="-20" r="13" fill="#d9a05a" stroke="#b07a3c" stroke-width="1.5"/><path fill="#e8799a" d="M-11.5 -22A11.5 11.5 0 0 1 11.5 -22Q8 -16 4 -19T-4 -17T-11.5 -22Z"/><circle cx="0" cy="-20" r="4" fill="#f7f1e6" stroke="#b07a3c" stroke-width="1.3"/>`,
  popcorn:`<circle cx="-7" cy="-34" r="5.6" fill="#f6e9b8"/><circle cx="1" cy="-37" r="6" fill="#f9f0cc"/><circle cx="8" cy="-33" r="5.4" fill="#f6e9b8"/><path fill="#f7f4ec" stroke="#bdb5a4" stroke-width="1.5" d="M-12 -32H12L9 -6H-9Z"/><path fill="#d9415f" d="M-8 -32H-3.5L-3 -6H-6.4ZM3.5 -32H8L6.4 -6H3Z"/>`,
  wine:`<path stroke="#9fb4b9" stroke-width="1.8" d="M0 -22V-7M-6 -6H6"/><path fill="#dcebee" fill-opacity=".7" stroke="#9fb4b9" stroke-width="1.4" d="M-8 -40H8Q9 -24 0 -22Q-9 -24 -8 -40Z"/><path fill="#8f2f45" d="M-7.6 -33H7.6Q8 -24 0 -23Q-8 -24 -7.6 -33Z"/>`,
  camera:`<rect x="-17" y="-32" width="34" height="22" rx="4" fill="#3a3d44" stroke="#22252a" stroke-width="1.5"/><rect x="-11" y="-36" width="10" height="5" rx="1.5" fill="#22252a"/><circle cx="2" cy="-21" r="7.6" fill="#8c9197" stroke="#22252a" stroke-width="1.5"/><circle cx="2" cy="-21" r="3.6" fill="#a9d6cf"/>`,
  megaphone:`<path fill="#e0563f" stroke="#b03d2a" stroke-width="1.5" stroke-linejoin="round" d="M-4 -30L-30 -46V-6L-4 -20Z"/><path fill="none" stroke="#f7f4ec" stroke-width="3" d="M-29 -44V-8"/><rect x="-5" y="-32" width="13" height="14" rx="2.5" fill="#f1ede2" stroke="#bdb5a4" stroke-width="1.3"/><rect x="-2" y="-18" width="6" height="14" rx="2" fill="#3a3d44"/>`,
  magnifier:`<rect x="-2.4" y="-22" width="4.8" height="20" rx="2.2" fill="#5c4433"/><circle cx="0" cy="-33" r="11.5" fill="#dcebee" fill-opacity=".65" stroke="#6f757c" stroke-width="3"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" d="M-6 -36Q-4 -40 0 -41"/>`,
  torch:`<rect x="-4.4" y="-26" width="8.8" height="24" rx="2.5" fill="#3a3d44"/><path fill="#6f757c" stroke="#4b4f57" stroke-width="1.3" d="M-5 -26L-8.5 -35H8.5L5 -26Z"/><path fill="#f6e39a" opacity=".55" d="M-8 -36L-17 -58H17L8 -36Z"/>`,
  flask:`<path fill="#dcebee" fill-opacity=".75" stroke="#9fb4b9" stroke-width="1.5" stroke-linejoin="round" d="M-4 -40H4V-28L13 -8Q14 -5 10 -5H-10Q-14 -5 -13 -8L-4 -28Z"/><path fill="#7fc98a" d="M-8.4 -17H8.4L12 -8Q12.6 -6 10 -6H-10Q-12.6 -6 -12 -8Z"/><rect x="-5.5" y="-42" width="11" height="3.4" rx="1.5" fill="#9fb4b9"/>`,
  controller:`<path fill="#4b4f57" stroke="#2f3238" stroke-width="1.5" stroke-linejoin="round" d="M-17 -30Q-22 -30 -22 -22Q-22 -9 -15 -9Q-10 -9 -8 -16H8Q10 -9 15 -9Q22 -9 22 -22Q22 -30 17 -30Z"/><path stroke="#c9cdd0" stroke-width="2.2" stroke-linecap="round" d="M-16 -22H-9M-12.5 -25.5V-18.5"/><circle cx="10.5" cy="-24" r="2" fill="#e0563f"/><circle cx="15" cy="-20" r="2" fill="#5fc48a"/>`,
  ball:`<circle cx="0" cy="-20" r="13.5" fill="#f7f4ec" stroke="#8c9197" stroke-width="1.5"/><path fill="#3a3d44" d="M0 -26L5.6 -22L3.5 -15.5H-3.5L-5.6 -22Z"/><path fill="none" stroke="#8c9197" stroke-width="1.3" d="M0 -26V-33M5.6 -22L12.5 -24.5M3.5 -15.5L8 -9.5M-3.5 -15.5L-8 -9.5M-5.6 -22L-12.5 -24.5"/>`,
  bat:`<rect x="-2.4" y="-22" width="4.8" height="20" rx="2" fill="#3a3d44"/><path fill="#e3c99a" stroke="#b89a66" stroke-width="1.5" stroke-linejoin="round" d="M-6.5 -22H6.5V-60Q0 -65 -6.5 -60Z"/><path stroke="#b89a66" stroke-width="1.2" d="M0 -24V-58"/>`,
  racket:`<rect x="-2.2" y="-22" width="4.4" height="20" rx="2" fill="#3a3d44"/><ellipse cx="0" cy="-41" rx="12.5" ry="18" fill="#f7f4ec" fill-opacity=".5" stroke="#d9644a" stroke-width="3"/><path stroke="#bdb5a4" stroke-width=".9" d="M-6 -56V-26M0 -58V-24M6 -56V-26M-11 -47H11M-12 -41H12M-11 -35H11"/>`,
  guitar:`<rect x="-2.6" y="-70" width="5.2" height="44" fill="#5c4433"/><rect x="-4.5" y="-78" width="9" height="10" rx="2" fill="#3a2c22"/><path fill="#c98a4a" stroke="#8e5c2c" stroke-width="1.5" d="M0 -32C-14 -32 -13 -18 -9 -14C-18 -6 -16 14 0 14C16 14 18 -6 9 -14C13 -18 14 -32 0 -32Z"/><circle cx="0" cy="-10" r="5" fill="#3a2c22"/><path stroke="#e9dcc3" stroke-width=".9" d="M-1.4 -70V4M1.4 -70V4"/>`,
  teddy:`<circle cx="-9" cy="-41" r="5" fill="#b98a5c"/><circle cx="9" cy="-41" r="5" fill="#b98a5c"/><ellipse cx="0" cy="-17" rx="12" ry="12.5" fill="#b98a5c" stroke="#8e6841" stroke-width="1.5"/><circle cx="0" cy="-34" r="10.5" fill="#b98a5c" stroke="#8e6841" stroke-width="1.5"/><ellipse cx="0" cy="-31" rx="4.6" ry="3.6" fill="#e3c9a3"/><circle cx="-4" cy="-37" r="1.4" fill="#2b2024"/><circle cx="4" cy="-37" r="1.4" fill="#2b2024"/><ellipse cx="0" cy="-15" rx="6" ry="6.6" fill="#e3c9a3"/>`,
  plant:`<path fill="none" stroke="#6f9a5c" stroke-width="5" stroke-linecap="round" d="M0 -24Q-4 -40 -15 -45M0 -24Q1 -44 9 -52M0 -24Q8 -34 18 -34"/><path fill="#b9795a" stroke="#8e563c" stroke-width="1.5" d="M-11 -25H11L8 -5H-8Z"/>`,
  bulb:`<path fill="#f6e39a" stroke="#d1b54a" stroke-width="1.5" d="M-10 -30A11 11 0 1 1 10 -30Q7 -24 6 -18H-6Q-7 -24 -10 -30Z"/><rect x="-5.5" y="-18" width="11" height="8" rx="2" fill="#8c9197"/><path fill="none" stroke="#d1b54a" stroke-width="1.3" d="M-4 -30L0 -24L4 -30"/>`,
  candle:`<rect x="-4" y="-28" width="8" height="24" rx="1.5" fill="#f3efe4" stroke="#bdb5a4" stroke-width="1.3"/><path fill="#f0a030" d="M0 -42Q5.5 -35 0 -30Q-5.5 -35 0 -42Z"/><path fill="#f6e39a" d="M0 -37Q2.4 -34 0 -31.4Q-2.4 -34 0 -37Z"/>`,
  // Added 2026-11-27 for a future world. Same rule: drawn at the wrist with the hand pointing up. A cable hangs.
  holophone:`<rect x="-9" y="-36" width="18" height="30" rx="4" fill="#bfeef2" fill-opacity=".55" stroke="#5fb8c2" stroke-width="1.5"/><path fill="none" stroke="#5fb8c2" stroke-width="1.6" stroke-linecap="round" d="M-4 -28H4M-4 -22H2"/>`,
  holotablet:`<rect x="-17" y="-44" width="34" height="38" rx="4" fill="#bfeef2" fill-opacity=".5" stroke="#5fb8c2" stroke-width="1.5"/><path fill="none" stroke="#5fb8c2" stroke-width="1.8" stroke-linecap="round" d="M-11 -36H9M-11 -29H4M-11 -22H11"/><circle cx="8" cy="-14" r="3" fill="#5fb8c2"/>`,
  hologram:`<path fill="#7fd6de" opacity=".25" d="M-6 -8L-14 -40H14L6 -8Z"/><circle cx="0" cy="-46" r="11" fill="none" stroke="#5fb8c2" stroke-width="2.2"/><ellipse cx="0" cy="-46" rx="11" ry="4" fill="none" stroke="#5fb8c2" stroke-width="1.6"/><ellipse cx="0" cy="-8" rx="9" ry="2.6" fill="#5fb8c2"/>`,
  futurecup:`<path fill="#eef1f2" stroke="#b3bbc0" stroke-width="1.5" d="M-9 -36H9L7 -8Q0 -5 -7 -8Z"/><rect x="-10" y="-40" width="20" height="6" rx="3" fill="#3a4450"/><rect x="-8" y="-24" width="16" height="3" rx="1.5" fill="#7fd6de"/>`,
  cable:`<rect x="-8" y="-20" width="16" height="14" rx="3" fill="#56606c" stroke="#3a4450" stroke-width="1.3"/><rect x="-5" y="-26" width="2.4" height="6" fill="#cdd2d5"/><rect x="2.6" y="-26" width="2.4" height="6" fill="#cdd2d5"/><circle cx="0" cy="-13" r="1.8" fill="#7fd6de"/><path fill="none" stroke="#3a4450" stroke-width="3" stroke-linecap="round" d="M6 -8Q24 -24 12 -48Q2 -66 10 -80"/>`,
  scanner:`<rect x="-3" y="-24" width="6" height="22" rx="2.4" fill="#3a4450"/><path fill="#d8dde0" stroke="#9aa6b0" stroke-width="1.5" d="M-12 -40H12V-28Q0 -22 -12 -28Z"/><path fill="#7fd6de" opacity=".3" d="M-10 -40L-22 -66H22L10 -40Z"/><rect x="-10" y="-38" width="20" height="3" rx="1.5" fill="#7fd6de"/>`,
  pass:`<rect x="-12" y="-36" width="24" height="30" rx="4" fill="#3a4450" stroke="#27303a" stroke-width="1.3"/><rect x="-8" y="-31" width="16" height="10" rx="2" fill="#7fd6de"/><path fill="none" stroke="#8c9197" stroke-width="1.6" stroke-linecap="round" d="M-7 -16H7M-7 -11H3"/>`,
  battery:`<rect x="-10" y="-40" width="20" height="34" rx="4" fill="#d8dde0" stroke="#9aa6b0" stroke-width="1.5"/><rect x="-5" y="-44" width="10" height="5" rx="1.5" fill="#9aa6b0"/><rect x="-6" y="-22" width="12" height="12" rx="2" fill="#5fc48a"/><rect x="-6" y="-35" width="12" height="11" rx="2" fill="#5fc48a" opacity=".35"/>`,
  chip:`<rect x="-11" y="-30" width="22" height="22" rx="3" fill="#3a5a4c" stroke="#2a4438" stroke-width="1.3"/><rect x="-5" y="-24" width="10" height="10" rx="1.5" fill="#cdd2d5"/><path stroke="#c9a84a" stroke-width="1.6" d="M-15 -25H-11M-15 -19H-11M-15 -13H-11M11 -25H15M11 -19H15M11 -13H15"/>`,
  parcel:`<rect x="-16" y="-38" width="32" height="30" rx="3" fill="#e7ecef" stroke="#b3bbc0" stroke-width="1.5"/><rect x="-16" y="-26" width="32" height="5" fill="#7fd6de"/><circle cx="9" cy="-33" r="2" fill="#7fd6de"/>`,
};
// Things carried with the arm down rather than held up at the chest.
export const hanging = new Set(['briefcase', 'bag', 'suitcase', 'cane', 'cable']);
export const REST_FAR = { elbow:[70, 102], wrist:[13, 124], hand:'loose' };
export const HEAD = 1.1; const CY = -58, EYE_Y = -62, EYE_W = 5.3, EYE_H = 7.4;
// The table edge a seated character sits behind, in the figure's own units.
export const table = `<path fill="#d5b47e" stroke="#8c7350" stroke-width="2" d="M-900 136Q0 126 900 136V158H-900Z"/><path fill="#bb9567" d="M-900 158H900V400H-900Z"/>`;

// ---- One character: everything below is the shared construction, coloured by its cast entry ------
// How much narrower the torso and arms get at a full turn (1 = side on). A look across a room is a turn of about .6.
const TURN_SQUASH = .26;
export function kit(P, { allowWinks = false } = {}) {
  // Kinds of character added 2026-11-26: a robot (box head, bolts for ears, an antenna, no hair or nose), and
  // ages. A child or teenager has a larger head for their body; an elder has lines beside the mouth.
  const robot = P.kind === 'robot', scarfed = P.hat === 'headscarf';
  // Agent kinds (2026-11-27). A `screen` head is a monitor with a lit face on a dark plate; a `visor` head is a smooth
  // shell with a dark band where the eyes glow; an `orb` is a glossy ball that floats above the shoulders on a ring of
  // light. None has hair, a nose or ears. `glow` is the colour of what is lit, `plate` the dark behind it.
  const screen = P.kind === 'screen', visor = P.kind === 'visor', orb = P.kind === 'orb', machine = robot || screen || visor || orb;
  const glow = P.glow ?? '#7fd6de', plate = P.plate ?? '#27303a';
  const [R, RY] = P.head, style = machine ? hairStyles.bald : hairStyles[P.style];
  const HS = HEAD*(P.headScale ?? { child:1.25, teen:1.08 }[P.age] ?? 1), lined = P.wrinkles ?? P.age === 'elder';
  const skull = (jaw,drop = 0) => { const top = CY-RY, chin = CY+RY+drop, r = screen ? 28 : 17;
    if (orb) return `M0 ${top}A${R} ${RY} 0 1 1 0 ${chin}A${R} ${RY} 0 1 1 0 ${top}Z`;
    return robot || screen ? `M${-R+r} ${top}H${R-r}Q${R} ${top} ${R} ${top+r}V${chin-r}Q${R} ${chin} ${R-r} ${chin}H${-R+r}Q${-R} ${chin} ${-R} ${chin-r}V${top+r}Q${-R} ${top} ${-R+r} ${top}Z`
      : `M0 ${top}C${R*.92} ${top} ${R} ${CY-32} ${R} ${CY-8}C${R} ${CY+30} ${R*.52+jaw} ${chin} ${jaw} ${chin}C${-R*.52+jaw} ${chin} ${-R} ${CY+30} ${-R} ${CY-8}C${-R} ${CY-32} ${-R*.92} ${top} 0 ${top}Z`; };

  // Tied hair sits behind the ears. The far side tucks behind the face in profile.
  function hairOutline(s) {
    const ink = P.hair, shine = P.strand ?? P.hair, crown = CY-RY;
    const around = draw => [-1,1].map(side => {
      const far = Math.max(0,side*s), k = 1-.68*far;
      const height = 1-.8*far*far;
      return `<g transform="translate(${side*(R-4)-s*13-side*far*far*21} ${CY}) scale(${side*k} ${height})">${draw(side)}</g>`;
    }).join('');
    if (style.braids) return around(() =>
      `<path d="M-12 -31Q13 -28 9 0L13 31L-4 32L-18 -16Z" fill="${ink}"/>`+
      [0,1,2,3,4].map(i=>`<g transform="translate(${5+i*1.8} ${20+i*13}) rotate(-9) scale(${1-i*.075})">
        <path fill="${ink}" d="M-9 -8Q-18 2 -1 14Q16 3 9 -9Z"/>${line(shine,1.7,'M-8 -1L1 6L9 -1')}</g>`).join('')+
      `<path fill="${ink}" d="M11 79Q6 89 10 96L23 94L16 78Z"/>${line(P.top,5,'M9 81L18 80')}`);
    if (style.locs) return around(() => [0,1,2,3].map(i => {
      const x = -12+i*8, end = [75,64,70,54][i], path = `M${x-8} -35Q${x+9} -15 ${x} 21T${x+4} ${end}`;
      return line(ink,13,path)+line(shine,1.5,path)+(i===2 ? line('#d4a65a',5,`M${x-7} 47l10 -2`) : '');
    }).join(''));
    if (style.angled) return around(side => `<path fill="${ink}" d="M-28 -53Q16 -52 15 -9L12 ${side===1?87:60}L-26 30Z"/>`);
    if (style.waves) return around(() => `<path fill="${ink}" d="M-33 -56C18 -54 24 -32 15 -6C7 19 36 19 21 50Q12 69 30 74Q6 93 -17 66Q-32 48 -23 22Z"/>`+
      line(shine,2,'M12 12C23 35 4 36 13 58'));
    if (style.mullet) return around(() => `<path fill="${ink}" d="M-25 -42Q8 -29 4 15Q5 57 20 65L5 62L10 72L-8 66L-13 75L-30 42Z"/>`);
    if (style.low) return `<circle fill="${ink}" cx="${-s*(R+13)}" cy="${CY+36}" r="24"/>`+
      around(()=>`<path fill="${ink}" d="M-27 -31Q14 -31 9 17Q7 52 -29 52Z"/>`);
    if (style.puff) return `<g transform="translate(${-s*28} ${crown-11})" fill="${ink}">
      <ellipse rx="32" ry="19"/><circle cx="-23" cy="-2" r="14"/><circle cx="-9" cy="-11" r="13"/>
      <circle cx="9" cy="-10" r="15"/><circle cx="25" cy="0" r="12"/>${line(P.top,5,'M-19 16Q0 9 19 16')}</g>`;
    if (style.pomp) return `<g transform="translate(${s*16} ${crown})"><path fill="${ink}" d="M-49 30Q-55 -9 -20 -14C5 -24 48 -33 48 -7Q48 12 33 24Z"/>${line(shine,2,'M-22 -7Q0 -16 24 -15')}</g>`;
    if (style.coils) return Array.from({length:10},(_,i)=>{
      const angle = (.08+i*.094)*Math.PI;
      return `<circle fill="${ink}" cx="${Math.cos(angle)*R-s*5}" cy="${CY-23-Math.sin(angle)*49}" r="${11+i%3}"/>`;
    }).join('');
    return '';
  }

  // `turn` runs from -1 (facing screen left) through 0 (front) to 1 (facing screen right).
  function baseballCap(s,mirrored,hatFill,hatEdge,letters) {
    const top = CY-RY;
    return `<path fill="${hatFill}" stroke="${hatEdge}" stroke-width="2" stroke-linejoin="round" d="M${-R-5} -89C${-R-9} ${top-30} ${R+9} ${top-30} ${R+5} -89Q0 -97 ${-R-5} -89Z"/>`+
        line(hatEdge, 1.4, `M${s*20-25} -93Q${s*14-17} ${top-12} ${-s*4} ${top-21}M${s*20+25} -93Q${s*14+17} ${top-12} ${-s*4} ${top-21}`)+
        `<path fill="${hatEdge}" d="M${s*(R*.5)-R*(1.02-Math.abs(s)*.3)} -91Q${s*(R*1.1)} ${-76+Math.abs(s)*4} ${s*(R*.5)+R*(1.02-Math.abs(s)*.3)} -91Q${s*(R*.5)} -99 ${s*(R*.5)-R*(1.02-Math.abs(s)*.3)} -91Z"/><circle cx="${-s*4}" cy="${top-21}" r="4" fill="${hatEdge}"/>`+
        // Added 2026-12-10: up to three letters or digits on the front of a cap ("hatText"), in "hatTextColour".
        (/^[A-Za-z0-9]{1,3}$/.test(letters ?? '') && Math.abs(s)<.9 ? `<text${mirrored ? ' transform="scale(-1 1)"' : ''} x="${(mirrored ? -1 : 1)*s*20}" y="-103" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="800" font-size="24" fill="${P.hatTextColour ?? '#ffffff'}">${letters}</text>` : '');
  }

  function head({ turn = 0, look = 'neutral', mouth = 'X', gaze = [0, 0], lid, tilt = 0, bob = 0, brow:raise = 0, face = expressions[look], squint = 0, mirrored = false, speech, trail = 0, cap } = {}) {
    const yaw = rad(turn*65), s = Math.sin(yaw), c = Math.cos(yaw), facing = turn < 0 ? -1 : 1;
    const closed = lid ?? face.lid ?? 0, id = `head${serial++}`;
    const top = CY-RY, chin = CY+RY, jaw = s*5;
    const egg = skull(jaw,machine ? 0 : speech?.jaw ?? 0);
    const cheek = speech?.cheek ?? 0;
    // A point on the ball, `degrees` round from the nose. `show` falls to 0 as it turns out of sight.
    const on = degrees => ({ x:R*.95*Math.sin(yaw+rad(degrees)), show:Math.cos(yaw+rad(degrees)) });
    const ear = degrees => { const p = on(degrees), x = R*Math.sin(yaw+rad(degrees));
      const art = robot ? `<rect x="${x-6}" y="${CY-6}" width="12" height="24" rx="3.5" fill="${P.skinShade}"/><rect x="${x-3}" y="${CY+2}" width="6" height="8" rx="2" fill="${P.accent ?? '#e0563f'}"/>`
        : screen ? `<rect x="${x-5}" y="${CY-12}" width="10" height="24" rx="4" fill="${P.skinShade}"/>`
        : visor ? `<circle cx="${x}" cy="${CY-2}" r="9" fill="${P.skinShade}"/><circle cx="${x}" cy="${CY-2}" r="3.6" fill="${glow}"/>`
        : oval(P.skin, P.skinShade, x, CY+7, 8.5, 12)+(P.earrings ? `<circle cx="${x}" cy="${CY+21}" r="3.6" fill="${P.earrings}" stroke="${C.ink}" stroke-opacity=".25" stroke-width="1"/>` : '');
      return { x, over:p.show > .12, gone:p.show < -.2, art }; };
    const ears = scarfed || orb ? [] : [ear(-90), ear(90)].filter(item => !item.gone);
    const spots = [[turn < 0 ? -19 : 19, turn < 0 ? 1 : -1], [turn < 0 ? 19 : -19, turn < 0 ? -1 : 1]]
      .map(([degrees, inner]) => ({ ...on(degrees), degrees, inner })).filter(p => p.show >= .3);
    // At camera a directed side-eye still has a direction. Ease across as the head turns left.
    const glanceX = () => (gaze[0]+(1-2*smooth(-turn/.3))*(face.gaze?.[0] ?? 0))*.6;
    const eye = ({ x, show, inner }) => {
      const browShape = browAt(face,inner,turn);
      const rx = EYE_W*Math.max(.55, show)*(face.big ?? 1), ry = EYE_H*(face.big ?? 1)*(1-.08*cheek);
      const cx = x+glanceX(), cy = EYE_Y+(gaze[1]+(face.gaze?.[1] ?? 0))*.6;
      // A glance moves the dots inside the face. The brows stay on the skull.
      const browY = EYE_Y-EYE_H-8-(face.eyes === 'wide' ? 3 : 0)-browShape.lift-raise;
      const drop = inner*browShape.tilt, span = 9.5*Math.max(.6, show);
      const brow = line(P.hair, 3.8, `M${x-span} ${browY-drop}Q${x} ${browY-browShape.arch} ${x+span} ${browY+drop}`);
      const bags = P.tiredEyes ? line(P.skinShade, 2, `M${cx-6} ${cy+ry+3}Q${cx} ${cy+ry+6.5} ${cx+6} ${cy+ry+3}`) : '';
      if (closed >= (speech && !speech.onlyLips ? .8 : .95) || allowWinks && face.wink && inner === 1) return line(C.ink, 2.8, `M${cx-rx-2} ${cy+1}Q${cx} ${cy+5} ${cx+rx+2} ${cy+1}`)+brow+bags;
      // Eyes that are not dots: closed in a smile, squeezed shut, or wide with the white showing.
      if (face.eyes === 'happy') return line(C.ink, 2.8, `M${cx-rx-2.5} ${cy+2}Q${cx} ${cy-6} ${cx+rx+2.5} ${cy+2}`)+brow+bags;
      if (face.eyes === 'squeeze') return line(C.ink, 2.8, `M${cx-inner*(rx+2.5)} ${cy-4.5}L${cx+inner*(rx+1.5)} ${cy}L${cx-inner*(rx+2.5)} ${cy+4.5}`)+brow+bags;
      if (face.eyes === 'shut') return line(C.ink, 2.8, `M${cx-rx-2.5} ${cy}Q${cx} ${cy+5.5} ${cx+rx+2.5} ${cy}`)+brow+bags;
      if (face.eyes === 'cross') return line(C.ink, 2.8, `M${cx-rx-1} ${cy-5}L${cx+rx+1} ${cy+5}M${cx+rx+1} ${cy-5}L${cx-rx-1} ${cy+5}`)+brow+bags;
      if (face.eyes === 'spiral') return line(C.ink, 2, `M${cx} ${cy}a2 2 0 0 1 2.6 -1.6a4.4 4.4 0 0 1 1.6 5.6a6.6 6.6 0 0 1 -9 2a8.6 8.6 0 0 1 -1.6 -11.4a10 10 0 0 1 12.4 -2.6`)+brow+bags;
      if (face.eyes === 'heart') return `<path fill="#d9415f" stroke="#a82a45" stroke-width="1.2" stroke-linejoin="round" transform="translate(${cx} ${cy+1}) scale(${Math.max(.6, show)} 1)" d="M0 8.5C-11 1 -9.5 -8.5 -4.4 -8.5Q-1 -8.5 0 -4.6Q1 -8.5 4.4 -8.5C9.5 -8.5 11 1 0 8.5Z"/>`+brow+bags;
      if (face.eyes === 'star') return `<ellipse cx="${cx}" cy="${cy}" rx="${rx+3}" ry="${ry+2.4}" fill="${C.ink}"/><path fill="${C.white}" transform="translate(${cx} ${cy}) scale(${Math.max(.6, show)} 1)" d="M0 -6.4L1.7 -1.9L6.2 -1.7L2.7 1.2L3.9 5.7L0 3.2L-3.9 5.7L-2.7 1.2L-6.2 -1.7L-1.7 -1.9Z"/>`+brow+bags;
      if (face.eyes === 'wide') return `<ellipse cx="${cx}" cy="${cy}" rx="${rx+3.4}" ry="${ry+2.6}" fill="${C.white}" stroke="${C.ink}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="3.3" fill="${C.ink}"/>`+brow+bags;
      const lidY = cy-ry+2*ry*closed, cut = inner*(face.slant ?? 0)*(lid === undefined ? 1 : 0), clip = `eye${serial++}`;
      // Follow a moving lid down instead of dropping the lashes halfway through a squint.
      const lashY = squint ? Math.max(cy-ry*.5, lidY) : cy-ry*.5;
      const lowerLash = squint ? Math.min(cy+ry*.9, Math.max(cy-ry*.05, lidY+2)) : cy-ry*.05;
      return `<clipPath id="${clip}"><path d="M${cx-rx-2} ${lidY-cut}L${cx+rx+2} ${lidY+cut}V${cy+ry+2}H${cx-rx-2}Z"/></clipPath>`+
        `<g clip-path="url(#${clip})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.ink}"/>`+
        `<circle cx="${cx-rx*.3}" cy="${cy-ry*.36}" r="1.4" fill="${C.white}"/></g>`+
        (P.lashes && (closed < .5 || squint && closed <= .88) ? line(C.ink, 1.7, `M${cx-inner*(rx-.5)} ${lashY}l${-inner*5} -4.4M${cx-inner*(rx+.6)} ${lowerLash}l${-inner*5.4} -1.6`) : '')+brow+bags;
    };
    // Glasses sit on the same ball as the eyes: two lenses, a bridge and an arm back to the near ear.
    const frames = { rimless:['#d5dcdf', 1.6, 3, .2], thick:[C.ink, 3.4, 5, .1], steel:['#868d94', 2.2, 9, .14], round:['#7a5236', 2.6, 8.5, .14], shades:['#17181c', 2.4, 6, .93, '#23262d'], ar:['#5fb8c2', 2, 5, .42, '#bfeef2'] }[P.glasses];
    let glasses = '';
    if (frames && spots.length) {
      const [colour, weight, corner, shine, tinted = C.white] = frames, lenses = spots.map(p => ({ x:p.x, w:11.5*Math.max(.6, p.show) })).sort((a, b) => a.x-b.x);
      glasses = lenses.map(lens => `<rect x="${lens.x-lens.w}" y="${EYE_Y-9}" width="${lens.w*2}" height="17" rx="${corner}" fill="${tinted}" fill-opacity="${shine}" stroke="${colour}" stroke-width="${weight}"/>`).join('');
      if (lenses.length === 2) glasses += line(colour, weight, `M${lenses[0].x+lenses[0].w} ${EYE_Y-2}H${lenses[1].x-lenses[1].w}`);
      const side = ears.find(item => item.over);
      if (side) { const lens = side.x < 0 ? lenses[0] : lenses.at(-1); glasses += line(colour, weight, `M${lens.x+Math.sign(side.x)*lens.w} ${EYE_Y-3}L${side.x} ${EYE_Y-1}`); }
    }
    const lift = (style.lift ?? []).map(([x, y, rx, ry, angle]) => `<ellipse cx="${x-s*6}" cy="${CY+y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x-s*6} ${CY+y})" fill="${P.hair}"/>`).join('');
    // Long hair falls in two locks beside the jaw and leaves the neck clear. One block under the chin read as a beard.
    // As the head turns, the lock on the side it faces narrows away and the one behind widens.
    const lock = side => { const width = side === facing ? (R*.56+6)*Math.max(0, 1-Math.abs(s)*1.8) : R*.56+6+Math.abs(s)*R*.5, o = side*(R+6)-s*6, i = o-side*width;
      return width < 6 ? '' : `<path fill="${P.hair}" d="M${o} ${CY-12}V${fall-16}Q${o} ${fall} ${(o+i)/2} ${fall}Q${i} ${fall} ${i} ${fall-14}V${CY-12}Z"/>`; };
    const fall = style.fall ?? 22, long = style.long || style.fall !== undefined ? lock(-1)+lock(1) : '';
    const tail = style.tail ? `<ellipse cx="${-s*(R+style.tail.out)}" cy="${CY+style.tail.y}" rx="${style.tail.rx}" ry="${style.tail.ry}" transform="rotate(${-s*14} ${-s*(R+style.tail.out)} ${CY+style.tail.y-style.tail.ry})" fill="${P.hair}"/>` : '';
    const bun = style.bun ? `<circle cx="${-s*12}" cy="${CY-RY-9}" r="15" fill="${P.hair}"/>` : '';
    const pig = style.pig ? [-105, 105].map(degrees => { const x = (R+10)*Math.sin(yaw+rad(degrees)); return `<ellipse cx="${x}" cy="${CY+style.pig.y}" rx="${style.pig.rx}" ry="${style.pig.ry}" transform="rotate(${-x*.14} ${x} ${CY+style.pig.y-style.pig.ry})" fill="${P.hair}"/>`; }).join('') : '';
    const block = style.block ? `<rect x="${-style.block.w-s*5}" y="${CY-RY-style.block.top+12}" width="${style.block.w*2}" height="${style.block.top+30}" rx="9" fill="${P.hair}"/>` : '';
    // A mohawk is one ridge over a shaved head: narrow from the front, long from the side.
    const crest = style.crest ? `<path fill="${P.hair}" d="M${-s*6-(10+Math.abs(s)*40)} ${CY-RY+16}Q${-s*6-(8+Math.abs(s)*30)} ${CY-RY-26} ${-s*6+Math.abs(s)*14} ${CY-RY-30}Q${-s*6+(9+Math.abs(s)*36)} ${CY-RY-24} ${-s*6+(10+Math.abs(s)*40)} ${CY-RY+16}Z"/>` : '';
    const band = `<ellipse cx="${-s*9}" cy="${CY-1}" rx="${R+style.rx}" ry="${style.ry}" fill="${P.hair}"/>`;
    const locks = trail ? `<g transform="rotate(${trail} 0 ${CY-10})">${long}${tail}${pig}</g>` : long+tail+pig;
    const back = style.bald || style.dots ? '' : style.crest ? crest : style.band ? band : `${hairOutline(s)}${locks}${block}${bun}<ellipse cx="${-s*9}" cy="${CY-25}" rx="${R+style.rx}" ry="${style.ry}" fill="${P.hair}"/>${lift}`;
    const sides = fill => `<ellipse cx="${-facing*R}" cy="${CY-24}" rx="${7+50*Math.abs(s)}" ry="${40+6*Math.abs(s)}" fill="${fill}"/>`+
      `<ellipse cx="${facing*R}" cy="${CY-24}" rx="${Math.max(0, 7-26*Math.abs(s))}" ry="40" fill="${fill}"/>`;
    const grey = `grey${serial++}`;
    const streaks = ears.map(item => [-7, -1, 5].map((dx, n) => `M${item.x*.96+dx} ${CY-20+n*3}Q${item.x*.96+dx-1.5} ${CY-8} ${item.x*.96+dx+.5} ${CY+6}`).join('')).join('');
    const low = `<ellipse cx="${-facing*R}" cy="${CY-3}" rx="${9+46*Math.abs(s)}" ry="${30+4*Math.abs(s)}" fill="${P.hair}"/><ellipse cx="${facing*R}" cy="${CY-3}" rx="${Math.max(0, 9-26*Math.abs(s))}" ry="30" fill="${P.hair}"/>`;
    // Stubble is a field of close dots over a faint tint of the hair colour, inside the same hairline as short hair.
    const dotsId = `dots${serial++}`, dotFill = `url(#${dotsId})`;
    const dotDefs = style.dots ? `<pattern id="${dotsId}" patternUnits="userSpaceOnUse" width="5.2" height="5.2"><circle cx="1.3" cy="1.3" r="1.15" fill="${P.hair}"/><circle cx="3.9" cy="3.9" r="1.15" fill="${P.hair}"/></pattern>` : '';
    const cover = style.bald ? '' : style.dots ? `${dotDefs}<clipPath id="${dotsId}s"><path d="${egg}"/></clipPath><clipPath id="${dotsId}h" clip-path="url(#${dotsId}s)"><path d="${style.fringe}" transform="translate(${s*7} 0)"/>${sides('#000')}</clipPath>`+
      `<g clip-path="url(#${dotsId}h)"><rect x="-95" y="-175" width="190" height="200" fill="${P.hair}" opacity=".13"/><rect x="-95" y="-175" width="190" height="200" fill="${dotFill}"/></g>` : style.band ? low : style.crest ? `<ellipse cx="${-s*6}" cy="${CY-RY+4}" rx="${10+Math.abs(s)*40}" ry="20" fill="${P.hair}"/>` : sides(P.hair)+(P.temple ? `<clipPath id="${grey}">${sides('#000')}</clipPath><g clip-path="url(#${grey})">${line(P.temple, 1.7, streaks)}</g>` : '');
    const fringe = style.bald ? '' : style.dots ? '' : `<g transform="translate(${s*7} 0)"><path fill="${P.hair}" d="${style.fringe}"/>${style.strands ? line(P.strand, 2, style.strands) : ''}</g>`;
    const nose = machine ? '' : oval(P.skin, P.skinShade, s*(R+1.5), -47, 6.2, 5.2);
    const mx = R*.74*Math.sin(yaw*.9), squeeze = Math.max(.66, c);
    const lips = speech && !machine ?
      `<g transform="translate(${mx} ${-27+speech.jaw*.38}) scale(${squeeze*speech.width} ${speech.height})">${speech.curve ?? mouths[mouth]}</g>` :
      `<g transform="translate(${mx} -27) scale(${squeeze} 1)">${mouths[mouth] ?? screenLips[mouth]}</g>`;
    // Facial hair (2026-11-12). A beard covers the lower face inside the head's outline and leaves a patch of skin round
    // the mouth, so the mouth shapes stay readable. Stubble is the same area in close dots. A goatee is the chin only.
    const faceClip = `face${serial++}`, shadeId = `shade${serial++}`;
    const lower = `M-90 -40Q${mx} -30 90 -40V40H-90Z`, patch = `<ellipse cx="${mx}" cy="-25" rx="${17*squeeze}" ry="10.5" fill="${P.skin}"/>`;
    const beard = !P.beard ? '' : `<clipPath id="${faceClip}"><path d="${egg}"/></clipPath><g clip-path="url(#${faceClip})">`+
      (P.beard === 'stubble' ? `<pattern id="${shadeId}" patternUnits="userSpaceOnUse" width="5.2" height="5.2"><circle cx="1.3" cy="1.3" r="1.1" fill="${P.hair}"/><circle cx="3.9" cy="3.9" r="1.1" fill="${P.hair}"/></pattern><path d="${lower}" fill="${P.hair}" opacity=".12"/><path d="${lower}" fill="url(#${shadeId})"/>`
        : P.beard === 'goatee' ? `<ellipse cx="${mx*.92}" cy="-6" rx="${15*squeeze}" ry="15" fill="${P.hair}"/>${patch}`
        : `<path d="${lower}" fill="${P.hair}"/>${patch}`)+`</g>`;
    const lines = lined ? line(P.skinShade, 1.6, `M${mx-14*squeeze} -41Q${mx-19*squeeze} -33 ${mx-16*squeeze} -24M${mx+14*squeeze} -41Q${mx+19*squeeze} -33 ${mx+16*squeeze} -24`)+
      spots.map(p => line(P.skinShade, 1.4, `M${p.x-p.inner*9} ${EYE_Y-2}l${-p.inner*5} -2.4M${p.x-p.inner*9} ${EYE_Y+2}l${-p.inner*5} 2.2`)).join('') : '';
    const tash = P.moustache ? `<g transform="translate(${mx} -37) scale(${squeeze} 1)"><path fill="${P.hair}" d="M-15 3Q-9 -6 0 -2Q9 -6 15 3Q8 1 0 2Q-8 1 -15 3Z"/></g>` : '';
    // Headwear sits over the hair: a beanie is a dome with a turned-up band, a cap is a lower dome with a peak on the side they face.
    const hatClip = `hat${serial++}`, hatFill = P.hatColour ?? '#4a5a6a', hatEdge = P.hatShade ?? '#3a4855';
    const dome = cut => `<clipPath id="${hatClip}"><path d="${egg}" transform="translate(0 ${CY}) scale(1.09) translate(0 ${-CY})"/></clipPath><g clip-path="url(#${hatClip})"><rect x="-90" y="-200" width="180" height="${200+cut}" fill="${hatFill}"/></g>`;
    const hat = P.hat === 'beanie' ? dome(-88)+`<rect x="${-R-6}" y="-99" width="${2*R+12}" height="13" rx="6" fill="${hatEdge}"/><circle cx="${-s*4}" cy="${CY-RY-9}" r="9" fill="${hatEdge}"/>`
      // Redrawn 2026-12-10: the cap was a band clipped to the skull, which big hair swallowed. It is now a full crown
      // that sits over the hair, with seams, a button and a longer peak, so it reads as a cap on any hairstyle.
      : P.hat === 'cap' ? baseballCap(s,mirrored,hatFill,hatEdge,P.hatText)
      // Added 2026-11-26. A turban is a wrapped dome with a peak over the brow. A hard hat has a brim all round and a ridge.
      // A chef's hat is a band with a tall puff. A sun hat has a wide brim. A headband is a strip across the brow. A party
      // hat is a cone. A headscarf (below) covers the hair, ears and neck and leaves the face open.
      : P.hat === 'turban' ? `<path fill="${hatFill}" d="M${-R-7} -88C${-R-16} ${top-40} ${R+16} ${top-40} ${R+7} -88Q${s*10} -106 ${-R-7} -88Z"/>`+
        line(hatEdge, 2, `M${-R-2} -98Q${-10+s*10} ${top-30} ${s*10} -100M${R+2} -98Q${10+s*10} ${top-30} ${s*10} -100M${-R+12} ${top-14}Q${s*8} ${top-28} ${R-12} ${top-14}`)+`<path fill="${hatEdge}" d="M${s*10-10} -94L${s*10} -110L${s*10+10} -94Z"/>`
      : P.hat === 'hardhat' ? dome(-95)+`<rect x="${-5-s*4}" y="${top-7}" width="10" height="22" rx="5" fill="${hatEdge}"/><rect x="${-R-9}" y="-100" width="${2*R+18}" height="9" rx="4.5" fill="${hatEdge}"/>`
      : P.hat === 'chef' ? [[-22, -24, 20], [22, -24, 20], [0, -34, 24]].map(([x, y, r]) => `<circle cx="${x-s*3}" cy="${top+y}" r="${r}" fill="${hatFill}" stroke="${hatEdge}" stroke-width="1.6"/>`).join('')+
        `<rect x="${-R+3}" y="${top-12}" width="${2*R-6}" height="34" rx="5" fill="${hatFill}" stroke="${hatEdge}" stroke-width="1.6"/>`
      : P.hat === 'sunhat' ? dome(-94)+`<ellipse cx="${s*10}" cy="-94" rx="${R+30}" ry="9" fill="${hatFill}" stroke="${hatEdge}" stroke-width="1.6"/><rect x="${-R+1}" y="-108" width="${2*R-2}" height="9" fill="${hatEdge}"/>`
      : P.hat === 'headband' ? `<clipPath id="${hatClip}"><path d="${egg}" transform="translate(0 ${CY}) scale(1.07) translate(0 ${-CY})"/></clipPath><g clip-path="url(#${hatClip})"><rect x="-90" y="-106" width="180" height="12" fill="${hatFill}"/></g>`
      : P.hat === 'party' ? `<path fill="${hatFill}" stroke="${hatEdge}" stroke-width="1.6" stroke-linejoin="round" d="M${-22-s*4} ${top+12}L${-s*8} ${top-48}L${22-s*4} ${top+12}Q${-s*4} ${top+20} ${-22-s*4} ${top+12}Z"/>`+
        line(hatEdge, 3, `M${-15-s*5} ${top-6}L${11-s*5} ${top-14}M${-9-s*6} ${top-24}L${5-s*6} ${top-29}`)+`<circle cx="${-s*8}" cy="${top-50}" r="6.5" fill="${P.accent ?? '#f0c94a'}"/>`
      : '';
    // The headscarf: the cloth round the head is drawn behind the face, then a band of it over the brow and cheeks.
    const face0 = [s*R*.34, CY+5, R*.8-Math.abs(s)*5, RY*.78];
    const scarfBack = scarfed ? `<path fill="${hatFill}" stroke="${hatEdge}" stroke-width="${EDGE}" d="${egg}" transform="translate(${-s*5} ${CY-3}) scale(1.15 1.13) translate(0 ${-CY})"/>` : '';
    const scarfOver = scarfed ? `<g clip-path="url(#${id})"><path fill="${hatFill}" fill-rule="evenodd" d="M-100 -200H100V40H-100ZM${face0[0]-face0[2]} ${face0[1]}a${face0[2]} ${face0[3]} 0 1 0 ${2*face0[2]} 0a${face0[2]} ${face0[3]} 0 1 0 ${-2*face0[2]} 0Z"/>`+
      `<ellipse cx="${face0[0]}" cy="${face0[1]}" rx="${face0[2]}" ry="${face0[3]}" fill="none" stroke="${hatEdge}" stroke-width="1.6"/></g>` : '';
    // What an agent's face shows is lit: dark ink becomes the glow colour. A visor's mouth is on the shell, so it stays dark.
    const lit = (svg, part) => !(screen || visor || orb) ? svg : part === 'mouth' && visor ? svg.replaceAll(C.mouthLine, plate).replaceAll(C.mouth, plate)
      : svg.replaceAll(C.ink, glow).replaceAll(C.mouthLine, glow).replaceAll(C.mouth, plate).replaceAll(C.tongue, plate).replaceAll(C.teeth, glow);
    const faceplate = screen ? `<rect x="${s*R*.32-(R-9)*Math.max(.55, c)}" y="${top+9}" width="${2*(R-9)*Math.max(.55, c)}" height="${2*RY-18}" rx="20" fill="${plate}"/>`
      : visor ? `<g clip-path="url(#${id})"><rect x="-100" y="${EYE_Y-15}" width="200" height="29" rx="14" fill="${plate}"/></g>`
      : orb ? `<ellipse cx="${-R*.38}" cy="${CY-RY*.52}" rx="${R*.3}" ry="${RY*.15}" transform="rotate(-28 ${-R*.38} ${CY-RY*.52})" fill="#ffffff" opacity=".24"/>` : '';
    const halo = P.halo ? `<ellipse cx="${-s*4}" cy="${top-17}" rx="${R*.72}" ry="8" fill="none" stroke="${P.halo}" stroke-width="3.6" opacity=".9"/>` : '';
    const antenna = robot ? line(P.skinShade, 3.4, `M${-s*4} ${top}V${top-20}`)+`<circle cx="${-s*4}" cy="${top-24}" r="6.5" fill="${P.accent ?? '#e0563f'}"/>` : '';
    const spot = on(0), bindi = P.bindi && spot.show > .3 ? `<circle cx="${spot.x*.72}" cy="${EYE_Y-17}" r="2.7" fill="${P.bindi}"/>` : '';
    const freckles = P.freckles ? spots.map(p => [[-5, 13], [0, 16], [5, 13]].map(([dx, dy]) => `<circle cx="${p.x+dx*Math.max(.6, p.show)}" cy="${EYE_Y+dy}" r="1.25" fill="${P.skinShade}"/>`).join('')).join('') : '';
    // Layers an expression can add (2026-11-26). A tint colours the whole face: red with rage, green when sick, pale when
    // scared. A blush is a patch under each eye. Tears fall from the eyes; a sweat drop sits on the brow away from the nose.
    const tint = face.tint ? `<path d="${egg}" fill="${face.tint}" opacity=".3"/>` : '';
    const blush = face.blush ? spots.map(p => `<ellipse cx="${p.x+glanceX(p)}" cy="${EYE_Y+17}" rx="${9*Math.max(.55, p.show)}" ry="5" fill="#e0566a" opacity=".42"/>`).join('') : '';
    const tears = !face.tears ? '' : spots.map(p => { const x = p.x+glanceX(p), w = Math.max(.6, p.show);
      return face.tears === 'stream' ? `<path fill="#9fd3ee" stroke="#6fb2d6" stroke-width="1" d="M${x-3.4*w} ${EYE_Y+7}Q${x-5*w} ${EYE_Y+24} ${x-2.5*w} ${EYE_Y+40}Q${x} ${EYE_Y+44} ${x+2.5*w} ${EYE_Y+40}Q${x+5*w} ${EYE_Y+24} ${x+3.4*w} ${EYE_Y+7}Z"/>`
        : `<path fill="#9fd3ee" stroke="#6fb2d6" stroke-width="1" d="M${x+p.inner*-5*w} ${EYE_Y+8}q-4.6 7.4 0 10.4q4.6 -3 0 -10.4Z"/>`; }).join('');
    const sweat = face.sweat ? `<path fill="#a9daf2" stroke="#6fb2d6" stroke-width="1.1" d="M${-facing*R*.62-s*4} ${CY-44}q-6 9.6 0 13.6q6 -4 0 -13.6Z"/>` : '';
    const markX = -facing*(R+16), markY = CY-RY+4;
    const mark = face.mark === 'vein' ? line('#c22f24', 3, `M${markX-9} ${markY-3}Q${markX-3} ${markY-3} ${markX-3} ${markY-9}M${markX+9} ${markY-3}Q${markX+3} ${markY-3} ${markX+3} ${markY-9}M${markX-9} ${markY+3}Q${markX-3} ${markY+3} ${markX-3} ${markY+9}M${markX+9} ${markY+3}Q${markX+3} ${markY+3} ${markX+3} ${markY+9}`)
      : face.mark === 'question' ? line('#5a5560', 4, `M${markX-7} ${markY-12}Q${markX-6} ${markY-22} ${markX+2} ${markY-21}Q${markX+10} ${markY-19} ${markX+7} ${markY-11}Q${markX+1} ${markY-6} ${markX+1} ${markY}`)+`<circle cx="${markX+1}" cy="${markY+8}" r="2.6" fill="#5a5560"/>`
      : face.mark === 'typing' ? `<rect x="${markX-24}" y="${markY-26}" width="48" height="26" rx="13" fill="#ffffff" stroke="#b3bbc0" stroke-width="1.8"/><path fill="#ffffff" stroke="#b3bbc0" stroke-width="1.8" stroke-linejoin="round" d="M${markX+facing*6} ${markY-1}l${facing*8} 9l${-facing*1} -10"/>`+
        [-12, 0, 12].map(dx => `<circle cx="${markX+dx}" cy="${markY-13}" r="3.6" fill="#8c9197"/>`).join('')
      : face.mark === 'loading' ? `<circle cx="${markX}" cy="${markY-10}" r="12" fill="none" stroke="#c3cbd0" stroke-width="4.4"/><path fill="none" stroke="${glow}" stroke-width="4.4" stroke-linecap="round" d="M${markX} ${markY-22}A12 12 0 0 1 ${markX+12} ${markY-10}"/>`
      : face.mark === 'zzz' ? [[0, 0, 8], [11, -13, 6.4], [20, -24, 5]].map(([dx, dy, z]) => line('#6f7f95', 2.6, `M${markX-facing*dx-z} ${markY+dy-z}h${2*z}l${-2*z} ${2*z}h${2*z}`)).join('') : '';
    // Only tuck hair under the crown during the last part of the transfer.
    const press = cap ? smooth((cap.fit-.55)/.45) : 0;
    const under = cap && press < 1 ? `<g transform="translate(0 ${-40*press}) scale(1 ${1-.48*press}) translate(0 ${40*press})">${back}</g>` :
      cap || P.hat === 'cap' ? `<clipPath id="${hatClip}u"><rect x="-200" y="-90" width="400" height="400"/></clipPath><g clip-path="url(#${hatClip}u)">${back}</g>` : back;
    return `<g transform="translate(0 ${bob-(orb ? 12 : 0)}) rotate(${tilt})">${scarfed ? scarfBack : under}${antenna}${ears.filter(e => !e.over).map(e => e.art).join('')}`+
      `<clipPath id="${id}"><path d="${egg}" transform="translate(0 ${CY}) scale(1.04) translate(0 ${-CY})"/></clipPath>`+
      shape(P.skin, P.skinShade, egg)+faceplate+tint+(scarfed ? scarfOver : `<g clip-path="url(#${id})">${cover}${fringe}</g>`)+
      beard+ears.filter(e => e.over).map(e => e.art).join('')+hat+freckles+blush+lines+bindi+lit(spots.map(eye).join(''))+tears+sweat+glasses+tash+lit(lips, 'mouth')+nose+mark+halo+`</g>`;
  }

  // Hands: a mitten, an open hand and a pointing hand. Origin is the wrist; the hand points up.
  const nub = (x, y, len, turn, w = 5.6) => `<g transform="translate(${x} ${y}) rotate(${turn})">`+
    shape(P.skin, P.skinShade, `M${-w/2} 2V${-len}Q0 ${-len-w*.8} ${w/2} ${-len}V2Z`)+`</g>`;
  // The palm (2026-12-11): squarer than the ball it replaced, with the knuckles marked, so a hand reads as a hand.
  const mitt = shape(P.skin, P.skinShade, 'M-7 1.5C-10.2 -4 -10.6 -11 -8.6 -15.4Q0 -19.6 8.6 -15.4C10.6 -11 10.2 -4 7 1.5Z')+line(P.skinShade, 1.1, 'M-4.7 -16.6V-12.2M-.3 -17.6V-12.8M4 -16.8V-12.4');
  // Holding a mug: the thumb and palm go behind it and four fingers wrap round its front.
  const grip = { back:nub(-7.5, -9, 9, -28, 6)+shape(P.skin, P.skinShade, 'M-7 1.5C-10.2 -4 -10.6 -11 -8.6 -15.4Q0 -19.6 8.6 -15.4C10.6 -11 10.2 -4 7 1.5Z'),
    front:[0, 1, 2, 3].map(i => nub(11.5, -15.6-i*4.7, 12.6-i*.9, -88+i*2, 4.7)).join('') };
  const hands = {
    brim:shape(P.skin,P.skinShade,'M-6 2Q-9 -4 -8 -10Q-6 -16 -3 -13Q0 -17 3 -14Q9 -15 9 -9L6 0Z')+
      line(P.skinShade,1.3,'M-3 -13L-4 -9M3 -14L2 -9M7 -12L6 -8'),
    loose:shape(P.skin,P.skinShade,'M-5 2Q-6 -2 -9 -6Q-12 -11 -11 -14Q-10 -17 -8 -15L-7 -12L-6 -19Q-5 -22 -2 -21Q1 -24 4 -21Q7 -21 8 -17Q10 -9 5 2Z')+
      line(P.skinShade,1.15,'M-7 -12L-5 -9M-2 -21L-2 -16M4 -21L3 -16'),
    // A single outer contour keeps the fingers together when the hand is small.
    open:shape(P.skin,P.skinShade,'M-5.5 1Q-6 -3 -11 -8L-15 -14C-16 -17 -13 -18 -11 -16L-8 -13L-9 -24Q-9 -28 -5 -27L-4 -18L-4 -29Q-2 -33 .5 -29L1 -19L1 -27Q3 -30 5 -27L5.5 -17L6 -23Q8 -26 10 -23L10 -12Q10 -5 6 1Z')+
      line(P.skinShade,1.1,'M-9 -13Q-4 -11 -4 -6M-3 -13Q2 -15 6 -13'),
    // Uncurl the fingers on the way from a relaxed hand to a full gesture.
    opening:shape(P.skin,P.skinShade,'M-5 2Q-6 -3 -11 -8L-13 -14Q-13 -18 -10 -15L-8 -12L-8 -21Q-7 -25 -4 -23Q-2 -28 2 -25Q6 -26 7 -22Q10 -22 9 -17Q10 -6 5 2Z')+
      line(P.skinShade,1.1,'M-8 -12L-5 -9M-4 -23V-17M2 -25V-17M7 -22L6 -16'),
    // Cupped hand seen in profile. The thumb sits above the fingers.
    present:shape(P.skin,P.skinShade,'M-5 2C-10 -7 -8 -17 -4 -26Q-2 -31 1 -29Q4 -31 5 -27L2 -16Q2 -13 4 -14L9 -20Q12 -22 13 -18L9 -9Q6 -5 5 2Z')+
      line(P.skinShade,1.1,'M2 -16Q0 -12 1 -8M1 -29L-2 -19M-4 -26L-5 -19'),
    // The near fingers curl around the back hand. Keep a single clear outline at contact.
    clasp:shape(P.skin,P.skinShade,'M-6 2Q-7 -3 -11 -9L-12 -13Q-12 -16 -10 -15L-8 -13L-8 -23Q-8 -28 -4 -26Q-1 -32 2 -28Q6 -29 7 -24Q11 -25 10 -19L9 -10Q8 -4 5 2Z')+
      line(P.skinShade,1.2,'M-4 -26L-4 -17M2 -28L1 -17M7 -24L6 -16M-8 -13L-6 -11'),
    // The middle finger rests against the thumb, then slips down into the palm.
    pinch:shape(P.skin,P.skinShade,'M-6 2L-9 -9Q-12 -17 -8 -23Q-6 -26 -3 -24L0 -23L-1 -30Q0 -34 3 -31L7 -21Q11 -18 9 -10L5 2Z M-5 -19Q-7 -15 -4 -13L0 -18Z')+
      line(P.skinShade,1.2,'M-3 -24L3 -21L6 -16M-4 -13L-2 -8M3 -16L8 -14M3 -12L8 -10'),
    snap:shape(P.skin,P.skinShade,'M-6 2L-10 -9L-14 -20Q-14 -24 -10 -22L-6 -17L-4 -28Q-1 -33 1 -29L3 -19Q11 -19 10 -12L6 -4L5 2Z')+
      line(P.skinShade,1.2,'M3 -19L-3 -16Q-6 -12 -1 -12L5 -14M-1 -12Q-3 -8 2 -8L6 -10M2 -8Q1 -4 6 -6'),
    // A narrow side view. The two straight edges meet at the centre of the chest.
    press:shape(P.skin,P.skinShade,'M-5 2Q-10 -5 -9 -13Q-7 -16 -5 -12L-4 -23Q-3 -27 0 -26Q2 -31 4 -30Q7 -30 6.6 -25L6.6 -4Q5 0 3 2Z')+
      line(P.skinShade,1.1,'M0 -26L-1 -15M3 -27V-16M-5 -12Q-2 -9 -3 -5'),
    point:nub(-4.6, -15, 15, -2, 5)+mitt+nub(-9, -6, 7, -40, 5.4)+[0, 1, 2].map(i => `<ellipse cx="${1.2+i*3.4}" cy="${-13.2+i*.9}" rx="2.3" ry="3.6" fill="${P.skin}" stroke="${P.skinShade}" stroke-width="${EDGE*.8}"/>`).join(''),
    // Counting hands, a fist, a thumbs up, and two bent fingers for air quotes.
    one:nub(-3, -15, 15, -3, 6)+nub(-8, -8, 5, -62, 6)+mitt+line(P.skinShade, 1.5, 'M1 -17Q5 -14 6 -9'),
    two:nub(-5, -15, 15, -9, 5.8)+nub(2, -16, 15, 7, 5.8)+nub(-8, -8, 5, -62, 6)+mitt+line(P.skinShade, 1.5, 'M5 -16Q8 -13 8 -8'),
    three:nub(-6, -15, 14, -13, 5.6)+nub(-1, -17, 15.5, -1, 5.6)+nub(4.5, -15.5, 14, 11, 5.6)+nub(-8, -8, 5, -62, 6)+mitt,
    quote:nub(-5, -15, 8, -9, 5.8)+nub(2, -16, 8, 7, 5.8)+nub(-8, -8, 5, -62, 6)+mitt+line(P.skinShade, 1.5, 'M5 -16Q8 -13 8 -8'),
    fist:nub(-8, -9, 4, -70, 6)+mitt+line(P.skinShade, 1.5, 'M-5 -17Q0 -15 5 -17M-3 -12H5'),
    thumb:nub(-7, -15, 14, -12, 6.6)+mitt+line(P.skinShade, 1.5, 'M-1 -15Q4 -13 6 -9M-1 -10H6'),
  };
  // Keep the sleeve on its own side of the joint. On a folded arm the
  // hand comes towards the viewer, so draw it over the sleeve.
  function arm(shoulder, elbow, wrist, handName, prop, bend = handBend(handName), layer = '') {
    const side = shoulder[0] < 0 ? 1 : -1;
    const turn = Math.atan2(wrist[0]-elbow[0], elbow[1]-wrist[1])*180/Math.PI;
    const contrast = P.front === 'varsity' || P.front === 'overalls';
    const fabric = contrast ? P.inner ?? '#f5edda' : P.top, edge = contrast ? P.innerShade ?? '#cfc3ac' : P.topShade;
    const long = P.sleeve > .5;
    const cuff = long ? mixPoint(elbow,wrist,2*P.sleeve-1) : mixPoint(shoulder,elbow,2*P.sleeve);
    // The short curve only rounds the corner. The two straight runs set
    // the direction of the sleeve and the wrist independently.
    const bent = (a,b) => `M${a}L${mixPoint(elbow,a,.18)}Q${elbow} ${mixPoint(elbow,b,.18)}L${b}`;
    let armArt;
    if (long) {
      armArt = tube(`M${elbow}L${wrist}`,12,P.skin,P.skinShade)+tube(bent(shoulder,cuff),18,fabric,edge);
    } else {
      const dx = cuff[0]-shoulder[0], dy = cuff[1]-shoulder[1], length = Math.hypot(dx,dy);
      const sleeve = shape(fabric,edge,`M-10 0A10 10 0 0 1 10 0L9 ${length}Q0 ${length+3} -9 ${length}Z`);
      const front = length ? `<g transform="translate(${shoulder}) rotate(${Math.atan2(-dx,dy)*180/Math.PI})">${sleeve}</g>` : '';
      armArt = tube(bent(shoulder,wrist),12,P.skin,P.skinShade)+front;
    }
    if (P.front === 'varsity' || P.front === 'polo') {
      const start = long ? elbow : shoulder;
      const [dx,dy] = [cuff[0]-start[0],cuff[1]-start[1]];
      const band = P.front === 'varsity' ? P.top : P.inner ?? '#f5edda';
      armArt += `<g transform="translate(${mixPoint(start,cuff,.88)}) rotate(${Math.atan2(-dx,dy)*180/Math.PI})">`+
        line(band,4,'M-7 0H7')+'</g>';
    }
    const angle = prop === 'mug' ? Math.max(-14,Math.min(14,turn)) :
      handName === 'press' ? side*Math.min(12, Math.atan2(Math.max(0,Math.abs(wrist[0])-7),32)*180/Math.PI) :
      turn+bend*side;
    const palm = prop === 'mug' ? grip.back+props.mug+grip.front :
      (side < 0 ? `<g transform="scale(-1 1)">${hands[handName]}</g>` : hands[handName])+(props[prop] ?? '');
    // Let the skin run through the wrist without drawing a bracelet across it.
    const join = !prop && !long ? line(P.skin,10.5,'M0 0V2') : '';
    return armArt+layer+`<g transform="translate(${wrist}) rotate(${angle}) scale(1.06)">${palm}${join}</g>`;
  }
  // Draw garment details around the centre seam. The far panel narrows with the turn.
  function garment(turn, x, back) {
    const edge = P.topShade, trim = P.inner ?? '#f5edda', seam = P.innerShade ?? '#cfc3ac';
    const tape = (y,h,colour) => `<rect x="-86" y="${y}" width="172" height="${h}" fill="${colour}"/>`;
    const pair = d => [-1,1].map(side =>
      `<g transform="scale(${side*(1-side*turn*.42)} 1)">${d}</g>`).join('');
    const buttons = (ys,colour=trim) => ys.map(y=>oval(colour,edge,0,y,2.7,2.7)).join('');
    let front = '', base = '';
    switch (P.front) {
      case 'blazer':
        front = shape(trim,seam,'M-22 -3H22L0 72Z')+
          pair(shape(P.top,edge,'M16 -3L34 16L22 20L32 26L0 76Z')+line(edge,3,'M16 98H38'))+
          line(edge,1.8,'M0 76V138')+buttons([81,103],edge)+shape(trim,seam,'M20 51L26 44L35 51Z')+line(edge,2.6,'M18 52H37');
        break;
      case 'cardigan':
        base = tape(119,20,edge)+tape(122,2,trim);
        front = shape(trim,seam,'M-22 -2H22L0 65Z')+pair(line(edge,6,'M21 0L0 62')+
          line(edge,2,'M15 84H38V107Q28 112 15 107Z'))+line(edge,8,'M0 63V132')+buttons([64,82,100,118]);
        break;
      case 'polo':
        front = line(edge,8,'M0 0V39')+buttons([21,33])+pair(shape(trim,seam,'M15 -3L28 7L17 24L0 10Z'))+
          shape(trim,seam,'M19 38H32V48L26 52L19 48Z');
        break;
      case 'rugby':
        base = tape(33,23,trim)+tape(82,23,trim)+tape(60,3,edge)+tape(109,3,edge);
        front = pair(shape(trim,seam,'M17 -3L29 10L18 22L0 8Z'))+line(edge,3,'M0 11V30');
        break;
      case 'overalls':
        base = tape(-4,145,trim);
        front = pair(shape(P.top,edge,'M19 -6H34L27 53H15Z'))+
          shape(P.top,edge,'M-29 38H29L32 89Q50 96 88 94V142H-88V94Q-50 96 -32 89Z')+
          line(edge,2,'M-17 57H17V77L0 84L-17 77ZM-64 107H64')+
          pair(oval('#e4af53',edge,21,45,3.8,3.8)+line(edge,2,'M26 131L44 113'));
        break;
      case 'kurta':
        front = line(trim,17,'M0 3V56')+line(edge,2,'M0 4V55')+buttons([15,31,47],edge)+
          pair(line(trim,2,'M14 5V58L0 70')+line(edge,2,'M26 88V114'));
        break;
      case 'varsity':
        base = tape(116,21,edge)+tape(120,3,trim)+tape(126,2,trim);
        front = line(edge,6,'M0 0V131')+buttons([20,40,60,80,100])+
          pair(line(trim,4,'M18 103L34 86'))+line(trim,6,'M14 33L23 55L32 33');
        break;
      case 'wrap':
        base = tape(86,17,trim)+tape(99,3,seam);
        front = shape(trim,seam,'M-26 -3H26L0 38Z')+line(edge,4,'M-26 0L42 86M26 0L0 35')+
          shape(trim,seam,'M-27 94L-13 124L-22 121L-31 101L-35 117L-42 120L-35 93Z')+oval(trim,seam,-29,94,7,6);
        break;
      case 'turtleneck':
        base = line(edge,2,'M-56 121Q0 126 56 121')+
          Array.from({length:17},(_,i)=>line(edge,1.3,`M${i*6-48} 124v10`)).join('');
        front = shape(P.top,edge,'M-22 0Q0 7 22 0L26 15Q0 26 -26 15Z')+
          line(edge,1.5,'M-17 7V15M-9 9V17M0 9V18M9 9V17M17 7V15');
        break;
      case 'safari':
        base = tape(91,10,edge);
        front = pair(shape(P.top,edge,'M15 -4L29 6L19 26L0 10Z')+
          line(edge,2,'M11 39H38V68Q24 74 11 68ZM11 44L24 51L38 44')+oval(trim,edge,24,54,2,2))+
          line(edge,2,'M0 12V133')+buttons([29,52,75,115])+shape(trim,seam,'M-10 90H10V102H-10Z');
        break;
    }
    if (back) return P.front === 'overalls' ? base + pair(line(P.top,12,'M25 1L-8 67')) + tape(62,80,P.top) : base;
    return base+(front ? `<g transform="translate(${x} 0)">${front}</g>` : '');
  }

  // `turn` slides the front of the clothing toward the side the character faces. Since 2026-12-10 the body turns with
  // the head, not only the head on a front-on body: the front slides further, the side of the torso that swings into
  // view is shaded, and `figure` draws the torso and arms narrower (TURN_SQUASH), as shoulders seen at an angle are.
  function body(turn = 0, plain = false, trail = 0) {
    const x = turn*26, half = 15-Math.abs(turn)*5, w = P.waist, p = P.paunch ?? 0, clip = `body${serial++}`;
    const outline = `M-34 0C${-w} 3 ${-w-4-p} ${30+p*5} ${-w-p*.4} 130Q0 ${137+p*.6} ${w+p*.4} 130C${w+4+p} ${30+p*5} ${w} 3 34 0Q0 9 -34 0Z`;
    let inside = garment(turn, x, false);
    if (P.front === 'open') inside = shape(P.inner, P.innerShade, `M${x-half} -4Q${x} 16 ${x+half} -4L${x+half+6} 142H${x-half-6}Z`)+
      (P.mark ? `<path fill="${P.mark}" d="M${x+1} 54h9v5h-9zM${x-7} 60h9v5h-9zM${x-15} 66h9v5h-9z"/>` : '');
    if (P.front === 'shirt') {
      const grid = P.checks ? [...Array(11)].map((_, i) => `M${-70+i*14} -6V142`).join('')+[...Array(10)].map((_, i) => `M-80 ${8+i*14}H80`).join('') : '';
      inside = (grid ? `<path fill="none" stroke="${P.topShade}" stroke-width="1.3" opacity=".6" d="${grid}"/>` : '')+line(P.topShade, 2, `M${x} 8V140`)+
        [30, 56, 82, 108].map(y => `<circle cx="${x}" cy="${y}" r="1.7" fill="${P.topShade}"/>`).join('')+
        (P.lanyard ? line('#3f6f79', 2.6, `M${x-11} 1L${x} 60L${x+11} 1`)+`<rect x="${x-8}" y="59" width="16" height="21" rx="2.5" fill="#f4f4ee" stroke="#b3b8ae" stroke-width="1.3"/><path fill="#3f6f79" d="M${x-8} 63h16v4h-16z"/>` : '');
    }
    // Added 2026-11-26, all optional and all drawn inside the body's outline: stripes across a top, a tie, a necklace,
    // a sleeveless vest over the top (with reflective bands if `hiVis`), an apron, and a robot's chest panel.
    if (P.stripes) inside = [...Array(8)].map((_, i) => `<rect x="-90" y="${12+i*17}" width="180" height="7.5" fill="${P.stripes}"/>`).join('')+inside;
    if (P.tie && (P.front === 'shirt' || P.front === 'open')) inside += `<path${trail ? ` transform="rotate(${-trail} ${x} 5)"` : ''} fill="${P.tie}" stroke="${C.ink}" stroke-opacity=".25" stroke-width="1" d="M${x-4.5} 5H${x+4.5}L${x+3} 14L${x+7.5} 64L${x} 74L${x-7.5} 64L${x-3} 14Z"/>`;
    if (P.vest) inside += `<path fill="${P.vest}" d="M-90 -8H${x-7}L${x-4} 142H-90ZM90 -8H${x+7}L${x+4} 142H90Z"/>`+line(P.vestShade ?? P.topShade, 1.6, `M${x-7} -4L${x-4} 142M${x+7} -4L${x+4} 142`)+
      (P.hiVis ? `<path fill="#eef1f2" d="M-90 78H${x-5}V88H-90ZM90 78H${x+5}V88H90ZM-90 104H${x-4.6}V114H-90ZM90 104H${x+4.6}V114H90Z"/>` : '');
    if (P.necklace) inside += line(P.necklace, 2, `M${x-13} 3Q${x} 27 ${x+13} 3`)+`<circle cx="${x}" cy="16.5" r="3.4" fill="${P.necklace}"/>`;
    if (P.apron) inside += `<path fill="${P.apron}" stroke="${P.apronShade ?? P.topShade}" stroke-width="1.6" d="M${x-17} 30H${x+17}L${x+21} 62L${x+70} 70V146H${x-70}V70L${x-21} 62Z"/>`+
      line(P.apronShade ?? P.topShade, 2.2, `M${x-17} 30L${x-11} 2M${x+17} 30L${x+11} 2M${x-13} 96H${x+13}V114H${x-13}Z`);
    if (robot) inside += `<rect x="${x-21}" y="34" width="42" height="40" rx="6" fill="${P.inner ?? '#2c3640'}" stroke="${P.topShade}" stroke-width="1.6"/>`+
      [[-10, P.accent ?? '#e0563f'], [0, '#f0c94a'], [10, '#5fc48a']].map(([dx, fill]) => `<circle cx="${x+dx}" cy="46" r="3.6" fill="${fill}"/>`).join('')+line('#8fa3b3', 2, `M${x-12} 58H${x+12}M${x-12} 65H${x+4}`);
    // A lit core on the chest, for agents (2026-11-27).
    if (P.core) inside += `<circle cx="${x}" cy="40" r="10" fill="${P.core}" opacity=".3"/><circle cx="${x}" cy="40" r="5.5" fill="${P.core}"/>`;
    // The flank: a soft shade down the side they are turning away from.
    if (!plain && Math.abs(turn) > .08) { const side = turn > 0 ? -1 : 1, deep = Math.abs(turn)*30;
      inside += `<path fill="${C.ink}" opacity=".13" d="M${side*80} -10H${side*(w+6-deep)}Q${side*(w-2-deep)} 70 ${side*(w+4-deep)} 146H${side*80}Z"/>`; }
    if (plain) inside = garment(turn, 0, true);
    else if (P.front === 'hoodie') inside = shape(P.top, P.topShade, `M${x-22} 94Q${x} 86 ${x+22} 94L${x+27} 124H${x-27}Z`)+line('#f6f1fb', 2.4, `M${x-6} 6V32M${x+6} 6V27`);
    return shape(P.top, P.topShade, outline)+`<clipPath id="${clip}"><path d="${outline}"/></clipPath><g clip-path="url(#${clip})">${inside}</g>`;
  }
  const neck = orb ? `<ellipse cx="0" cy="-4" rx="21" ry="6" fill="${glow}" opacity=".75"/>` : shape(P.skin, P.skinShade, 'M-12 -12V8Q0 14 12 8V-12Z');
  const hood = P.front === 'turtleneck' ? shape(P.top,P.topShade,'M-17 -12H17L21 12H-21Z') :
    P.front === 'hoodie' ? `<ellipse cx="0" cy="5" rx="33" ry="15" fill="${P.topShade}"/>` : '';
  // Cloth at the neck (2026-11-26): the fall of a headscarf over the shoulders, or a scarf with one end hanging.
  const hatTone = P.hatColour ?? '#4a5a6a', hatDark = P.hatShade ?? '#3a4855';
  const wrap = (scarfed ? `<ellipse cx="0" cy="7" rx="37" ry="19" fill="${hatTone}" stroke="${hatDark}" stroke-width="${EDGE}"/>` : '')+
    (P.scarf ? `<rect x="7" y="6" width="17" height="50" rx="5" fill="${P.scarf}" stroke="${P.scarfShade ?? C.ink}" stroke-opacity="${P.scarfShade ? 1 : .22}" stroke-width="1.4"/>`+
      `<ellipse cx="0" cy="5" rx="27" ry="11.5" fill="${P.scarf}" stroke="${P.scarfShade ?? C.ink}" stroke-opacity="${P.scarfShade ? 1 : .22}" stroke-width="1.4"/>` : '');
  // What is worn below the hip (2026-11-26). `bottom` is trousers, shorts, a skirt or a dress; a dress takes the top's
  // colour. `hem` is how far a skirt or dress falls, from 0 (short) to 1 (the ankle). `long` is how far the top itself
  // hangs below the hip, from 0 to 1: a long coat, a lab coat, a kurta or a tunic. Bare legs are skin, or `tights`.
  const bare = ['shorts', 'skirt', 'dress'].includes(P.bottom), calf = P.tights ?? P.skin, calfEdge = P.tights ? P.legsShade : P.skinShade;
  const cloth = P.bottom === 'dress' ? [P.top, P.topShade] : [P.legs, P.legsShade], hemY = 158+(P.hem ?? .35)*104;
  const skirt = turn => { const w = P.waist-3, flare = 5+(P.hem ?? .35)*9;
    return shape(cloth[0], cloth[1], `M${-w} 116H${w}L${w+flare+turn*3} ${hemY}Q${turn*4} ${hemY+7} ${-w-flare+turn*3} ${hemY}Z`); };
  const tail = turn => { const length = P.long ?? (P.front === 'kurta' ? .42 : 0); if (!length) return ''; const w = P.waist+1, end = 132+length*122, x = turn*26, open = P.front === 'open';
    return open ? shape(P.top, P.topShade, `M${-w} 118H${x-9}L${x-13} ${end}Q${(x-13-w)/2-3} ${end+5} ${-w-5} ${end}Z`)+shape(P.top, P.topShade, `M${w} 118H${x+9}L${x+13} ${end}Q${(x+13+w)/2+3} ${end+5} ${w+5} ${end}Z`)
      : shape(P.top, P.topShade, `M${-w} 118H${w}L${w+5} ${end}Q0 ${end+6} ${-w-5} ${end}Z`)+line(P.topShade, 1.6, `M${-w+9} ${end-26}V${end+1}M${w-9} ${end-26}V${end+1}`); };
  const phones = P.headphones ? line('#33333b', 7, 'M-25 3Q0 30 25 3')+oval('#44444f', '#2a2a31', -27, 4, 8, 12)+oval('#44444f', '#2a2a31', 27, 4, 8, 12) : '';
  // A supporting shoe stays on its floor mark. The other leg folds forward at the
  // knee and the shoe rocks from toe-off to heel strike. Both meet the resting rig.
  function legs(turn = 0, stride) {
    const gap = 17-Math.abs(turn)*10, toe = turn*15;
    const feet = stride ? [...stride.feet] : [-1,1].map(side => ({ side, x:side*gap+toe+side*3, y:270 }));
    // In profile the nearer trouser leg crosses in front of the other.
    if (stride && turn > 0) feet.reverse();
    return feet.map(({ side, x, y, bend, angle }, index) => {
      const hip = side*gap*(1-.25*(stride?.amount ?? 0));
      // Keep the ankle above the heel even when the toes turn out.
      const ankle = x-toe*.43-side*3*(1-Math.abs(turn)), bottom = y-10;
      let path = `M${hip} 126L${ankle} ${bottom}`, shorts = `M${hip} 126L${ankle} 176`;
      if (stride) {
        const simple = [(hip+ankle)/2, (126+bottom)/2];
        const knee = stride.heading ? mixPoint(simple,
          joint([hip,126],[ankle,bottom],69,68,-bend),.88*stride.amount) : [simple[0]+bend,simple[1]];
        const thigh = mixPoint([hip,126],knee,.78), shin = mixPoint(knee,[ankle,bottom],.22);
        path = `M${hip} 126L${thigh}Q${knee} ${shin}L${ankle} ${bottom}`;
        shorts = `M${hip} 126L${mixPoint([hip,126],knee,.735)}`;
      }
      const far = stride && index === 0;
      // The instep shifts with the turn. The sole keeps the same floor height.
      const instep = ankle-x;
      const floor = stride?.heading ? `<ellipse cx="${x}" cy="${270-stride.dip+8}" rx="20" ry="3.8" fill="#251e22" opacity="${.19*stride.amount*(1-Math.min(1,Math.abs(angle)/19))}"/>` : '';
      const shoe = floor+`<g transform="translate(${x} ${y}) rotate(${angle ?? 0})">`+
        shape(P.shoe,P.shoeShade,`M-18 6Q-21 -3 -12 -6L${instep-6} -11H${instep+6}L11 -6Q21 -3 18 6Q17 9 12 9H-13Q-17 9 -18 6Z`)+
        line(P.shoeShade,2,'M-17 5H17')+'</g>';
      const leg = bare ? tube(path,15,calf,calfEdge)+(P.bottom === 'shorts' ? tube(shorts,22,P.legs,P.legsShade) : '') :
        tube(path,21,P.legs,P.legsShade);
      const shadow = far ? `<g opacity="${.24*stride.amount}">${line('#231d24',bare ? 15 : 21,path)}</g>` : '';
      return leg+shadow+shoe;
    }).join('')+hem(turn,stride?.cloth);
  }
  function hem(turn,cloth) {
    const fabric = (P.bottom === 'skirt' || P.bottom === 'dress' ? skirt(turn) : '')+tail(turn);
    return cloth && fabric ? `<g transform="rotate(${cloth} 0 123)">${fabric}</g>` : fabric;
  }
  // During a change of level keep both soles on the same marks. The thighs
  // come forward (and shorten in projection) while the knees move apart.
  function changingLevel(turn, sit) {
    const gap = 17-Math.abs(turn)*10, toe = turn*15, floor = 270-32*sit;
    const back = -turn*48*sit, across = turn*44*sit;
    const drape = bare && P.bottom !== 'shorts' || P.front === 'kurta' || P.long;
    const leg = [-1,1].map(side => {
      const x = side*(gap+3)+toe, hip = [side*gap+back,126];
      const knee = [side*(gap+6*sit)+across+toe*.45,195-49*sit];
      const path = `M${hip}L${knee}L${x} ${floor-9}`;
      const round = drape ? '' : `<g opacity="${sit}">${tube(`M${hip}L${knee}`,28,P.legs,P.legsShade)}</g>`;
      return tube(path,bare ? 15 : 21,bare ? calf : P.legs,bare ? calfEdge : P.legsShade)+round+
        (P.bottom === 'shorts' ? tube(`M${hip}L${mixPoint(hip,knee,.78)}`,22,P.legs,P.legsShade) : '')+
        oval(P.shoe,P.shoeShade,x,floor,19,9.5);
    }).join('');
    if (!drape) return leg;
    // Cloth folds over the lap. Keep the waistband on the retreating hips
    // while the bottom edge follows the knees toward the viewer.
    const coat = P.long || P.front === 'kurta';
    const [fill,edge] = coat ? [P.top,P.topShade] : cloth;
    const y = mix(coat ? 132+(P.long ?? .42)*122 : hemY,165,sit);
    const w = P.waist, hem = mix(w+5,w*.84,sit);
    const fold = shape(fill,edge,`M${back-w} 118H${back+w}Q${back+w+5} 134 ${across+hem} ${y-8}Q${across+hem+1} ${y+10} ${across} ${y+4}Q${across-hem-1} ${y+10} ${across-hem} ${y-8}Q${back-w-5} 134 ${back-w} 118Z`);
    const crease = `<g opacity="${sit*.72}">${line(edge,2,`M${back-w+6} 132Q${across} 153 ${across+hem-23} 143`)}</g>`;
    return leg+fold+crease;
  }
  // Legs of someone sitting on a sofa or bench, seen from the front: the thighs point at the viewer, so each is
  // a rounded knee over the lap, with the shin hanging below it. Drawn over the body's hem. Feet land at y 238.
  function sitLegs(turn = 0) {
    const gap = 19-Math.abs(turn)*8, toe = turn*15;
    const draped = P.bottom === 'skirt' || P.bottom === 'dress', lap = Math.min(226, 150+(P.hem ?? .35)*84);
    return [-1, 1].map(side => (bare ? tube(`M${side*gap+toe*.4} 150V226`, 15, calf, calfEdge) : tube(`M${side*gap+toe*.4} 150V226`, 20, P.legs, P.legsShade))+oval(P.shoe, P.shoeShade, side*gap+toe+side*3, 238, 19, 9.5)).join('')+
      (draped ? `<rect x="${-gap-17}" y="126" width="${2*gap+34}" height="${lap-126}" rx="14" fill="${cloth[0]}" stroke="${cloth[1]}" stroke-width="${EDGE}"/>` : [-1, 1].map(side => oval(P.legs, P.legsShade, side*gap, 143, 15, 17)).join(''));
  }
  // The acting figure: seated behind a table, standing with legs, or (sitting) on a seat with legs in view.
  // The near arm is the screen-left one.
  function figure({ transfer, hips, speech, trail = 0, posture = null, elbow, wrist, hand, bend, prop, farProp, far = REST_FAR, over = false, standing = false, sitting = false, stride, turn = .55, look, mouth, gaze, lid, brow, mirrored = false, tilt = 0, bob = 0, lean = 0, breath = 0, shift = 0, depth = 0, yaw = 0, face, squint = 0 }) {
    // A soft shadow under the feet keeps a standing figure on the floor. Some people always hold something.
    const shadow = standing ? `<ellipse cx="0" cy="${posture !== null ? 273-32*posture : sitting ? 242 : 273}" rx="46" ry="8" fill="#1d2420" opacity=".13"/>` : '', held = prop ?? P.holds?.[standing && !sitting ? 'standing' : 'seated'];
    // Shoulders seen at an angle are narrower: the torso and both arms are drawn slimmer the further the body turns.
    const slim = art => `<g transform="scale(${(1-TURN_SQUASH*Math.abs(turn)).toFixed(3)} 1)">${art}</g>`;
    // Pivot the upper body at the hip. Feet and shadow stay planted, and a glance turns only the head.
    // Facing camera, foreshorten the torso and change the head's apparent size
    // around the chin. Facing a partner, the same lean is seen from the side.
    const pivot = shift || depth ? `<g transform="rotate(${Math.atan(shift/130)*180/Math.PI} 0 130)${depth ? ` translate(0 130) scale(1 ${1-Math.abs(depth)*.002}) translate(0 -130)` : ''}">` : '';
    const headScale = HS*(1+depth*.005);
    // Do not turn a two-eye view into a one-eye profile for a passing glance.
    const limit = Math.max(.78,Math.abs(turn));
    const headTurn = Math.max(-limit, Math.min(limit, turn+yaw));
    const endPivot = pivot ? '</g>' : '';
    const lap = sitting && posture === null ? endPivot+sitLegs(hips ?? turn)+pivot : '';
    // Draw the trailing shoulder behind the shirt as the walker turns side on.
    const farArm = slim(arm(FAR, far.elbow, far.wrist, far.hand, farProp, far.bend));
    let cap;
    let nearArm;
    if (transfer && (transfer.carrying || transfer.grip > 0)) {
      // Brim centre is (0,-90) in the head drawing. Rotate both the grip
      // and hat about that point and carry them through the same head pivot.
      const { fit, show, carrying, grip } = transfer;
      const arc = Math.sin(Math.PI*fit);
      const x = -69*(1-fit)-29*arc, y = mix(136-108*show,-90,fit)-52*arc;
      const angle = 17*(1-fit), a = rad(angle);
      if (carrying) cap = { fit };
      const layer = !carrying ? '' : `<g transform="translate(0 ${-2-breath*1.4}) scale(${headScale}) translate(0 ${bob}) rotate(${tilt}) translate(${x} ${y}) rotate(${angle}) translate(0 90)">`+
        baseballCap(Math.sin(rad(65*headTurn))*fit,mirrored,'#1f3f8f','#162d68','VC')+'</g>';
      const gx=x-34*Math.cos(a)-8*Math.sin(a), gy=y-34*Math.sin(a)+8*Math.cos(a);
      const h=rad(tilt);
      const anchor=[headScale*(gx*Math.cos(h)-gy*Math.sin(h)),-2-breath*1.4+headScale*(bob+gx*Math.sin(h)+gy*Math.cos(h))];
      const target=carrying ? anchor : mixPoint(poseOf('rest',standing && !sitting).wrist,anchor,grip);
      if (!carrying) target[0] -= 55*4*grip*(1-grip);
      const hinge=joint(NEAR,target,69,68,-1);
      const armElbow=carrying ? mixPoint([-77,82],hinge,smooth((show-.25)/.75)) :
        mixPoint(elbow,hinge,grip);
      const rotation=Math.atan2(target[0]-armElbow[0],armElbow[1]-target[1])*180/Math.PI;
      nearArm=arm(NEAR,armElbow,target,grip>.55 ? 'brim' : grip>.15 ? 'opening' : hand,
        undefined,mix(bend,angle+tilt+10-rotation,grip),layer);
      over = true;
    } else nearArm = slim(arm(NEAR, elbow, wrist, hand, held, bend));
    const profile = stride?.loose && !held && !farProp && !over && Math.abs(turn) > .5;
    const backArm = profile ? (turn > 0 ? farArm : nearArm) : '';
    const arms = profile ? (turn > 0 ? nearArm : farArm) : farArm+(over ? '' : nearArm);
    const contact = speech && !speech.onlyLips && !machine ? `<ellipse cx="${headTurn*3}" cy="4" rx="19" ry="${4+speech.jaw*.3}" fill="#362327" opacity=".1"/>` : '';
    const slide = posture ? `<g transform="translate(${-(hips ?? turn)*48*posture} 0)">` : '';
    const root = stride ? `${shadow}<g transform="translate(0 ${stride.dip})">` : `<g transform="rotate(${lean})">${shadow}`;
    return `${root}${backArm}${posture !== null ? changingLevel(hips ?? turn,posture) : standing && !sitting ? legs(hips ?? turn, stride) : ''}${slide}${pivot}${hood}${neck}<g transform="translate(0 ${-breath})">${slim(body(turn,false,trail))}${phones}${wrap}${contact}</g>${lap}${arms}`+
      `<g transform="translate(0 ${-2-breath*1.4}) scale(${headScale})">${head({ turn:headTurn, cap, speech, trail, look, mouth, gaze, lid, brow, face, squint, tilt, bob, mirrored })}</g>${over ? nearArm : ''}${endPivot}${slide ? '</g>' : ''}</g>`;
  }
  // The same person from behind, for the near edge of someone else's shot.
  function behind() {
    const top = CY-RY, chin = CY+RY, id = `back${serial++}`;
    const egg = skull(0);
    if (scarfed) return `${neck}${body(0, true)}${wrap}<g transform="translate(0 -2) scale(${HS})"><path fill="${hatTone}" stroke="${hatDark}" stroke-width="${EDGE}" d="${egg}" transform="translate(0 ${CY-3}) scale(1.15 1.13) translate(0 ${-CY})"/></g>`;
    const long = style.long || style.fall !== undefined ? `<path fill="${P.hair}" d="M${-R-6} ${CY-12}V8Q${-R-6} 24 ${-R+12} 24H${R-12}Q${R+6} 24 ${R+6} 8V${CY-12}Z"/>` : '';
    const bun = style.bun ? `<circle cx="0" cy="${CY-RY-9}" r="15" fill="${P.hair}"/>` : '';
    const hair = style.bald ? '' : `<clipPath id="${id}"><path d="${egg}" transform="translate(0 ${CY}) scale(1.05) translate(0 ${-CY})"/></clipPath>`+
      `<g clip-path="url(#${id})"><ellipse cx="0" cy="${CY-20}" rx="${R+8}" ry="${RY*.92}" fill="${P.hair}"/></g>`;
    return `${hood}${neck}${body(0, true)}<g transform="translate(0 -2) scale(${HS})">`+
      (style.bald ? '' : `${hairOutline(0)}${long}${bun}<ellipse cx="0" cy="${CY-25}" rx="${R+style.rx}" ry="${style.ry}" fill="${P.hair}"/>`)+
      oval(P.skin, P.skinShade, -R, CY+7, 8.5, 12)+oval(P.skin, P.skinShade, R, CY+7, 8.5, 12)+shape(P.skin, P.skinShade, egg)+hair+
      (style.low ? oval(P.hair,P.strand ?? P.hair,0,CY+36,24,21) : '')+`</g>`;
  }
  // A whole standing figure for the line-up on the cast sheet.
  function standing(turn, look = 'neutral', mouth = 'X') {
    const swing = 1-Math.abs(turn)*.55;
    const left = arm([-44*swing-4*turn, 18], [-58*swing, 74], [-52*swing, 126], 'loose');
    const right = arm([44*swing-4*turn, 18], [58*swing, 74], [52*swing, 126], 'loose');
    return `${turn > 0 ? right : left}${legs(turn)}${hood}${neck}${body(turn)}${phones}${wrap}${turn > 0 ? left : right}<g transform="translate(0 -2) scale(${HS})">${head({ turn, look, mouth })}</g>`;
  }
  return { head, figure, standing, hands, behind, spec:P };
}

// ---- Directing a scene from a compiled Studio timeline --------------------------------------------
// The timeline gives the cut clock, who is in each cut with their marks, the camera, the recorded
// lines with mouth cues, and the cut sheet's beats (moods, looks, gestures). This turns those into
// cutout acting. Extra acting from the episode's cutout-acting.json is layered on top.
export const FPS = 24, W = 960, H = 540;
const SEATS = { ch001:235, ch003:480, ch002:716 }, WIDE_SEATS = { ch001:300, ch003:480, ch002:660 }, CHIN = 267, CABIN_CHIN = 300, FIG = .75;
const MIRRORED = new Set(['ch002']);   // drawn flipped at the table, so the Manager's near arm is on his own side
// Our own framings for the meeting room, as [left, top, width] in the room's units.
const cameras = { WIDE:[190, 110, 580], NEEL:[31, 136, 444], 'NEEL-CLOSE':[70, 143, 360], MGR:[475, 136, 444], 'MGR-CLOSE':[521, 143, 360],
  CEO:[258, 136, 444], 'CEO-CLOSE':[300, 143, 360] };
const moodLooks = { smug:'smug', savour:'smug', pained:'annoyed', puzzled:'skeptical', worried:'worried', tired:'tired', blank:'bored', deadpan:'bored', eager:'offer', neutral:'neutral', thinking:'thinking' };
const actionPoses = { 'palm-up':'offer', 'hand-up':'offer', elbows:'rest', 'hand-down':'rest', unthink:'rest', sit:'rest', shrug:'shrug', 'wave-through':'wave', type:'type',
  thinker:'thinker', point:'point', 'hands-pockets':'pockets', 'phone-up':'phone', sip:'sip', cross:'cross', 'rub-temple':'temple', 'pinch-nose':'pinch' };
const beatMouths = { smile:'J', grin:'J', smirk:'S', flat:'A', open:'F' };
const openness = { X:0, A:.1, B:.3, C:.65, D:1, E:.6, F:.4, G:.3, H:.5 };
// Ease that arrives a touch past the target and comes back, like a real gesture.
export const settle = t => { const v = Math.max(0, Math.min(1, t))-1; return 1+2.2*v*v*v+1.2*v*v; };
const smooth = t => { const v = Math.max(0, Math.min(1, t)); return v*v*(3-2*v); };
export const MOVE = 8;   // frames a pose change takes
// A named pose for a seated or a standing figure. "rest" is hands on the table, or arms hanging.
export function poseOf(name, standing) {
  const pose = bodies[name === 'rest' ? (standing ? 'hang' : 'lean') : name] ?? bodies.lean;
  return { ...pose, far:pose.far ?? (standing ? bodies.hang.far : REST_FAR) };
}

// Short performances play over the current expression and pose. Each track lists [frame, offset]
// pairs at 24 fps. Zero at the start and end is implicit. The eyes, head, weight and hands can
// arrive separately. None of these cues changes the actor's permanent state or recorded mouth.
export const motionStrengths = { subtle:.6, normal:1, bold:1.35 };
export const motions = {
  // Dialogue accents. Prefer one clear action, with a longer return than onset.
  'catch-on': { label:'Pause in recognition', frames:27, quiet:[[3,1],[22,1]], eyesY:[[4,-2],[14,-2]], bob:[[5,1],[12,-3.4],[19,-2.5]], breath:[[12,2],[17,1.6]] },
  'shift-weight': { label:'Settle onto one foot', frames:47, shift:[[6,-1.8],[21,9],[34,8]], tilt:[[16,-1.6],[31,-1]], breath:[[10,1.1],[24,-1.5]] },
  'draw-back': { label:'Hesitate mid-gesture', frames:25, wristX:[[6,-4],[15,12],[20,9]], wristY:[[7,-5],[17,7]], tilt:[[15,1.8]] },
  'nod-once': { label:'Nod once', frames:19, bob:[[3,-1.5],[8,6],[12,4]], tilt:[[9,1.5]] },
  'question': { label:'Tilt in curiosity', frames:32, tilt:[[9,-6],[19,-5]], bob:[[12,-2.5],[19,-2]] },
  'chin-up': { label:'Lift the chin', frames:31, bob:[[9,-6],[19,-5]], breath:[[10,1.5],[20,1]] },
  'reconsider': { label:'Look away and back', frames:29,
    eyesX:[[3,-5],[13,-4],[19,0]], eyesY:[[4,4],[12,4],[20,0]], yaw:[[4,0],[10,-.15],[16,-.13]], bob:[[12,3]] },
  'exhale': { label:'Let the shoulders drop', frames:38,
    breath:[[7,2.5],[10,2.5],[22,-3],[29,-2]], bob:[[8,-1],[24,2]], bothY:[[8,-2],[24,3]] },
  'incline': { label:'Lean closer', frames:36, approach:[[10,9],[21,8]], tilt:[[12,-2],[23,-2]] },
  'withdraw': { label:'Ease back', frames:34, approach:[[9,-8],[19,-7]], bob:[[10,-2],[19,-1]] },
  'small-no': { label:'Shake head once', frames:21, yaw:[[5,-.14],[12,.12],[17,-.035]] },
  'palm-lift': { label:'Lift an open hand', frames:26, wristX:[[9,-9],[14,-8]], wristY:[[4,-3],[9,-16],[15,-12]] },
  'hold-steady': { label:'Go still for the punchline', frames:30,
    quiet:[[4,1],[24,1]], bob:[[6,2],[22,2]] },
  'glance-left': glance(-1),
  'glance-right': glance(1),
  'check-down': { label:'Check the desk', frames:26,
    eyesY:[[3,7],[14,7]], bob:[[7,6],[16,5]], tilt:[[8,4],[16,4]], squint:[[4,.28],[15,.28]] },
  'search': { label:'Search for words', frames:36,
    eyesX:[[3,-5],[13,-5],[17,5],[25,5]], eyesY:[[4,-6],[24,-5]], tilt:[[10,-5],[23,4]], brow:[[7,4],[22,3]] },
  'brow': { label:'Lift both brows', frames:23, brow:[[6,2.4],[12,2]] },
  'squint': { label:'Narrow the eyes', frames:32,
    squint:[[8,.30],[20,.28]], brow:[[9,-3],[20,-3]], tilt:[[13,4],[21,3]], shift:[[14,7],[22,6]] },
  'slow-blink': { label:'Slow blink', frames:14, blink:[[4,1],[6,1],[13,0]] },
  'double-blink': { label:'Blink twice', frames:16,
    blink:[[2,1],[3,1],[6,0],[9,0],[11,1],[12,1]] },
  'listen': { label:'Lean in to listen', frames:38,
    shift:[[12,15],[25,14]], tilt:[[10,8],[24,6]], brow:[[5,4],[20,2]], bob:[[13,4],[26,3]] },
  'recoil': { label:'Pull back', frames:26,
    shift:[[2,2],[7,-16],[13,-12]], bob:[[2,2],[6,-6],[14,-3]], tilt:[[8,-9],[16,-5]], brow:[[4,6],[14,4]] },
  'double-take': { label:'Double take', frames:32,
    eyesX:[[2,-5],[6,-4],[9,6],[17,3]], yaw:[[6,-.18],[12,.2],[17,.12]], shift:[[6,-5],[14,12],[22,9]],
    tilt:[[6,-5],[15,8],[22,5]], brow:[[4,-2],[10,7],[20,5]], bob:[[7,3],[12,-5],[20,-2]] },
  'sigh': { label:'Take a breath and sigh', frames:42,
    breath:[[11,5],[15,5],[26,-4],[31,-3]], bob:[[13,-3],[25,6],[31,5]], squint:[[17,.32],[29,.22]], tilt:[[28,5]] },
  'agree': { label:'Nod twice', frames:25,
    bob:[[3,-2],[7,8],[12,-2],[16,5]], tilt:[[8,3],[12,0],[17,2]], brow:[[4,4],[13,2]] },
  'emphasis': { label:'Stress a word', frames:20,
    bob:[[4,-3],[8,6],[13,-1]], brow:[[4,5],[9,-2]], wristY:[[4,-14],[9,12],[14,-2]], wristX:[[6,-8],[11,2]] },
  'sweep': { label:'Sweep a hand out', frames:32,
    wristX:[[4,6],[13,-26],[19,-23]], wristY:[[4,5],[10,-20],[19,-6]], shift:[[6,3],[16,-8]], tilt:[[14,-5],[22,-3]] },
  'shrug': { label:'Lift both shoulders', frames:29,
    breath:[[7,5],[15,4]], bothY:[[3,3],[9,-17],[16,-15]], tilt:[[11,7],[18,5]], brow:[[5,5],[15,3]] },
};

function glance(direction) {
  // Screen directions stay constant even for a mirrored character.
  return { label:direction < 0 ? 'Glance left' : 'Glance right', frames:24,
    screenEyes:[[2,7*direction],[5,5*direction],[13,2*direction],[16,-2*direction]],
    screenTurn:[[3,0],[9,.26*direction],[14,.24*direction]], brow:[[5,2]] };
}

function motionAt(cues, at, flip) {
  const offsets = {};
  for (const { frame, motion, strength } of cues) {
    const age = at-frame;
    if (age <= 0 || age >= motion.frames) continue;
    for (const [key, points] of Object.entries(motion)) {
      if (!Array.isArray(points)) continue;
      const next = points.findIndex(([f]) => f > age);
      const [a,x] = points[next < 0 ? points.length-1 : next-1] ?? [0,0];
      const [b,y] = points[next] ?? [motion.frames,0];
      const amount = mix(x,y,smooth((age-a)/(b-a)));
      offsets[key] = (offsets[key] ?? 0)+amount*(key === 'blink' ? 1 : strength);
    }
  }
  // Bound overlapping cues so a second accent cannot pull a hand or eye off the drawing.
  const limit = (value, max) => Math.min(max, Math.max(-max, value));
  const value = (key, max) => limit(offsets[key] ?? 0, max);
  return {
    eyesX:limit((offsets.eyesX ?? 0)+flip*(offsets.screenEyes ?? 0),8), eyesY:value('eyesY',8),
    yaw:limit((offsets.yaw ?? 0)+flip*(offsets.screenTurn ?? 0),.36),
    approach:value('approach',12), quiet:value('quiet',1), blink:value('blink',1), squint:value('squint',.55), brow:value('brow',3.2),
    bob:value('bob',10), tilt:value('tilt',12), shift:value('shift',21), breath:value('breath',7),
    wristX:value('wristX',34), wristY:value('wristY',26), bothY:value('bothY',23),
  };
}

const still = motionAt([], 0, 1);

// Project the same two brows continuously through a turn. The head-on pose is
// the midpoint, so the far brow never jumps to the near brow at the camera.
function browAt(face, side, turn) {
  const a = { ...brows(), ...face.near }, b = { ...brows(), ...face.far };
  const perspective = side*Math.sign(turn)*smooth(Math.abs(turn)/.45);
  const paired = (x,y) => (x+y)/2+perspective*Math.max(-.75,Math.min(.75,(x-y)/2));
  return brows(paired(a.lift,b.lift),paired(a.tilt,b.tilt),paired(a.arch,b.arch));
}

// Use a separate clock for a change of expression. Later pose and look cues
// don't restart it. The mouth still follows the recording on the exact frame.
function faceAt({ start, from, to }, frame) {
  if (!from || frame >= start+6) return to;
  const t = smooth((frame-start)/6);
  const between = (a,b,fallback = 0) => mix(a ?? fallback,b ?? fallback,t);
  const pair = (a = brows(),b = brows()) => brows(between(a.lift,b.lift),between(a.tilt,b.tilt),between(a.arch,b.arch,2.5));
  return { ...to, near:pair(from.near,to.near), far:pair(from.far,to.far),
    lid:between(from.lid,to.lid), big:between(from.big,to.big,1), slant:between(from.slant,to.slant),
    gaze:mixPoint(from.gaze ?? [0,0],to.gaze ?? [0,0],t) };
}

function faceTrack(beats) {
  const track = [{ start:0, look:'neutral', to:expressions.neutral }];
  for (const { frame, action, arg } of beats) {
    if (action !== 'face' && action !== 'mood') continue;
    const look = action === 'mood' ? moodLooks[arg] ?? 'neutral' : arg;
    const to = expressions[look], previous = track.at(-1);
    if (!to || previous.to === to) continue;
    const entry = { start:frame, look, to, from:frame > 0 ? faceAt(previous,frame) : null };
    if (frame === previous.start) track.pop();
    track.push(entry);
  }
  return track;
}

// A Studio walk starts at the existing cast mark. Store the destination as an offset
// so the sketch tool's enter/exit instructions use the same footwork.
export function walkCue(set, mark, target, seconds) {
  if (!mark || mark.sit || set === 'meeting' || set === 'cabin') return { error:'Choose a standing character.' };
  const dest = /^(-?\d+(?:\.\d+)?)(?:,(-?\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?))?$/.exec(target);
  if (!dest) return { error:'Give the destination as X or X,Y*scale.' };
  const x = Number(dest[1]), y = Number(dest[2] ?? mark.y), scale = Number(dest[3] ?? mark.scale);
  if (Math.abs(x) > 3000 || Math.abs(y) > 1500 || scale < .1 || scale > 4 || x === mark.x)
    return { error:'Choose a different X within ±3000, chin height within ±1500 and scale from 0.1 to 4.' };
  if (!/^\d+(?:\.\d+)?$/.test(seconds) || Number(seconds) < .4 || Number(seconds) > 120)
    return { error:'Give the walk 0.4 to 120 seconds.' };
  const frames = Math.round(Number(seconds)*FPS);
  return { from:0, to:x-mark.x, y, scale, frames };
}

// Opt in per actor and cut. Durations are in frames. The authored line stays
// on its original clock regardless of who is quick or slow to react.
export const performances = {
  reserved: { turn:11, gesture:13, reach:.74, step:59, weight:.75 },
  natural:  { turn:9, gesture:10, reach:.9, step:68, weight:1 },
  eager:    { turn:7, gesture:8, reach:1, step:73, weight:1.12 },
};
const clamp = (n, lo, hi) => Math.max(lo,Math.min(hi,n));

// Compute the start of each transition from where the preceding one actually
// reached. Sampling is independent of playback order, even for interrupted turns.
function blendTrack(keys, frame, sample, span) {
  const i = keys.findLastIndex(key => key.frame <= frame);
  if (i < 0) return sample(keys[0],0);
  const key = keys[i];
  if (!i || frame >= key.frame+span) return sample(key,frame);
  const value = blendTrack(keys,key.frame-1,sample,span);
  return mix(value,sample(key,frame),smooth((frame-key.frame)/span));
}

// A moving partner is sampled from their marks and feet alone. Looking back
// never creates a recursive dependency between two actors' performances.
function attention(actor, at, position, actors) {
  const { turn } = actor.performance, flip = actor.flip ? -1 : 1;
  const point = (key,frame) => {
    const other = actors.find(person => person.id === key.target);
    if (!other) return { x:key.facing, y:key.down ? 5 : key.up ? -5 : 0 };
    const target = walkAt(other,frame,0), here = frame === at ? position : walkAt(actor,frame,0);
    const chin = (p,person) => p.y+p.k*(32*(blendTrack(person.postures,frame,k=>k.sit,18)-Number(Boolean(person.sitting)))-68);
    const dx = target.x-here.x, dy = chin(target,other)-chin(here,actor);
    return { x:.61*clamp(dx/85,-1,1), y:clamp(dy/Math.max(120,Math.abs(dx))*8,-4.8,4.8) };
  };
  const eyes = (axis,frame) => blendTrack(actor.focus,frame,(key,f)=>point(key,f)[axis],3);
  const facing = frame => blendTrack(actor.turns,frame,(key,f)=>point(key,f).x,turn);
  const down = blendTrack(actor.focus,at,key=>Number(Boolean(key.down)),4);
  const pitch = blendTrack(actor.turns,Math.max(0,at-2),key=>key.down ? 3.2 : key.up ? -3 : 0,turn);
  const head = facing(Math.max(0,at-2)), chest = facing(Math.max(0,at-5))*.74;
  const stride = position.stride;
  const walk = stride?.amount ?? 0;
  const headTurn = mix(head,stride?.heading ?? head,walk);
  const lastWalk = actor.walks.findLast(w => w.frame+w.frames <= at);
  const stance = lastWalk?.endFacing ?? actor.walks[0]?.startFacing ?? facing(0)*.74;
  const torso = mix(chest,stride?.heading ?? chest,walk)+(stride?.twist ?? 0);
  // A soft counter-movement keeps the dots on target as the face catches up.
  const dx = (eyes('x',at)-headTurn)*(1-walk);
  const pull = flip*(facing(Math.max(0,at-6))-facing(Math.max(0,at-10)));
  return {
    torso, hips:flip*mix(stance,stride?.heading ?? stance,walk), yaw:flip*(headTurn-torso), down,
    gaze:[flip*clamp(10*dx,-6.5,6.5),eyes('y',at)*(1-walk)],
    trail:clamp(-4*pull+(stride?.cloth ?? 0),-5,5),
    tilt:clamp(pull*2,-2,2)+pitch,
    shift:flip*(head-chest)*9+(stride?.shift ?? 0),
  };
}

// A short window around the measured cue lets the jaw anticipate the next
// vowel. The lips still close on the exact recorded frame for M, B and P.
function articulation(cueOf, at) {
  const size = { X:10, A:10, B:12, C:13, D:13.5, E:9.5, F:5, G:11, H:13 };
  const cue = cueOf(at);
  let open = 0, width = 0;
  for (const [d,w] of [[-2,.07],[-1,.22],[0,.51],[1,.16],[2,.04]]) {
    const key = cueOf(at+d);
    open += (openness[key] ?? 0)*w;
    width += (size[key] ?? 10)*w;
  }
  const voiced = cue !== 'X' && cue !== 'A';
  return { jaw:cue === 'A' ? 0 : 3.6*open,
    width:voiced ? clamp(width/(size[cue] ?? 10),.78,1.25) : 1,
    height:voiced ? clamp((open+.1)/((openness[cue] ?? 0)+.1),.57,1.4) : 1 };
}

// Half width, opening, roundness, visible teeth and tongue. Both sides
// of a transition come from this line alone, even when seeking backwards.
const lipTargets = {
  X:[10,0,.30,0,0], A:[10,0,.30,0,0], B:[11,4,.32,3,0],
  C:[13,12,.40,3.5,.30], D:[13,18,.55,4,.42], E:[9,12,.68,2,.20],
  F:[5,10,.97,0,0], G:[10,4,.46,4,0], H:[12,10,.48,3,.77],
  I:[13,6,.33,3,.06], R:[8,9,.78,1,.05], Q:[8,5,.75,2,0], Y:[11,7,.46,2,.64],
};
function speakingLips(track, frame, feeling) {
  const key=track[frame], current=lipTargets[key];
  const values=[0,0,0,0,0];
  // Start rounding two frames before the next sound. Preserve full lip
  // seals and teeth-on-lip contact even between two very open vowels.
  for (const [d,weight] of [[-2,.04],[-1,.18],[0,.49],[1,.23],[2,.06]]) {
    const target=lipTargets[track[frame+d]] ?? lipTargets.X;
    for(let i=0;i<values.length;i++) values[i]+=target[i]*weight;
  }
  const speech={width:1,height:1,jaw:key==='A' ? 0 : values[1]*.21};
  if (key==='X') return speech;
  if (key==='A') {
    speech.curve=line(C.mouthLine,3,`M-10 ${-feeling}Q0 ${1+feeling*2} 10 ${-feeling}`);
    return speech;
  }
  // Morph a single outline and clip the teeth and tongue to it. A smile
  // lifts the corners most where the lips are spread.
  const [width,h,round,teeth,tongue]=key==='G' ? current :
    values.map((v,i)=>mix(v,current[i],i===1 ? .18 : .28));
  const w=width+feeling*(1-round), corner=.7-feeling*2.6*(1-round);
  const upper=-h*.43, lower=h*.90, bend=w*round;
  const path=`M${-w} ${corner}C${-bend} ${upper} ${bend} ${upper} ${w} ${corner}C${bend} ${lower} ${-bend} ${lower} ${-w} ${corner}Z`;
  const clip='crop'+serial++, edge=key==='G' ? 1.1 : -.32*h+teeth;
  const enamel=teeth>.5 ? `<path fill="${C.teeth}" d="M-15 -12H15V${edge+2.7}Q0 ${edge-2.7} -15 ${edge+2.7}Z"/>` : '';
  const tip=tongue>.09 ? `<ellipse fill="${C.tongue}" cx="0" cy="${h*(.91-tongue*.74)}" rx="${w*.55}" ry="${h*.25}"/>` : '';
  speech.curve=`<clipPath id="${clip}"><path d="${path}"/></clipPath><path fill="${C.mouth}" d="${path}"/>`+
    `<g clip-path="url(#${clip})">${tip}${enamel}</g>`+line(C.mouthLine,EDGE,path);
  return speech;
}

// Solve a joint from both ends of a limb. The authored elbow chooses which
// side of the shoulder-to-hand line to bend toward. A shorter projected limb
// can point out of the picture plane without stretching to meet a target.
function joint(a,b,upper,lower,side) {
  const x=b[0]-a[0], y=b[1]-a[1], length=Math.hypot(x,y);
  if (length < .001) return [a[0]+side*upper,a[1]];
  const along = clamp((upper*upper-lower*lower+length*length)/(2*length),0,length);
  const height = Math.sqrt(Math.max(0,upper*upper-along*along))*side;
  return [a[0]+(along*x-height*y)/length,a[1]+(along*y+height*x)/length];
}

// Footfalls are fixed points in the room, independent of the frame being drawn.
// The body covers half a step at either end, then travels at a steady pace.
// During step i one shoe stays at mark i while its partner passes it from i-1 to i+1.
function walkAt(actor, at, facing) {
  const walk = actor.walks.findLast(item => item.frame <= at);
  if (!walk) return { x:actor.x+(actor.walks[0]?.from ?? 0), y:actor.y, k:actor.k, facing };
  const dir = Math.sign(walk.to-walk.from), flip = actor.flip ? -1 : 1;
  const finish = { x:actor.x+walk.to, y:walk.y === undefined ? actor.y : walk.y+2*walk.scale, k:walk.scale ?? actor.k };
  const age = at-walk.frame;
  if (age >= walk.frames || !dir) return { ...finish, facing };
  const distance = Math.abs(walk.to-walk.from);
  const style = actor.performance;
  const count = 1+Math.max(1, Math.round(distance/((style?.step ?? 68)*(actor.k+finish.k)/2)));
  const phase = age*count/walk.frames, step = Math.floor(phase), u = phase-step;
  const travel = step === 0 ? u*u/2 : step === count-1 ? count-1-(1-u)**2/2 : phase-.5;
  const point = fraction => ({
    x:mix(actor.x+walk.from,finish.x,fraction),
    y:mix(actor.y,finish.y,fraction),
    k:mix(actor.k,finish.k,fraction),
  });
  // Ease the centre of mass into and out of each supporting step. Foot
  // contacts below stay in world space, including a walk toward the camera.
  const roll = style ? .04*Math.sin(2*Math.PI*u)*smooth(phase)*smooth(count-phase) : 0;
  const pos = point(clamp((travel-roll)/(count-1),0,1));
  const amount = smooth(phase)*smooth(count-phase);
  const turn = mix(facing,dir*.74,amount), local = flip*dir;
  const swing = (step%2 ? -1 : 1)*local;
  const pass = Math.sin(Math.PI*u)**2;
  // The hips are lowest as the heel meets the floor. The shadow stays at floor height.
  const pressure = style ? style.weight*(5.1-6.2*pass) : 3.5-4.5*pass;
  const dip = pressure*amount;
  const feet = [-1,1].map(side => {
    const contact = i => {
      const a = point(Math.max(0,Math.min(1,i/(count-1))));
      const heading = i <= 0 ? walk.startFacing : i >= count-1 ? walk.endFacing : dir*.74;
      const gap = i <= 0 || i >= count-1 ? 20-Math.abs(heading)*10 : 3;
      return [a.x+a.k*(flip*side*gap+15*heading), a.y+270*a.k];
    };
    const moving = side === swing;
    const [x,y] = moving ? mixPoint(contact(step-1),contact(step+1),smooth(u)) : contact(step);
    const lift = moving ? (style ? 16*style.weight : 16)*pass : 0;
    if (style) {
      // Pivot the free shoe about its toe at release and its heel on landing.
      const rock = moving ? Math.sin(2*Math.PI*u) : 0;
      const angle = local*rock*(rock > 0 ? 18 : 12);
      return { side, x:flip*(x-pos.x)/pos.k, y:(y-pos.y)/pos.k-dip-lift-16*Math.abs(Math.sin(rad(angle))),
        angle, lift, bend:local };
    }
    return { side, x:flip*(x-pos.x)/pos.k, y:(y-pos.y)/pos.k-dip-lift,
      bend:local*(3*amount+lift*1.65), angle:moving ? local*12*Math.sin(2*Math.PI*u)*pass : 0 };
  });
  const swingX = -40*Math.cos(Math.PI*phase)*amount;
  if (!style) return { ...pos, facing:turn, stride:{ feet, dip, amount, swingX } };
  const rhythm = Math.PI*phase;
  return { ...pos, facing:turn, stride:{ feet, dip, amount, heading:dir*.74,
    swingX:-36*Math.cos(rhythm-.22)*amount*style.weight,
    twist:.074*Math.cos(rhythm-.25)*amount, balance:dip*.46,
    shift:local*(5*style.weight+3.8*Math.sin(rhythm))*amount,
    cloth:-local*(2.4+2.2*Math.sin(rhythm-.38))*amount } };
}

// Read one cut's beats into a list of dated states per character.
function direct(cut, lines, extra, ids, place, seated, known) {
  const cabin = cut.set === 'cabin', meeting = cut.set === 'meeting';
  const home = id => cabin ? (id === 'ch002' ? -.3 : .3) : meeting ? (id === 'ch001' ? .5 : id === 'ch002' ? -.5 : 0) : 0;
  const toward = (id, target) => ids.includes(target) ? Math.sign(place(target).x-place(id).x)*.6 :
    SEATS[target] && SEATS[id] ? Math.sign(SEATS[target]-SEATS[id])*.6 : 0;
  return ids.map((id, order) => {
    const beats = cut.beats.filter(beat => beat.id === id).map(beat => ({ ...beat, frame:Math.round(beat.at*FPS) }));
    const style = beats.find(b=>b.action === 'performance' && b.frame === 0)?.arg;
    const performance = Object.hasOwn(performances,style) ? performances[style] : null;
    // In a shared shot, anyone without a directed look turns to whoever is speaking.
    if (ids.length > 1 && !beats.some(beat => beat.action === 'look' || (performance && beat.action === 'focus'))) {
      for (const line of lines) if (line.character !== id && ids.includes(line.character)) beats.push({ frame:Math.max(0, line.startFrame-cut.from), action:'look', arg:line.character });
    }
    // Acting added for this render sits on top of the cut sheet's beats.
    for (const item of (extra ?? []).filter(entry => entry.who === id)) {
      const line = item.line && lines.find(entry => entry.id === item.line);
      if (item.line && !line) continue;   // the line moved to another cut since the acting was written
      const frame = Math.max(0, (line ? line.startFrame-cut.from : 0)+Math.round(item.at*FPS));
      for (const [action, arg] of [['look', item.look], ['face', item.face], ['pose', item.pose], ['rest', item.mouth]]) if (arg) beats.push({ frame, action, arg });
    }
    beats.sort((a, b) => a.frame-b.frame);
    const faces = faceTrack(beats);
    let state = { pose:'rest', facing:home(id), down:false, up:false, rest:null, closed:false, rise:0, step:0, inward:0 };
    const turns = [{ frame:0, facing:state.facing }], focus = [...turns];
    const postures = [{ frame:0, sit:Number(Boolean(place(id).sitting)) }];
    const add = (list,key) => {
      if (list.at(-1).frame === key.frame) list.pop();
      list.push(key);
    };
    const snaps = [{ frame:0, state }], flickers = [], walks = [], cues = [];
    for (const beat of beats) {
      if (beat.action === 'performance') continue;
      if (beat.action === 'posture') {
        if (performance && !seated && ['sit','stand'].includes(beat.arg))
          add(postures,{ frame:beat.frame, sit:Number(beat.arg === 'sit') });
        continue;
      }
      if (performance && (beat.action === 'look' || beat.action === 'focus')) {
        const key = { frame:beat.frame, target:beat.arg, down:['down','screen'].includes(beat.arg),
          up:beat.arg === 'up', facing:known(beat.arg) ? toward(id,beat.arg) :
            beat.arg === 'interviewer' ? (id === 'ch002' ? -.3 : .3) : 0 };
        add(focus,key);
        if (beat.action === 'look') add(turns,key);
      }
      if (beat.action === 'focus') continue;
      // A motion must never start a new pose transition, even when it begins mid-gesture.
      if (beat.action === 'motion') {
        if (Object.hasOwn(motions, beat.arg)) cues.push({ frame:beat.frame, motion:motions[beat.arg],
          strength:Object.hasOwn(motionStrengths, beat.strength) ? motionStrengths[beat.strength] : 1 });
        continue;
      }
      if (beat.action === 'walk') {
        if (!seated && !place(id).sitting && Number.isFinite(beat.arg?.from) && Number.isFinite(beat.arg?.to) && beat.arg.frames > 0)
          walks.push({ ...beat.arg, frame:beat.frame });
        continue;
      }
      if (beat.action === 'face' || beat.action === 'mood') continue;
      const next = { ...state };
      if (beat.action === 'pose' && (bodies[beat.arg] || beat.arg === 'rest')) next.pose = beat.arg;
      else if (beat.action === 'rest' && mouths[beat.arg]) next.rest = beat.arg;
      else if (beat.action === 'mouth') next.rest = beatMouths[beat.arg] ?? null;
      else if (beat.action === 'hold') next.hold = props[beat.arg] ? beat.arg : null;
      else if (beat.action === 'eyes-closed') next.closed = true;
      else if (beat.action === 'eyes-open') next.closed = false;
      else if (beat.action === 'half-rise') next.rise = -14;
      else if (beat.action === 'step-forward') next.step = 1;
      else if (beat.action === 'lean-in') next.inward = 4;
      else if (actionPoses[beat.action]) { next.pose = actionPoses[beat.action]; if (beat.action === 'sit') next.rise = 0; }
      else if (beat.action === 'look') {
        next.down = beat.arg === 'down' || beat.arg === 'screen'; next.up = beat.arg === 'up';
        next.target = ids.includes(beat.arg) ? place(beat.arg).x : undefined;
        if (known(beat.arg)) next.facing = toward(id, beat.arg);
        else if (beat.arg === 'camera' || beat.arg === 'crowd') next.facing = 0;
        else if (beat.arg === 'interviewer') next.facing = id === 'ch002' ? -.3 : .3;
        else if (next.down) next.facing = home(id)*.5;
      } else if (['nod', 'shake-head', 'eyeroll'].includes(beat.action)) flickers.push({ frame:beat.frame, kind:beat.action });
      state = next;
      if (beat.frame <= 0) snaps[0].state = state; else if (snaps.at(-1).frame === beat.frame) snaps.at(-1).state = state; else snaps.push({ frame:beat.frame, state });
    }
    // Fix the resting footprints once, even if a look changes in the middle of a step.
    for (const walk of walks) {
      const start = snaps.findLast(snap => snap.frame <= walk.frame).state;
      const end = snaps.findLast(snap => snap.frame <= walk.frame+walk.frames).state;
      walk.startFacing = start.facing;
      walk.endFacing = walk.scale && end.target !== undefined ? Math.sign(end.target-place(id).x-walk.to)*.6 : end.facing;
      if (performance) {
        const facing = (state,x) => state.target === undefined ? state.facing : .61*clamp((state.target-x)/85,-1,1);
        walk.startFacing = facing(start,place(id).x+walk.from)*.74;
        walk.endFacing = facing(end,place(id).x+walk.to)*.74;
      }
    }
    // Timed eye acting owns the eyelids. The automatic blink is held off while a wink or closed eyes are on, and for
    // 14 frames either side, or a blink landing on a wink reads as both eyes closing (seen 2026-11-12).
    const calm = snaps.map((snap, i) => snap.state.closed ? [snap.frame-14, (snaps[i+1]?.frame ?? Infinity)+14] : null).filter(Boolean);
    faces.forEach(({ start, to }, i) => {
      if (to.wink || to.eyes) calm.push([start-14,(faces[i+1]?.start ?? Infinity)+14]);
    });
    for (const { frame, motion } of cues) if (motion.blink) calm.push([frame-14,frame+motion.frames+14]);
    // A glance or a change of mouth mid-gesture must not restart the arm.
    if (performance) {
      for (const {frame} of focus) if (frame) calm.push([frame-4,frame+performance.turn+5]);
      for (const {start} of faces) if (start) calm.push([start-3,start+8]);
      for (const {frame,motion} of cues) if (motion.quiet) calm.push([frame,frame+motion.frames]);
    }
    const arms = snaps.filter(({ state }, i) => !i || state.pose !== snaps[i-1].state.pose || state.hold !== snaps[i-1].state.hold);
    return { id, order, performance, turns, focus, postures, snaps, arms, faces, flickers, walks, calm, cues, ...place(id), standing:!seated, speech:lines.filter(line => line.character === id) };
  });
}

// Turn the palm up gradually as the forearm lifts. A loosely curled drawing
// bridges the change of silhouette while the wrist is still turning.
const handBend = hand => hand === 'present' ? -39 : hand === 'clasp' ? -5 : hand === 'snap' ? -14 : 0;
function handAt(from, to, t) {
  const opening = from === 'loose' ? t : to === 'loose' ? 1-t : 0;
  if (opening > .25 && opening < .75 && ['open','present','clasp'].includes(from === 'loose' ? to : from)) return 'opening';
  return t < .5 ? from : to;
}

// Interpolate the angle and length of a forearm around its moving elbow.
// A straight line between two wrist marks can pass straight through the joint.
function wristAt(from, to, t, seated) {
  if (t === 0) return from.wrist;
  if (t === 1) return to.wrist;
  // A clap needs an edge-to-edge meeting. For a plea the hands rise as
  // they draw together, overlapping the fingers only at the end.
  if (from.hand === 'press' || to.hand === 'press') return mixPoint(from.wrist,to.wrist,t);
  if (from.hand === 'clasp' || to.hand === 'clasp') {
    const [x,y] = mixPoint(from.wrist,to.wrist,t);
    return [x, y-4*t*(1-t)*Math.abs(to.wrist[1]-from.wrist[1])*.15];
  }
  // A seated character opens their forearms towards the camera. Shorten
  // the projected reach midway so the hands lower directly to the desk
  // instead of swinging back up past the shoulders on the way down.
  const lap = arm => arm.hand === 'loose' && arm.wrist[1] >= 120;
  if (seated && ((lap(from) && to.hand === 'present') || (lap(to) && from.hand === 'present'))) {
    const [x,y] = mixPoint(from.wrist,to.wrist,t), bow = 4*t*(1-t);
    return [x-10*Math.sign(from.elbow[0])*bow, y-12*bow];
  }
  const vector = arm => [arm.wrist[0]-arm.elbow[0],arm.wrist[1]-arm.elbow[1]];
  const [x,y] = vector(from), [u,v] = vector(to);
  const angle = Math.atan2(y,x)+t*Math.atan2(x*v-y*u,x*u+y*v);
  const radius = mix(Math.hypot(x,y),Math.hypot(u,v),t);
  const elbow = mixPoint(from.elbow,to.elbow,t);
  return [elbow[0]+radius*Math.cos(angle),elbow[1]+radius*Math.sin(angle)];
}

function actorAt(kits, actor, at, cut, clock, actors) {
  const style = actor.performance;
  const index = actor.snaps.findLastIndex(snap => snap.frame <= at), now = actor.snaps[index], before = actor.snaps[index-1] ?? now;
  const posture = style && !actor.walks.length && (actor.postures.length > 1 || actor.postures[0].sit !== Number(Boolean(actor.sitting))) ? blendTrack(actor.postures,at,key=>key.sit,18) : null;
  const upright = actor.standing && !actor.sitting;   // someone sitting on a sofa uses the seated arm poses, hands in the lap
  const t = index ? settle((at-now.frame)/MOVE) : 1, s = now.state, p = before.state, pose = poseOf(s.pose, upright), from = poseOf(p.pose, upright);
  const seconds = clock/FPS, flip = actor.flip ? -1 : 1;
  const speechLine = actor.speech.find(item => cut.from+at >= item.startFrame && cut.from+at < item.endFrame);
  const cueOf = frame => { if (!speechLine) return 'X'; const sec = (cut.from+frame-speechLine.startFrame)/FPS; return speechLine.cues.find(([start, end]) => sec >= start && sec < end)?.[2] ?? 'X'; };
  const lips=speechLine?.lips, lipFrame=speechLine ? cut.from+at-speechLine.startFrame : -1;
  const cue = lips?.[lipFrame] ?? cueOf(at);
  // Keep the earlier head bob and breath timing independent of lip corrections.
  const voice = [-2, -1, 0, 1, 2].reduce((sum, d) => sum+openness[cueOf(at+d)], 0)/5;
  // The shoulders can settle past a pose, but the face should stop at its target.
  let facing = mix(p.facing, s.facing, smooth((at-now.frame)/MOVE)), bob = .7*voice, gaze = [0, s.down ? 5 : s.up ? -6 : 0];
  // A named look still points to the partner after crossing to their other side.
  const route = actor.walks.findLast(w => w.frame <= at);
  if (route?.scale && s.target !== undefined && at >= route.frame+route.frames/2)
    facing = Math.sign(s.target-actor.x-route.to)*.6;
  const position = walkAt(actor, at, facing), { stride } = position;
  facing = position.facing;
  const aim = style && attention(actor,at,position,actors);
  if (aim) { facing = aim.torso; gaze = aim.gaze; }
  const m = actor.cues.length ? motionAt(actor.cues, at, flip) : still;
  const life = style ? 0 : 1-m.quiet;
  // Small unprompted life. A speaker shifts on each new phrase and now and then lifts a hand; listeners nod.
  const mine = actor.phrases.filter(mark => mark.who === actor.id && mark.frame <= at), heard = actor.phrases.findLast(mark => mark.who !== actor.id && mark.frame <= at);
  const sway = [0, 1.3, -.8, 1, -1.2], since = mine.length ? at-mine.at(-1).frame : 99;
  const accent = mine.length ? mix(sway[(mine.length-1)%5], sway[mine.length%5], smooth(since/6)) : 0;
  const beat = !stride && mine.length >= 2 && mine.length%2 === 0 && s.pose === 'rest' && since < 16 ? life*Math.sin(Math.PI*since/16) : 0;
  if (heard && at-heard.frame < 10 && (heard.frame+actor.order)%3 !== 0) bob += 1.2*Math.sin(Math.PI*(at-heard.frame)/10);
  bob *= life;
  for (const flicker of actor.flickers) {
    const d = (at-flicker.frame)/FPS;
    if (d < 0) continue;
    if (flicker.kind === 'shake-head' && d < .72) facing += .16*Math.sin(4*Math.PI*d/.72)*Math.sin(Math.PI*d/.72);
    if (flicker.kind === 'nod' && d < .62) bob += 5*Math.sin(Math.PI*d/.62);
    if (flicker.kind === 'eyeroll' && d < .78) gaze = [gaze[0], gaze[1]-8*Math.sin(Math.PI*d/.78)];
  }
  gaze = [gaze[0]+m.eyesX, gaze[1]+m.eyesY];
  const expression = actor.faces.findLast(entry => entry.start <= at), face = faceAt(expression,at);
  // Keep blinks together, including the slower reopening. Avoid half a blink
  // on either side of an edit, and avoid blinking over a drawn closed eye.
  const cycle = (clock+actor.id.charCodeAt(actor.id.length-1)*31)%211;
  const blink = cycle < 93 ? cycle : cycle-93;
  const blinkStart = at-blink;
  const steady = face.eyes || blinkStart < 4 || blinkStart+9 >= cut.to-cut.from ||
    actor.calm.some(([from,to]) => blinkStart+4 >= from && blinkStart <= to);
  const resting = aim ? (aim.down ? mix(face.lid ?? 0,.4,aim.down) : undefined) : s.down ? .4 : undefined;
  const restLid = resting ?? face.lid ?? 0;
  let lid = s.closed ? 1 : blink < 5 && !steady ? mix(restLid,1,[.45,1,.85,.42,.12][blink]) : resting;
  if (!s.closed && !face.wink && (m.blink || m.squint)) {
    const narrowed = Math.min(.88, (lid ?? face.lid ?? 0)+m.squint);
    lid = Math.max(lid ?? 0, narrowed, m.blink);
  }
  const tap = pose.typing ? 2.2*Math.sin(clock*1.7) : 0, lift = ['rest', 'type', 'pockets', 'cross', 'beg', 'clap', 'clap2'].includes(s.pose) ? 0 : life*2.5*voice;
  // Someone holding a thing who needs that hand, for a gesture or for a pose that brings its own prop, carries the
  // thing in the other hand meanwhile. If the pose uses both hands, the thing is not drawn until the hands are free.
  const CARRY_FAR = { elbow:[80, 98], wrist:[94, 46], hand:'loose' };
  const shifted = (made, name, hold) => { const busy = hold && (made.hand !== 'loose' || (made.prop && made.prop !== hold)) && !['carry', 'micup', 'show'].includes(name), own = Boolean(bodies[name]?.far);
    return busy ? { ...made, far:own ? made.far : CARRY_FAR, farProp:own ? undefined : hold, nearProp:made.prop } : { ...made, farProp:undefined, nearProp:made.prop ?? hold ?? undefined }; };
  // Short sequences (e.g. clapping) must reach contact by the next cue.
  const armIndex = actor.arms.findLastIndex(snap => snap.frame <= at), arm = actor.arms[armIndex];
  const prior = (actor.arms[armIndex-1] ?? arm).state;
  const snap = prior.pose === 'snapready' && s.pose === 'snapped';
  const duration = Math.min(snap ? 2 : style?.gesture ?? MOVE, (actor.arms[armIndex+1]?.frame ?? Infinity)-arm.frame);
  const armTime = armIndex ? smooth((at-arm.frame)/duration) : 1;
  const directed = (pose,state) => {
    if (style && !state.hold && ['offer','explain','aside','consider'].includes(state.pose)) {
      const reach = style.reach;
      pose = { ...pose, wrist:mixPoint([-48,92],pose.wrist,reach), elbow:mixPoint([-58,82],pose.elbow,reach) };
    }
    if (posture !== null && state.pose === 'rest') {
      const up=poseOf('rest',true), down=poseOf('rest',false);
      const rest=(a,b)=>({ hand:'loose', elbow:mixPoint(a.elbow,b.elbow,posture), wrist:mixPoint(a.wrist,b.wrist,posture) });
      pose={ ...rest(up,down), far:rest(up.far,down.far) };
    }
    return shifted(pose,state.pose,state.hold);
  };
  const poseH = directed(pose,s), fromH = directed(poseOf(prior.pose, upright),prior);
  // The hands need not be mirror images. Let one lead into and out of
  // a shrug or a clasp, but land both on time for the next authored cue.
  const stagger = name => name === 'beg' || name === 'shrug';
  const lead = stagger(s.pose) ? 1 : stagger(prior.pose) ? -1 : 0;
  const farTime = armTime + lead*.44*armTime*(1-armTime);
  const wrist = wristAt(fromH,poseH,armTime,!upright), farWrist = wristAt(fromH.far,poseH.far,farTime,!upright);
  const half = armTime >= .5;
  const bend = (a,b,t) => mix(handBend(a.hand),handBend(b.hand),t);
  const rise = mix(p.rise, s.rise, t), step = mix(p.step, s.step, t), k = position.k*(1+.06*step);
  // Only loose arms counter the legs. A raised hand, a prop or a directed gesture wins.
  const free = name => name === 'rest' || name === 'hang';
  const loose = mix(Number(free(prior.pose)),Number(free(s.pose)),armTime);
  const swing = (stride?.swingX ?? 0)*loose, tuck = 16*(stride?.amount ?? 0)*loose;
  const reach = (amount, side) => {
    const travel = amount+side*tuck;
    return [travel, -travel*travel/220];
  };
  const kit = kits[cut.looks?.[actor.id]] ?? kits[actor.id];
  const occupied = (half ? poseH.nearProp : fromH.nearProp) || kit.spec?.holds?.standing;
  const [nearX,nearY] = occupied ? [0,0] : reach(swing,1), [farX,farY] = reach(-swing,-1);
  // A directed accent on clasped hands moves them together, even while
  // entering or leaving the pose. The thumb should not slide off its partner.
  const clasp = mix(Number(prior.pose === 'beg'),Number(s.pose === 'beg'),armTime);
  const otherX = farX+m.wristX*clasp, otherY = farY+m.wristY*clasp;
  const offset = (point, x, y) => [point[0]+x, point[1]+y];
  const side = Math.max(-1,Math.min(1,flip*facing/.6));
  const changing = actor.postures.findLast(key=>key.frame <= at);
  const crouch = posture === null || !changing.frame ? 0 :
    Math.sin(Math.PI*clamp((at-changing.frame+4)/22,0,1));
  const seatedOffset = posture === null ? 0 : 32*(posture-Number(Boolean(actor.sitting)));
  const feeling = f => ['J','S'].includes(f.mouth) ? 1 : ['N','W','U'].includes(f.mouth) ? -1 : 0;
  const mood = expression.from ? mix(feeling(expression.from),feeling(expression.to),smooth((at-expression.start)/7)) : feeling(expression.to);
  const speech = lips ? speakingLips(lips,lipFrame,mood) : style && articulation(cueOf,at);
  if (speech && !style) speech.onlyLips = true;
  if (speech && style) {
    const smile = f => f && ['J','S'].includes(f.mouth) ? 1 : 0;
    speech.cheek = expression.from ? mix(smile(expression.from),smile(expression.to),smooth((at-expression.start)/7)) : smile(expression.to);
  }
  if (speech && cue === 'X' && !s.rest && expression.from && at-expression.start < 6) {
    // Draw the changing corners of a closed mouth instead of cutting to a smile.
    const shapes = { A:[-10,0,0,2,10,0], X:[-11,0,0,5,11,-1], S:[-11,2,3,7,13,-4],
      N:[-10,3,0,-4,10,3], J:[-13,-3,0,10,13,-3] };
    const a=shapes[expression.from.mouth], b=shapes[expression.to.mouth];
    if (a && b) {
      const [x,y,c,d,u,v] = a.map((n,i)=>mix(n,b[i],smooth((at-expression.start)/6)));
      speech.curve = line(C.mouthLine,3,`M${x} ${y}Q${c} ${d} ${u} ${v}`);
    }
  }
  // Inhale into a measured phrase, then release. A deliberate hold wins.
  const inhaling = style ? actor.phrases.reduce((v, phrase) => {
    const age = at-phrase.frame;
    return phrase.who === actor.id && age > -7 && age < 21 ?
      Math.max(v,smooth((age+7)/7)*(1-smooth(age/21))) : v;
  },0)*(1-m.quiet) : 0;
  // Approach and leave a hand pose on an arc. Aim from the shoulder
  // toward the wrist, retaining projected foreshortening at both key poses.
  const armElbow = (a,b,hand,time) => {
    const point = mixPoint(a.elbow,b.elbow,time);
    if (!style || !upright || ![prior.pose,s.pose].some(p=>['explain','offer','aside','consider'].includes(p))) return point;
    const inside = prior.pose === 'consider' || s.pose === 'consider';
    const solved = joint(NEAR,hand,60,48,inside ? 1 : -1);
    return mixPoint(point,solved,.46*Math.sin(Math.PI*time));
  };
  const capPose = state => state.pose === 'capon' || state.pose === 'capshow';
  let transfer;
  if (style && (capPose(prior) || capPose(s)) && (s.hold === 'cap' || kit.spec?.hat === 'cap')) {
    const carrying = s.hold === 'cap' && kit.spec?.hat !== 'cap';
    const phase = prop => mix(Number(prop(prior)),Number(prop(s)),armTime);
    transfer = { carrying, fit:carrying ? phase(p=>p.pose === 'capon') : 1,
      show:phase(capPose), grip:carrying ? 1 : phase(p=>p.pose === 'capon') };
  }
  const art = kit.figure({
    transfer, hips:aim?.hips, speech, posture, trail:aim?.trail ?? 0,
    standing:actor.standing, sitting:actor.sitting, stride:stride && { ...stride, loose:loose === 1 },
    elbow:offset(armElbow(fromH,poseH,wrist,armTime), m.wristX*.55+nearX*.5, (m.wristY+m.bothY+nearY)*.38),
    wrist:[wrist[0]-8*beat+m.wristX+nearX, wrist[1]-lift+tap-18*beat+m.wristY+m.bothY+nearY],
    hand:beat > .3 && !s.hold ? 'open' : snap ? 'snap' : handAt(fromH.hand,poseH.hand,armTime),
    bend:bend(fromH,poseH,armTime),
    prop:half ? poseH.nearProp : fromH.nearProp, farProp:half ? poseH.farProp : fromH.farProp,
    far:{ elbow:offset(mixPoint(fromH.far.elbow, poseH.far.elbow, farTime), otherX*.5, (m.bothY+otherY)*.38),
      wrist:[farWrist[0]+otherX, farWrist[1]-tap+m.bothY+otherY], hand:handAt(fromH.far.hand,poseH.far.hand,farTime),
      bend:bend(fromH.far,poseH.far,farTime) },
    over:Boolean(half ? poseH.front : fromH.front),
    shift:m.shift+side*m.approach+(aim?.shift ?? 0)+side*crouch*23,
    depth:(m.approach+10*crouch)*(1-Math.abs(side)), yaw:m.yaw+(aim?.yaw ?? 0), face, squint:m.squint,
    turn:flip*facing, mirrored:flip<0, look:expression.look, lid, gaze, brow:m.brow, mouth:cue === 'X' ? s.rest ?? face.mouth : cue,
    tilt:mix(from.tilt ?? 0, pose.tilt ?? 0, t)+life*accent+(aim ? aim.tilt+3*crouch : (s.down ? 4 : s.up ? -4 : 0)+.3*Math.sin(seconds*1.9+actor.order))+m.tilt,
    lean:mix(p.inward, s.inward, t)*Math.sign(facing || 1)*flip+(style ? 0 : .45*Math.sin(seconds*1.2+1+actor.order*2)),
    bob:bob+m.bob-(stride?.balance ?? 0), breath:(style ? 1.9*inhaling+(.38*(1-m.quiet))*Math.sin(seconds*1.75+actor.order) : 1.1*Math.sin(seconds*1.75+actor.order))+m.breath,
  });
  const drawn = `<g transform="translate(${position.x} ${position.y+rise+6*step+seatedOffset*k}) scale(${flip*k} ${k})">${art}</g>`;
  // A mark can carry a box the figure is cropped to, as [left, top, width, height]: a webcam tile on a video call.
  if (!actor.clip) return drawn;
  const box = `crop${serial++}`, [bx, by, bw, bh] = actor.clip;
  return `<clipPath id="${box}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10"/></clipPath><g clip-path="url(#${box})">${drawn}</g>`;
}

// Build a scene once, then ask it for any frame. The same code runs in Node and in the Studio page.
export function createScene({ timeline, acting = {}, kits, asset = name => name }) {
  const partners = { ch001:'ch002', ch002:'ch001', ch003:'ch002' };
  // The rooms take the project's colours, which travel in the plan beside the cast.
  paint(timeline.cutout?.sets);
  const setups = timeline.cuts.map(cut => {
    const lines = [...timeline.lines, ...(timeline.soundLines ?? [])].filter(line => line.startFrame >= cut.from && line.startFrame < cut.to);
    if (cut.insert) return { cut, insert:(inserts[cut.insert] ?? inserts['INSERT-EMAIL'])(kits.ch003?.spec.skin, kits.ch003?.spec.skinShade) };
    const meeting = cut.set === 'meeting', cabin = cut.set === 'cabin', seated = meeting || cabin;
    const ids = Object.keys(cut.cast).filter(id => kits[id]), seats = cut.staging === 'WIDE' ? WIDE_SEATS : SEATS;
    const tuned = meeting && cameras[cut.staging] && ids.every(id => seats[id] && Math.abs(cut.cast[id].x-SEATS[id]) < 2);
    const place = id => { const mark = cut.cast[id];
      if (cabin) return { x:1452, y:CABIN_CHIN, k:FIG, flip:MIRRORED.has(id) };
      if (tuned) return { x:seats[id], y:CHIN, k:FIG, flip:MIRRORED.has(id) };
      if (meeting) return { x:mark.x, y:CHIN, k:FIG*mark.scale, flip:MIRRORED.has(id) !== Boolean(mark.mirror) };
      return { x:mark.x, y:mark.y+2*mark.scale, k:mark.scale, flip:Boolean(mark.mirror), sitting:Boolean(mark.sit), clip:mark.clip }; };
    const actors = direct(cut, lines, acting[cut.id], ids, place, seated, id => Boolean(kits[id]));
    // Where each new phrase starts: the line's start and the end of every pause inside it.
    const phrases = lines.flatMap(line => [0, ...line.cues.filter(([start, end, shape]) => shape === 'X' && end-start > .14 && start > .05).map(([, end]) => end)]
      .map(seconds => ({ who:line.character, frame:line.startFrame-cut.from+Math.round(seconds*FPS) }))).sort((a, b) => a.frame-b.frame);
    for (const actor of actors) actor.phrases = phrases;
    // Outside the meeting room the plan's own framing is used. Singles are eased out a little, because these
    // heads sit lower on the body than the earlier rig's did.
    // The easing widens the frame, so it is then slid back inside the drawing (2026-12-11): a frame near the right
    // edge (Gary at x 760 on the keynote stage) had run past it and showed a pale strip of empty ground.
    const [cx, cy, cw] = cut.camera, inside = ([x, y, w]) => [Math.min(Math.max(x, 0), Math.max(W-w, 0)), Math.min(Math.max(y, 0), Math.max(H-w*H/W, 0)), w];
    const eased = cw < 800 ? inside([cx-cw*.07, cy+32, cw*1.14]) : cut.camera;
    const camera = cabin ? [ids[0] === 'ch002' ? 1202 : 1302, 162, 400] : tuned ? cameras[cut.staging] : meeting ? [cx, cy+70, cw] : eased;
    // A built-in room is drawn in the cutout style. Any other set uses the drawing registered for it.
    const room = meeting ? builtIn.meeting(actors.map(({ id, x }) => ({ id, x }))) : cabin ? builtIn.cabin() : builtIn[cut.set] ? builtIn[cut.set](cut.staging) :
      { back:cut.backdrop ? placeSet(asset(cut.backdrop), W, H) : '', front:cut.frontdrop ? placeSet(asset(cut.frontdrop), W, H) : '' };
    // An over-the-shoulder single shows the back of whoever is being spoken to, on the side the speaker faces.
    let overlay = '';
    if ((cut.angle === 'dirty-left' || cut.angle === 'dirty-right') && actors.length) {
      const lead = actors.find(actor => lines.some(line => line.character === actor.id)) ?? actors[0];
      const wanted = [cut.beats.find(beat => beat.id === lead.id && beat.action === 'look' && kits[beat.arg])?.arg, partners[lead.id], 'x5', 'x2', 'x0'];
      const partner = wanted.find(id => id && kits[id] && !ids.includes(id)), facing = lead.snaps[0].state.facing;
      const right = facing ? facing > 0 : cut.angle === 'dirty-right';
      if (partner) overlay = `<g transform="translate(${right ? W-80 : 80} 514) scale(1.85)">${kits[partner].behind()}</g>`;
    }
    // Added 2026-12-10 for the sketch tool's cross-angle singles: `shoulder: { who, side, scale }` on a cut draws that
    // person from behind at the left or right edge of the frame, whoever else is in the room.
    if (cut.shoulder && kits[cut.shoulder.who]) { const right = cut.shoulder.side !== 'left', k = cut.shoulder.scale ?? 1.85;
      const inset = cut.shoulder.inset ?? 70;   // how far in from the frame edge, for a picture that will be cropped to 4:3
      overlay = `<g transform="translate(${right ? W-inset : inset} 520) scale(${right ? k : -k} ${k})">${kits[cut.shoulder.who].behind()}</g>`; }
    // Things placed in the room for this cut (2026-11-26): some behind the cast, some in front.
    const placed = dress(cut.things);
    // A cut with people in it can still use a demo's `show` and `note` steps (2026-12-11, director's note on take003:
    // "the only thing that should change is the image on what he's presenting"): `show` dissolves the set behind the
    // cast to another drawing, `note` puts a badge in the corner. Any other demo step makes it a screen-only demo.
    const staged = Boolean(cut.demo?.length && actors.length && cut.demo.every(step => ['show', 'note'].includes(step.verb)));
    // Keep idle movement with its shot. An earlier trim must not re-time every later blink or breath.
    // Vary the phase across shots while speech and captions stay on the scene clock.
    const phase = ((Number(cut.id?.match(/\d+$/)?.[0]) || 1)-1)*37 % 211;
    return { cut, phase, staged, actors:[...actors].sort((a, b) => a.y-b.y || a.order-b.order), camera, back:room.back+placed.back, placedBack:placed.back, front:room.front+placed.front, overlay };
  });
  return { frames:timeline.frames, cuts:setups.length,
    cutAt(clock) { return setups.find(item => clock >= item.cut.from && clock < item.cut.to)?.cut; },
    frame(clock) {
      const setup = setups.find(item => clock >= item.cut.from && clock < item.cut.to);
      if (!setup) throw new RangeError(`No cut holds frame ${clock}.`);
      const { cut } = setup, at = clock-cut.from, seconds = at/FPS;
      const ground = `<rect width="${W}" height="${H}" fill="#dfd9cb"/>`;
      if (setup.insert) return ground+setup.insert;
      if (cut.demo?.length && !setup.staged) return ground+demoFrame(cut, seconds, setup.camera, asset, W, H);
      let back = setup.back;
      if (setup.staged) {
        const shows = cut.demo.filter(step => step.verb === 'show' && step.backdrop && step.at <= seconds), now = shows.at(-1), before = shows.at(-2);
        if (now) { const dissolve = smooth((seconds-now.at)/DEMO.fade), was = before?.backdrop ?? cut.backdrop;
          back = (dissolve < 1 && was ? placeSet(asset(was), W, H) : '')+placeSet(asset(now.backdrop), W, H, dissolve < 1 ? ` opacity="${dissolve.toFixed(3)}"` : '')+setup.placedBack; }
      }
      const hit = cut.punches.findLastIndex(punch => seconds >= punch.at), punch = cut.punches[hit];
      const zoom = punch ? mix(cut.punches[hit-1]?.scale ?? 1, punch.scale, punch.duration ? smooth((seconds-punch.at)/punch.duration) : 1) :
        cut.move?.type === 'zoom' ? mix(1, cut.move.scale, smooth(at/Math.max(1, cut.to-cut.from-1))) : 1;
      const figures = setup.actors.map(actor => actorAt(kits, actor, at, cut, at+setup.phase,setup.actors)).join('');
      // `ending` fades out to black over the last 13 frames; `credits` (2026-12-11) also fades in from black over the first 13.
      const fade = cut.angle === 'ending' ? smooth((clock-cut.to+14)/13) : cut.angle === 'credits' ? Math.max(smooth((clock-cut.to+14)/13), 1-smooth((clock-cut.from)/13)) : 0;
      // The room, then the light that falls on the room, then the cast and whatever stands in front of them.
      const view = `<g transform="scale(${W/setup.camera[2]}) translate(${-setup.camera[0]} ${-setup.camera[1]})">`, behind = washBehind(cut.light, W, H);
      return ground+`<g transform="translate(${W/2} 170) scale(${zoom}) translate(${-W/2} -170)">${view}`+
        (behind ? `${back}</g>${behind}${view}` : back)+`${figures}${setup.front}</g>${setup.overlay}</g>`+wash(cut.light, cut.weather, at+setup.phase, W, H)+(fade > 0 ? `<rect width="${W}" height="${H}" fill="#151917" opacity="${fade}"/>` : '')+
        (setup.staged ? noteBadges(cut, seconds, W, H) : '');
    } };
}

// A set drawing: a file or data address is drawn as an image; "#id" (2026-12-11) names vector shapes the renderer
// defined once in the frame, drawn with <use> so they stay sharp at any size and any zoom.
function placeSet(href, W, H, extra = '') {
  return href.startsWith('#') ? `<use href="${href}" width="${W}" height="${H}"${extra}/>` : `<image href="${href}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"${extra}/>`;
}

// A screen demo (2026-12-10): one cut that shows screenshots the way a software demo does. The camera glides between
// the places its `zoom` steps name, a `box` step dims everything else and labels what it frames, a `click` step brings
// a pointer over and clicks, a `title` step sets a chip in the corner and a `show` step dissolves to another screenshot.
// Places are written in the screenshot's own frame and are turned into places on screen through the camera of the moment.
const DEMO = { glide:.7, fade:.25, travel:.55, ring:.45, accent:'#ffc53d', ink:'#16130a' };
const escapeText = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// A note: a badge in the bottom right corner, shown for its number of seconds with a short fade at each end (2026-12-11).
function noteBadges(cut, seconds, W, H) {
  let art = '';
  for (const note of cut.demo.filter(step => step.verb === 'note' && step.label && seconds >= step.at && seconds < step.at+step.numbers[0])) {
    const a = Math.min(smooth((seconds-note.at)/DEMO.fade), smooth((note.at+note.numbers[0]-seconds)/DEMO.fade)), width = note.label.length*11+40, x = W-width-26, y = H-64;
    art += `<g opacity="${a.toFixed(3)}"><rect x="${x}" y="${y}" width="${width}" height="40" rx="8" fill="#0c0e12" opacity=".92" stroke="#ffffff22"/>`+
      `<rect x="${x+width-7}" y="${y}" width="7" height="40" rx="3" fill="${DEMO.accent}"/><text x="${x+18}" y="${y+27}" font-family="Helvetica, Arial, sans-serif" font-size="19" font-weight="700" fill="#fff">${escapeText(note.label)}</text></g>`;
  }
  return art;
}
function demoFrame(cut, seconds, base, asset, W, H) {
  const done = cut.demo.filter(step => step.at <= seconds), last = verbs => done.findLast(step => verbs.includes(step.verb));
  // The camera: glide from where the last move ended to where this one points.
  const zooms = done.filter(step => step.verb === 'zoom'), to = zooms.at(-1), from = zooms.at(-2)?.numbers ?? base;
  const glide = to ? smooth((seconds-to.at)/DEMO.glide) : 1, camera = to ? from.map((value, i) => mix(value, to.numbers[i], glide)) : base;
  const k = W/camera[2], sx = x => (x-camera[0])*k, sy = y => (y-camera[1])*k;
  // The screenshot, dissolving from the one before it.
  const shows = done.filter(step => step.verb === 'show' && step.backdrop), now = shows.at(-1), before = shows.at(-2);
  const picture = (name, opacity = 1) => name ? placeSet(asset(name), W, H, opacity < 1 ? ` opacity="${opacity.toFixed(3)}"` : '') : '';
  const dissolve = now ? smooth((seconds-now.at)/DEMO.fade) : 1;
  let art = `<rect width="${W}" height="${H}" fill="#111"/><g transform="scale(${k}) translate(${-camera[0]} ${-camera[1]})">`+
    (dissolve < 1 ? picture(before?.backdrop ?? cut.backdrop) : '')+picture(now?.backdrop ?? cut.backdrop, dissolve)+'</g>';
  // The spotlight: everything outside the box is dimmed. A new screenshot or "clear" takes it away.
  const title = last(['title']), chip = title?.label ? 26+title.label.length*11.4+44 : 0;   // the chip's right edge, so a label keeps clear of it
  const focus = last(['box', 'clear', 'show']);
  if (focus?.verb === 'box') {
    const [x, y, w, h] = focus.numbers, a = smooth((seconds-focus.at)/DEMO.fade), pad = 5*(1-a);
    const left = sx(x)-pad, top = sy(y)-pad, wide = w*k+pad*2, high = h*k+pad*2, r = 7;
    art += `<path fill-rule="evenodd" fill="#05070a" opacity="${(.58*a).toFixed(3)}" d="M0 0H${W}V${H}H0ZM${left+r} ${top}h${wide-r*2}a${r} ${r} 0 0 1 ${r} ${r}v${high-r*2}a${r} ${r} 0 0 1 ${-r} ${r}h${-(wide-r*2)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(high-r*2)}a${r} ${r} 0 0 1 ${r} ${-r}Z"/>`+
      `<rect x="${left}" y="${top}" width="${wide}" height="${high}" rx="${r}" fill="none" stroke="${DEMO.accent}" stroke-width="3" opacity="${a.toFixed(3)}"/>`;
    if (focus.label) { const text = escapeText(focus.label), width = focus.label.length*9.6+26, lx = Math.max(10, Math.min(W-width-10, left));
      // Above the box when there is room and the chip is not there; otherwise below it, or inside its foot when the box runs off the frame.
      const below = top < 52 || (top-40 < 72 && lx < chip+10), ly = !below ? top-40 : top+high+41 < H-70 ? top+high+10 : Math.min(H-110, top+high-41);
      art += `<g opacity="${a.toFixed(3)}" transform="translate(0 ${(below ? -6 : 6)*(1-a)})"><rect x="${lx}" y="${ly}" width="${width}" height="31" rx="6" fill="${DEMO.accent}"/>`+
        `<text x="${lx+13}" y="${ly+21.5}" font-family="Helvetica, Arial, sans-serif" font-size="17" font-weight="700" fill="${DEMO.ink}">${text}</text></g>`; }
  }
  // The title chip in the corner.
  if (title?.label) { const a = smooth((seconds-title.at)/DEMO.fade), width = title.label.length*11.4+44;
    art += `<g opacity="${a.toFixed(3)}" transform="translate(${-14*(1-a)} 0)"><rect x="26" y="24" width="${width}" height="40" rx="8" fill="#0c0e12" opacity=".92" stroke="#ffffff22"/>`+
      `<rect x="26" y="24" width="7" height="40" rx="3" fill="${DEMO.accent}"/><text x="46" y="51" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#fff">${escapeText(title.label)}</text></g>`; }
  art += noteBadges(cut, seconds, W, H);
  // The pointer: it travels to each click so that it lands as the click happens, then a ring spreads from it.
  const clicks = cut.demo.filter(step => step.verb === 'click'), next = clicks.find(step => step.at > seconds), hit = clicks.findLast(step => step.at <= seconds);
  if (clicks.length && seconds >= clicks[0].at-DEMO.travel) {
    const rest = hit?.numbers ?? [clicks[0].numbers[0]+90/k, clicks[0].numbers[1]+130/k];
    const move = next ? smooth((seconds-(next.at-DEMO.travel))/DEMO.travel) : 0, [px, py] = next ? mixPoint(rest, next.numbers, move) : rest;
    const since = hit ? seconds-hit.at : 9, ring = since < DEMO.ring ? since/DEMO.ring : null, press = since < .12 ? .86 : 1;
    if (ring !== null) art += `<circle cx="${sx(hit.numbers[0])}" cy="${sy(hit.numbers[1])}" r="${6+ring*26}" fill="none" stroke="${DEMO.accent}" stroke-width="${3.2*(1-ring)+.6}" opacity="${(1-ring).toFixed(3)}"/>`;
    art += `<g transform="translate(${sx(px)} ${sy(py)}) scale(${1.55*press})"><path d="M0 0V17L4.6 12.9L7.7 19.8L10.3 18.6L7.3 11.9H13Z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></g>`;
  }
  return art;
}

// A stand-in look for anyone without a character file, so a render never fails for a missing drawing.
export function fallbackSpec(id, index = 0) {
  const tops = [['#6d7c8b', '#55636f'], ['#846956', '#684f3f'], ['#748a72', '#5a6e59'], ['#946e7e', '#765663'], ['#796a89', '#5f536d']][index%5];
  return { id, name:id, skin:'#d0976a', skinShade:'#b0784d', hair:'#2b2024', strand:'#463a3d', style:'short', head:[49, 60], top:tops[0], topShade:tops[1], front:'shirt',
    sleeve:.92, waist:54, legs:'#5a5d66', legsShade:'#44474f', shoe:'#3a332f', shoeShade:'#231e1b', resting:'neutral' };
}
// A character's own expressions (Prep, 2026-12-11) are recipes in its look file under "faces". They join the shared
// list by name when the cast is made, so beats, previews and renders can use them; a shared name is never replaced.
export const builtInExpressions = new Set(Object.keys(expressions));
// Keep old names readable, but only offer paired eyes for new Studio direction.
export const studioExpressions = [...builtInExpressions].filter(name => !expressions[name].wink);
export const createCast = (specs, options) => {
  for (const spec of Object.values(specs))
    for (const [name, face] of Object.entries(spec?.faces ?? {}))
      if (!builtInExpressions.has(name) && face && typeof face === 'object') expressions[name] = face;
  return Object.fromEntries(Object.entries(specs).map(([id, spec]) => [id, kit(spec, options)]));
};
