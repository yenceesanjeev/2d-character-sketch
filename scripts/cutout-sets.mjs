// Cutout sets: the rooms, furniture, props and inserts the cutout cast is drawn into.
// Same rules as the characters: flat fills, a darker tone of the same colour for an edge, no black
// outlines. Rooms are quieter than people: lower contrast, less saturation, and nothing busy in the
// band where heads sit. Background rules: .agents/skills/cutout-characters/SKILL.md.
// No Node or browser dependencies. Units are the same 960 x 540 room units the Studio plan uses.

// The colours every room is drawn with. A project can change any of them in its own file
// (library/sets/cutout.json); `paint` below switches the rooms to those colours.
const DEFAULTS = {
  wall:'#ddd6c6', ceiling:'#d2cab8', glass:'#a9c3bf', glassLight:'#b9d0cb', mullion:'#93b0ac', beyond:'#9db9b4', floor:'#b9af9c', skirting:'#a69c88',
  chair:'#80958c', chairShade:'#6b8077', wood:'#dfc59d', woodEdge:'#c6a77b', woodPanel:'#b1916a', woodShade:'#9d7f5b',
  paper:'#f6f2e6', paperLine:'#cfc8b6', red:'#c9574a', metal:'#cdd2d5', metalShade:'#aab1b5', dark:'#414d4f', screen:'#b4c2c5', screenLine:'#9fb0b3',
  cabinWall:'#e4dac6', cabinShade:'#d5c9b1', window:'#f3ead2', windowLight:'#fbf5e4', frame:'#c2a981', leaf:'#7e9a6c', pot:'#a9795a', cabinet:'#9aa99a', cabinetShade:'#82917f',
  officeWall:'#e3ddce', officeFloor:'#c9c3b4', carpet:'#d3cdbf', desk:'#cbc4b3', deskShade:'#b5ae9d', plastic:'#d3d1c4', plasticShade:'#b7b5a7', water:'#93b5b9',
};
const C = { ...DEFAULTS };
export const defaultPalette = Object.freeze({ ...DEFAULTS });
export const palette = () => ({ ...C });
// Use a project's colours for everything drawn from here on. Anything it does not name, or names badly,
// keeps its default, so a damaged file can never stop a render.
export function paint(colours = {}) {
  for (const key of Object.keys(DEFAULTS)) C[key] = /^#[0-9a-f]{6}$/i.test(colours?.[key] ?? '') ? colours[key].toLowerCase() : DEFAULTS[key];
}
const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${more}/>`;
const path = (fill, d, more = '') => `<path fill="${fill}" d="${d}"${more}/>`;
const edged = (_, edge) => ` stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"`;
const strokes = (color, width, d, more = '') => `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" d="${d}"${more}/>`;
// The one glowing colour of the future places and things (2026-11-27): thin strips and small lights only.
const GLOW = '#7fd6de';

// Where the table's near edge sits. Seated hands rest just above it; everything below is hidden.
export const TABLE_EDGE = 362;

// ---- Things that sit on the meeting table, drawn in front of whoever owns them ---------------------
const tableProps = {
  // The CEO's printout with its red-circled row, beside his hands.
  ch003:x => path(C.paper, `M${x+30} 361L${x+40} 345H${x+98}L${x+92} 361Z`, edged(1, C.paperLine))+
    strokes(C.paperLine, 1.3, `M${x+45} 349H${x+90}M${x+43} 353H${x+89}M${x+41} 357H${x+88}`)+
    `<ellipse cx="${x+64}" cy="353" rx="9" ry="3.4" fill="none" stroke="${C.red}" stroke-width="1.6"/>`,
  // The Manager's open laptop, seen from behind its lid, with his notepad and pen beside it.
  ch002:x => rect(x-33, 327, 66, 36, C.metal, 5, edged(1, C.metalShade))+`<circle cx="${x}" cy="344" r="4" fill="${C.metalShade}"/>`+
    path('#f3e9b8', `M${x-86} 361L${x-80} 348H${x-48}L${x-50} 361Z`, edged(1, '#cdbf85'))+strokes('#33506a', 3, `M${x-78} 352L${x-58} 357`),
  // Neel's earbud case.
  ch001:x => rect(x+42, 352, 16, 9, '#f1ede2', 4, edged(1, C.paperLine)),
};

// ---- The glass-walled meeting room ------------------------------------------------------------------
// `seats` is who is in frame and where: [{ id, x }]. Only their chairs and table things are drawn.
export function meeting(seats) {
  const mullions = [-330, -90, 150, 390, 630, 870, 1110, 1350].map(x => rect(x-3, 70, 6, 310, C.mullion)).join('');
  const monitors = [40, 205, 318, 545, 770, 930].map(x => rect(x, 300, 40, 26, C.beyond, 3)+rect(x+17, 326, 6, 10, C.beyond)).join('');
  const back = rect(-700, -400, 2400, 1500, C.wall)+rect(-700, -400, 2400, 470, C.ceiling)+rect(-700, 70, 2400, 310, C.glass)+
    // Life beyond the glass stays faint and below the line of the heads.
    rect(-700, 336, 2400, 44, C.beyond)+monitors+
    path(C.glassLight, 'M-700 122L1700 78V98L-700 148ZM-700 168L1700 140V150L-700 180Z', ' opacity=".6"')+mullions+rect(-700, 70, 2400, 6, C.mullion)+
    rect(-700, 380, 2400, 800, C.floor)+rect(-700, 380, 2400, 5, C.skirting)+
    seats.map(({ x }) => rect(x-62, 208, 124, 250, C.chair, 34, edged(1, C.chairShade))).join('')+
    // The table top is behind the cast, so hands rest on it. Its near edge and front are drawn in front.
    rect(-700, 338, 2400, TABLE_EDGE-338, C.wood);
  const front = rect(-700, TABLE_EDGE, 2400, 24, C.woodEdge)+rect(-700, TABLE_EDGE, 2400, 3, C.wood)+rect(-700, TABLE_EDGE+24, 2400, 700, C.woodPanel)+
    rect(-700, TABLE_EDGE+24, 2400, 4, C.woodShade, 0, ' opacity=".5"')+seats.map(({ id, x }) => tableProps[id]?.(x) ?? '').join('');
  return { back, front };
}

// ---- The cabin where people talk to the camera ---------------------------------------------------
export function cabin() {
  const leaves = strokes(C.leaf, 6, 'M1648 318Q1640 290 1622 282M1648 318Q1650 284 1668 274M1648 318Q1660 298 1680 300');
  const back = rect(900, -300, 1300, 1300, C.cabinWall)+rect(900, 420, 1300, 600, C.cabinShade)+
    rect(1556, 136, 138, 168, C.frame, 4)+rect(1563, 143, 124, 154, C.window)+path(C.windowLight, 'M1563 143H1640L1563 262Z')+rect(1622, 143, 6, 154, C.frame)+rect(1563, 216, 124, 6, C.frame)+
    rect(1316, 172, 66, 52, C.frame, 3)+rect(1322, 178, 54, 40, C.paper)+strokes(C.paperLine, 2, 'M1331 190H1366M1331 198H1360M1331 206H1352')+
    rect(1598, 336, 108, 130, C.cabinet, 4, edged(1, C.cabinetShade))+strokes(C.cabinetShade, 2.5, 'M1640 362H1664M1640 402H1664')+
    path(C.pot, 'M1632 316H1664L1660 338H1636Z')+leaves+
    rect(1390, 248, 124, 230, C.chair, 34, edged(1, C.chairShade));
  return { back, front:'' };
}

// ---- The open office floor, and what stands in front of the cast in each cutaway -------------------
const cutaways = {
  'CUT-SHEET':() => rect(64, 386, 496, 22, C.woodEdge, 3)+rect(64, 386, 496, 4, C.wood)+rect(86, 408, 14, 132, C.woodPanel)+rect(524, 408, 14, 132, C.woodPanel)+
    rect(252, 272, 170, 104, C.dark, 8)+rect(262, 282, 150, 82, '#e1e8dc')+strokes('#a9bda6', 1.6, 'M274 300H400M274 314H400M274 328H400M274 342H400M306 288V356M338 288V356M370 288V356')+
    rect(326, 376, 22, 10, C.dark)+rect(446, 374, 60, 10, C.plastic, 3, edged(1, C.plasticShade)),
  'CUT-PRINTER':() => rect(302, 320, 274, 88, C.plastic, 10, edged(1, C.plasticShade))+rect(336, 333, 168, 30, '#7c8c88', 4)+
    path(C.paper, 'M368 352H476L466 394H348Z', edged(1, C.paperLine))+`<circle cx="545" cy="347" r="7" fill="${C.red}"/>`+rect(320, 408, 238, 132, C.deskShade),
  'CUT-COOLER':() => path(C.water, 'M455 197Q434 197 432 217V282H517V217Q515 197 494 197Z', edged(1, '#7a9ea2'))+rect(425, 272, 101, 140, C.plastic, 8, edged(1, C.plasticShade))+
    rect(448, 288, 54, 38, '#7c8c88', 4)+rect(440, 412, 72, 128, C.plasticShade)+rect(190, 370, 87, 27, '#b9a273', 11)+rect(281, 367, 92, 30, '#84a08e', 12),
};
export function floor(staging) {
  const monitors = [196, 322, 468, 612, 756].map((x, n) => rect(x, 232, 46, 30, C.dark, 4)+rect(x+4, 236, 38, 22, C.screen)+
    strokes(C.screenLine, 1.4, `M${x+9} ${243+n%2}H${x+36}M${x+9} 250H${x+30}`)+rect(x+20, 262, 6, 8, C.dark)).join('');
  const back = rect(-200, -200, 1400, 1000, C.officeWall)+rect(-200, 0, 1400, 14, '#f0ebde')+[150, 400, 650].map(x => rect(x, 4, 150, 8, '#fbf8ee', 4)).join('')+
    rect(28, 58, 86, 62, C.paper, 3, edged(1, C.paperLine))+strokes(C.paperLine, 2, 'M40 74H100M40 86H96M40 98H84')+
    rect(-200, 300, 1400, 600, C.officeFloor)+path(C.carpet, 'M300 300H660L900 540H60Z')+
    rect(150, 268, 760, 12, C.desk, 3)+rect(160, 280, 740, 38, C.deskShade)+monitors+
    path(C.pot, 'M884 270H912L908 300H888Z')+strokes(C.leaf, 5, 'M898 270Q892 240 878 232M898 270Q900 236 914 226M898 270Q908 250 922 252');
  return { back, front:cutaways[staging]?.() ?? '' };
}

// ---- Inserts that fill the frame ---------------------------------------------------------------------
const type = (x, y, size, fill, text, weight = 400) => `<text x="${x}" y="${y}" font-family="system-ui, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${text}</text>`;
export const inserts = {};   // The source project keeps its own full-frame inserts; none ship with the skill.

// ---- More places ------------------------------------------------------------------------------------
// Rooms for standing scenes, in the same 960 x 540 units and the same rules as the three above: flat fills, quieter
// than the people, and nothing busy in the band where heads sit (y 110 to 260). The first nine were drawn for the
// sketch skill on 2026-11-12 and moved here on 2026-11-26 so Studio can use them too.
const places = {
  plain: () => ({ back: rect(-600, -400, 2200, 1500, '#e6dfd0') + rect(-600, 404, 2200, 700, '#cfc6b3') + rect(-600, 404, 2200, 5, '#bdb39f'), front: '' }),
  home: () => ({
    back: rect(-600, -400, 2200, 1500, '#e8dcc8') + rect(-600, 404, 2200, 700, '#c2a985') + rect(-600, 396, 2200, 9, '#d9ccb5') +
      // A window and two small pictures, all above the heads.
      rect(388, 18, 184, 78, '#c9b596', 4) + rect(395, 25, 170, 64, '#dfeae6') + `<path fill="#eef5f1" d="M395 25H470L420 89H395Z"/>` + rect(477, 25, 6, 64, '#c9b596') +
      rect(140, 30, 70, 54, '#c9b596', 3) + rect(147, 37, 56, 40, '#d9c9a8') + rect(752, 30, 70, 54, '#c9b596', 3) + rect(759, 37, 56, 40, '#c7d3c2') +
      // A sofa and a side table, below chin height. The seat is at sitting height: its top is where a sitter's lap is.
      rect(262, 290, 436, 150, '#a5b3a6', 26, ' stroke="#8b9a8c" stroke-width="1.8"') + rect(226, 336, 52, 108, '#aebbae', 20, ' stroke="#8b9a8c" stroke-width="1.8"') + rect(682, 336, 52, 108, '#aebbae', 20, ' stroke="#8b9a8c" stroke-width="1.8"') +
      rect(268, 368, 424, 76, '#b3c0b3', 16, ' stroke="#8b9a8c" stroke-width="1.8"') +
      rect(-20, 330, 96, 10, '#b89a72', 3) + rect(-10, 340, 10, 76, '#a3855f') + rect(56, 340, 10, 76, '#a3855f') +
      `<path fill="#e9d9a8" d="M10 296H46L54 330H2Z"/>` + rect(880, 300, 60, 116, '#b89a72', 4, ' stroke="#a3855f" stroke-width="1.8"') +
      `<path fill="#a9795a" d="M894 276H926L922 300H898Z"/><path fill="none" stroke="#7e9a6c" stroke-width="6" stroke-linecap="round" d="M910 276Q902 248 886 240M910 276Q912 242 928 232M910 276Q922 256 940 258"/>` +
      `<ellipse cx="480" cy="470" rx="330" ry="46" fill="#d3bf9f"/>`,
    front: '',
  }),
  park: () => ({
    back: rect(-600, -400, 2200, 1500, '#d6e6ea') + `<ellipse cx="170" cy="62" rx="70" ry="16" fill="#eaf2f3"/><ellipse cx="230" cy="52" rx="46" ry="14" fill="#eaf2f3"/><ellipse cx="720" cy="40" rx="80" ry="15" fill="#eaf2f3"/>` +
      `<path fill="#b9cfb4" d="M-600 330Q-200 270 200 318T960 300T1600 326V420H-600Z"/>` + rect(-600, 380, 2200, 800, '#bdd0a3') + rect(-600, 380, 2200, 6, '#adc294') +
      `<path fill="#dccfb2" d="M-600 452H1600V500H-600Z"/>` +
      // A tree at each edge, clear of where people stand, and a bench between them, below chin height.
      rect(-28, 150, 26, 240, '#9a8266') + `<ellipse cx="-16" cy="96" rx="92" ry="84" fill="#9bb588"/>` + rect(968, 170, 24, 220, '#9a8266') + `<ellipse cx="982" cy="120" rx="80" ry="74" fill="#a6bd92"/>` +
      rect(352, 372, 12, 74, '#8e7758') + rect(596, 372, 12, 74, '#8e7758') + rect(340, 306, 280, 13, '#b89a72', 3) + rect(340, 328, 280, 13, '#b89a72', 3) + rect(332, 366, 296, 15, '#c2a47b', 4),
    front: '',
  }),
  // Work places, added 2026-11-12. Each keeps the band where heads sit (y 110 to 260) plain, puts its detail above the
  // heads, below the chins or at the edges, and has its floor line near y 400.
  conference: () => ({   // a talk on a stage: a screen above, banners at the sides, the audience's heads along the bottom
    back: rect(-600, -400, 2200, 1500, '#dcd8e6') + rect(300, 14, 360, 86, '#c3bdd6', 6) + rect(308, 22, 344, 70, '#eceaf4', 3) +
      `<path stroke="#b7b0cf" stroke-width="5" stroke-linecap="round" d="M336 44H520M336 60H470M336 76H560"/>` +
      rect(16, 120, 70, 284, '#b9b0d0', 4) + rect(24, 132, 54, 40, '#cfc8e2', 3) + rect(874, 120, 70, 284, '#b9b0d0', 4) + rect(882, 132, 54, 40, '#cfc8e2', 3) +
      rect(-600, 396, 2200, 800, '#b7a88f') + rect(-600, 396, 2200, 8, '#cdbfa6') + rect(-600, 470, 2200, 12, '#a39378'),
    front: [60, 190, 330, 470, 610, 750, 890].map((x, i) => `<ellipse cx="${x}" cy="${548 - (i % 2) * 6}" rx="46" ry="42" fill="#8f8a9c"/>`).join(''),
  }),
  terrace: () => ({   // an office roof terrace: sky, a pale skyline below chin height, a glass rail, decking and planters
    back: rect(-600, -400, 2200, 1500, '#d3e5ee') + `<ellipse cx="760" cy="56" rx="90" ry="17" fill="#e8f1f4"/><ellipse cx="200" cy="74" rx="70" ry="14" fill="#e8f1f4"/><circle cx="880" cy="60" r="26" fill="#f4ecc8"/>` +
      [[-20, 300, 90], [90, 282, 70], [180, 310, 110], [320, 290, 60], [400, 305, 120], [550, 284, 80], [650, 300, 100], [770, 288, 70], [860, 306, 120]].map(([x, y, w]) => rect(x, y, w, 110, '#c2d3db')).join('') +
      rect(-600, 396, 2200, 800, '#cdbfa6') + [420, 446, 474, 504].map((y) => rect(-600, y, 2200, 2, '#b9aa90')).join('') +
      rect(-600, 332, 2200, 6, '#9fb0b6') + [60, 250, 440, 630, 820].map((x) => rect(x, 332, 6, 66, '#9fb0b6')).join('') + rect(-600, 338, 2200, 58, '#e3eef1', 0, ' fill-opacity=".45"') +
      rect(-10, 356, 84, 48, '#a98f6f', 4) + `<ellipse cx="32" cy="344" rx="46" ry="26" fill="#8fb07c"/>` + rect(886, 356, 84, 48, '#a98f6f', 4) + `<ellipse cx="928" cy="344" rx="46" ry="26" fill="#9bb888"/>`,
    front: '',
  }),
  kitchen: () => ({   // an office kitchen: cupboards above, a counter with a coffee machine below, a fridge at the edge
    back: rect(-600, -400, 2200, 1500, '#e8e3d6') + [40, 250, 460, 670].map((x) => rect(x, 14, 200, 84, '#cfc7b4', 5, ' stroke="#b9b09b" stroke-width="1.8"') + rect(x + 92, 50, 16, 5, '#a59c86', 2)).join('') +
      rect(-600, 396, 2200, 800, '#cfc8ba') + [0, 160, 320, 480, 640, 800].map((x) => rect(x, 396, 2, 300, '#bdb5a6')).join('') +
      rect(0, 322, 780, 12, '#ddd6c8', 3) + rect(10, 334, 760, 70, '#b7ae9b') + [200, 390, 580].map((x) => rect(x, 340, 3, 58, '#a59c86')).join('') +
      rect(90, 276, 62, 46, '#55585f', 5) + rect(100, 284, 42, 16, '#8c9197', 2) + rect(112, 306, 18, 16, '#ece7db', 3) + rect(600, 292, 34, 30, '#c9cdd0', 5) + rect(612, 286, 10, 8, '#8c9197', 2) +
      rect(824, 140, 116, 264, '#d5d9db', 8, ' stroke="#b3b9bc" stroke-width="1.8"') + rect(824, 232, 116, 3, '#b3b9bc') + rect(834, 170, 6, 40, '#9aa1a5', 3) + rect(834, 250, 6, 60, '#9aa1a5', 3),
    front: '',
  }),
  reception: () => ({   // a lobby: a sign above, the front desk at one side, a plant at the other
    back: rect(-600, -400, 2200, 1500, '#e4dfd3') + rect(-600, 96, 2200, 4, '#d4cebf') + `<circle cx="430" cy="52" r="20" fill="#7fa3a0"/>` + rect(462, 38, 90, 10, '#9fb8b5', 4) + rect(462, 56, 62, 8, '#bccbc8', 4) +
      rect(-600, 396, 2200, 800, '#c9c0af') + rect(-600, 396, 2200, 6, '#d8d0c0') + `<ellipse cx="480" cy="472" rx="360" ry="40" fill="#bfb5a2"/>` +
      rect(-30, 312, 250, 14, '#c9b596', 4) + rect(-20, 326, 230, 84, '#a98f6f', 3) + rect(-20, 326, 230, 6, '#977f61') + rect(40, 280, 44, 32, '#55585f', 4) + rect(56, 312, 12, 4, '#3d4046') +
      rect(880, 330, 56, 74, '#b89a72', 5) + `<path fill="none" stroke="#7e9a6c" stroke-width="7" stroke-linecap="round" d="M908 330Q896 290 874 280M908 330Q910 286 932 270M908 330Q924 300 948 302"/>`,
    front: '',
  }),
  cafe: () => ({   // a coffee shop: menu boards above, a counter with a pastry case, hanging lamps
    back: rect(-600, -400, 2200, 1500, '#ecdfcc') + [120, 400, 680].map((x) => rect(x, 16, 200, 78, '#5d5248', 5) + `<path stroke="#c9bfae" stroke-width="3" stroke-linecap="round" d="M${x + 20} 38H${x + 150}M${x + 20} 54H${x + 110}M${x + 20} 70H${x + 170}"/>`).join('') +
      [60, 360, 640, 900].map((x) => rect(x, -20, 2, 60, '#8e7758') + `<path fill="#d9a441" d="M${x - 16} 54Q${x} 30 ${x + 18} 54Z"/>`).join('') +
      rect(-600, 396, 2200, 800, '#b99670') + [430, 462, 496].map((y) => rect(-600, y, 2200, 2, '#a5835f')).join('') +
      rect(120, 320, 720, 12, '#8e7758', 3) + rect(130, 332, 700, 72, '#a98f6f') + rect(130, 332, 700, 6, '#977f61') +
      rect(560, 270, 200, 50, '#e6eef0', 6, ' fill-opacity=".8" stroke="#b3bdc0" stroke-width="1.8"') + `<circle cx="600" cy="302" r="10" fill="#d9a05a"/><circle cx="640" cy="302" r="10" fill="#c98a4a"/><circle cx="680" cy="302" r="10" fill="#e0b070"/><circle cx="720" cy="302" r="10" fill="#b5533c"/>` +
      rect(190, 270, 56, 50, '#55585f', 5) + rect(200, 280, 36, 14, '#8c9197', 2),
    front: '',
  }),
  corridor: () => ({   // an office corridor: a door at each side, a strip of carpet, lights above
    back: rect(-600, -400, 2200, 1500, '#e0dcd2') + [180, 480, 780].map((x) => rect(x - 50, 10, 100, 10, '#f3f0e6', 5)).join('') + rect(-600, 300, 2200, 4, '#d0cabd') +
      rect(-600, 396, 2200, 800, '#b8b2c2') + rect(-600, 396, 2200, 8, '#cdc8d3') + rect(-600, 440, 2200, 44, '#aaa3b7') +
      [[36, '#c3b59d'], [820, '#c3b59d']].map(([x, fill]) => rect(x, 130, 104, 270, fill, 3, ' stroke="#a59880" stroke-width="2"') + rect(x + 14, 148, 76, 60, '#dfeae6', 2) + `<circle cx="${x + 88}" cy="278" r="5" fill="#8c9197"/>`).join('') +
      rect(440, 318, 80, 6, '#c9b596', 2) + rect(456, 324, 6, 76, '#a98f6f') + rect(498, 324, 6, 76, '#a98f6f') + rect(462, 296, 36, 22, '#8fb07c', 8),
    front: '',
  }),

  // ---- Places added 2026-11-26. Same rules: the band where heads sit (y 110 to 260) stays one calm colour, detail goes
  // above the heads, below the chins or at the edges, and the floor line is near y 400.
  bedroom: () => ({   // a bed along one side, a window above, a bedside table and lamp
    back: rect(-600, -400, 2200, 1500, '#e2dbe4') + rect(-600, 396, 2200, 800, '#c7ad8c') + rect(-600, 396, 2200, 7, '#d6cfd9') +
      rect(600, 16, 190, 82, '#cbbfae', 4) + rect(607, 23, 176, 68, '#d7e6ee') + `<path fill="#e7f1f5" d="M607 23H690L640 91H607Z"/>` + rect(692, 23, 6, 68, '#cbbfae') +
      rect(170, 28, 64, 50, '#cbbfae', 3) + rect(177, 35, 50, 36, '#d8c7c0') +
      rect(-40, 286, 30, 124, '#a98f6f', 6) + rect(-30, 344, 400, 60, '#a98f6f', 6) + rect(-24, 322, 392, 44, '#f1ece2', 12, ' stroke="#d3ccbd" stroke-width="1.8"') +
      rect(-14, 306, 96, 34, '#fbf8f0', 14, ' stroke="#d3ccbd" stroke-width="1.8"') + rect(120, 330, 250, 50, '#8fa3bd', 12, ' stroke="#7689a3" stroke-width="1.8"') +
      rect(396, 338, 66, 66, '#b89a72', 4, ' stroke="#a3855f" stroke-width="1.8"') + rect(410, 356, 38, 5, '#a3855f', 2) + rect(426, 318, 6, 20, '#8e7758') + `<path fill="#f1dfa8" d="M410 294H448L456 320H402Z"/>` +
      `<ellipse cx="600" cy="474" rx="300" ry="42" fill="#b7c2cf"/>`,
    front: '',
  }),
  classroom: () => ({   // a board above the heads, a clock, a teacher's desk at the side, pupils' heads along the bottom
    back: rect(-600, -400, 2200, 1500, '#e3e6d6') + rect(250, 12, 460, 88, '#8e7758', 4) + rect(258, 20, 444, 72, '#55705f') +
      `<path fill="none" stroke="#dfe8dc" stroke-width="3" stroke-linecap="round" opacity=".8" d="M290 44H470M290 62H420M520 40L560 76M560 40L520 76M610 58H670"/>` + rect(258, 92, 444, 5, '#a3855f') +
      `<circle cx="820" cy="54" r="26" fill="#f6f2e6" stroke="#8c9197" stroke-width="3"/><path fill="none" stroke="#55585f" stroke-width="3" stroke-linecap="round" d="M820 54V38M820 54L832 60"/>` +
      rect(96, 26, 90, 62, '#f6f2e6', 3, ' stroke="#cfc8b6" stroke-width="1.8"') + `<circle cx="126" cy="52" r="12" fill="#e0a05a"/><rect x="146" y="42" width="28" height="22" fill="#7fa3c9"/>` +
      rect(-600, 396, 2200, 800, '#c9b99a') + rect(-600, 396, 2200, 7, '#d8d9c8') +
      rect(-40, 318, 210, 12, '#b89a72', 3) + rect(-30, 330, 190, 74, '#a3855f') + rect(30, 292, 46, 26, '#c9433a', 3) + rect(34, 296, 38, 4, '#f6f2e6'),
    front: [80, 230, 380, 580, 730, 880].map((x, i) => `<rect x="${x - 70}" y="${512 - (i % 2) * 6}" width="140" height="40" rx="5" fill="#b89a72"/><ellipse cx="${x}" cy="${522 - (i % 2) * 6}" rx="34" ry="36" fill="${['#6d5a4a', '#3a2f2a', '#8a6a4a', '#2f2a2e', '#7a5a3a', '#4a3a34'][i]}"/>`).join(''),
  }),
  hospital: () => ({   // a ward: a curtain at one edge, a bed at the other with a drip stand, a sign above
    back: rect(-600, -400, 2200, 1500, '#e3edee') + rect(-600, 300, 2200, 100, '#d3e2e4') + rect(-600, 298, 2200, 4, '#c2d3d6') +
      rect(410, 26, 62, 62, '#f6f8f6', 8, ' stroke="#c2d3d6" stroke-width="1.8"') + `<path fill="#5fa88a" d="M432 38H450V48H460V66H450V76H432V66H422V48H432Z"/>` + rect(486, 44, 90, 10, '#b9cdd0', 4) + rect(486, 62, 60, 8, '#cddcde', 4) +
      rect(-600, 396, 2200, 800, '#cfd8d6') + rect(-600, 396, 2200, 6, '#bccaca') +
      rect(-40, 8, 140, 6, '#aab8ba') + `<path fill="#a9cfd2" stroke="#8db8bc" stroke-width="1.8" d="M-40 14H84Q76 200 90 404H-40Z"/><path fill="none" stroke="#8db8bc" stroke-width="1.6" d="M-6 14Q-12 200 -4 404M30 14Q24 200 34 404M62 14Q56 200 66 404"/>` +
      rect(690, 300, 14, 110, '#aab1b5', 4) + rect(700, 346, 290, 14, '#aab1b5', 4) + rect(700, 326, 290, 30, '#f6f8f6', 10, ' stroke="#c9d3d5" stroke-width="1.8"') + rect(712, 310, 70, 26, '#ffffff', 11, ' stroke="#c9d3d5" stroke-width="1.8"') +
      rect(800, 322, 190, 38, '#9fc3cf', 10, ' stroke="#83aab7" stroke-width="1.8"') + rect(716, 360, 8, 46, '#8c9498') + rect(960, 360, 8, 46, '#8c9498') +
      rect(916, 150, 5, 254, '#8c9498') + rect(898, 150, 42, 5, '#8c9498', 2) + rect(900, 158, 22, 40, '#dcebee', 6, ' stroke="#9fb4b9" stroke-width="1.6"') + `<path fill="none" stroke="#9fb4b9" stroke-width="1.6" d="M911 198Q912 260 880 330"/>`,
    front: '',
  }),
  gym: () => ({   // high windows, a rubber floor, a weights rack, a treadmill and a ball
    back: rect(-600, -400, 2200, 1500, '#d9dee4') + [40, 280, 520, 760].map((x) => rect(x, 14, 160, 72, '#b9c4cf', 4) + rect(x + 6, 20, 148, 60, '#dbe8ef') + rect(x + 77, 20, 6, 60, '#b9c4cf')).join('') +
      rect(-600, 300, 2200, 4, '#c6ccd4') + rect(-600, 396, 2200, 800, '#6f7885') + rect(-600, 396, 2200, 7, '#8a94a1') + rect(-600, 452, 2200, 3, '#7f8996') +
      rect(60, 330, 210, 8, '#555c66', 3) + rect(60, 368, 210, 8, '#555c66', 3) + rect(70, 322, 8, 84, '#555c66') + rect(252, 322, 8, 84, '#555c66') +
      [92, 142, 192].map((x, i) => `<rect x="${x}" y="${318 - i}" width="34" height="12" rx="3" fill="#8c9197"/><rect x="${x - 6}" y="${312 - i}" width="10" height="24" rx="3" fill="${['#d9644a', '#3f6fa3', '#5fa88a'][i]}"/><rect x="${x + 30}" y="${312 - i}" width="10" height="24" rx="3" fill="${['#d9644a', '#3f6fa3', '#5fa88a'][i]}"/>`).join('') +
      [100, 160, 220].map((x) => `<circle cx="${x}" cy="356" r="12" fill="#3f444c"/>`).join('') +
      `<path fill="none" stroke="#555c66" stroke-width="7" stroke-linecap="round" d="M812 290V396M812 300H870"/>` + rect(790, 270, 54, 30, '#3f444c', 5) + rect(796, 276, 42, 16, '#a9d6cf', 2) + rect(800, 388, 200, 18, '#3f444c', 6) + rect(806, 384, 190, 8, '#8c9197', 3) +
      `<circle cx="612" cy="372" r="30" fill="#c9a5d6" stroke="#a986b8" stroke-width="1.8"/>`,
    front: '',
  }),
  street: () => ({   // a pavement in front of a row of buildings: upper windows, a doorway and a shop window at the edges, the road below
    back: rect(-600, -400, 2200, 1500, '#ddd3c2') + rect(-600, -400, 2200, 404, '#d3c6b2') + rect(-600, 100, 2200, 5, '#c4b69f') +
      [-20, 150, 320, 490, 660, 830].map((x) => rect(x, 14, 96, 72, '#b9ab94', 3) + rect(x + 6, 20, 84, 60, '#aebfc6') + rect(x + 45, 20, 6, 60, '#b9ab94') + rect(x - 4, 86, 104, 6, '#c9bca6')).join('') +
      rect(-40, 150, 110, 250, '#7b6a58', 3) + rect(-28, 164, 86, 100, '#93a7ad', 2) + `<circle cx="52" cy="290" r="5" fill="#d9b25a"/>` + `<path fill="#c9574a" d="M-52 150H82L96 128H-66Z"/>` +
      rect(850, 262, 150, 138, '#8a7a66', 3) + rect(860, 272, 130, 104, '#b9ccd1') + `<path fill="#d3e0e3" d="M860 272H930L880 376H860Z"/>` + `<path fill="#5f8f8a" d="M838 262H1012L1000 238H850Z"/>` +
      rect(-600, 396, 2200, 800, '#c9c5bb') + rect(-600, 396, 2200, 6, '#b9b4a8') + [100, 330, 560, 790].map((x) => rect(x, 402, 2, 70, '#b9b4a8')).join('') +
      rect(-600, 472, 2200, 10, '#a9a498') + rect(-600, 482, 2200, 300, '#7c7f86') + [0, 200, 400, 600, 800].map((x) => rect(x + 30, 512, 110, 7, '#d9d6c8', 3)).join(''),
    front: '',
  }),
  shop: () => ({   // a supermarket aisle: hanging signs above, low shelves of goods along the back, tall shelves at the edges
    back: rect(-600, -400, 2200, 1500, '#ebe6d8') + [240, 480, 720].map((x, i) => rect(x - 1, -20, 2, 44, '#9a9485') + rect(x - 62, 24, 124, 50, ['#5f8f8a', '#c9744a', '#6a7fae'][i], 5) + `<path stroke="#f4f1e6" stroke-width="5" stroke-linecap="round" d="M${x - 40} 42H${x + 30}M${x - 40} 58H${x + 6}"/>`).join('') +
      rect(-600, 396, 2200, 800, '#d9d5c9') + [0, 120, 240, 360, 480, 600, 720, 840].map((x) => rect(x, 396, 2, 300, '#c8c3b5')).join('') + rect(-600, 450, 2200, 2, '#c8c3b5') +
      rect(110, 292, 740, 112, '#c9c2b0', 4) + [300, 336, 372].map((y) => rect(110, y, 740, 5, '#a8a08c')).join('') +
      [0, 1, 2].map((row) => [...Array(21)].map((_, i) => rect(120 + i * 35, 306 + row * 36 - (i * 7 + row * 3) % 5, 26, 30 + (i * 7 + row * 3) % 5, ['#c9574a', '#d9a441', '#6f9a6c', '#6a8fb8', '#b98ab0', '#e3d3a8', '#8a6a4a'][(i * 3 + row * 2) % 7], 3)).join('')).join('') +
      rect(110, 300, 740, 104, '#ebe6d8', 0, ' opacity=".32"') +
      [[-50, 1], [900, -1]].map(([x]) => rect(x, 120, 110, 284, '#bdb5a2', 4) + [150, 214, 278, 342].map((y, r) => rect(x, y + 44, 110, 5, '#a8a08c') + [0, 1, 2].map((i) => rect(x + 8 + i * 34, y + 6, 26, 38, ['#6a8fb8', '#d9a441', '#c9574a', '#6f9a6c'][(i + r) % 4], 3)).join('')).join('')).join(''),
    front: '',
  }),
  restaurant: () => ({   // warm walls with panelling below, hanging lamps, a picture, laid tables at the sides
    back: rect(-600, -400, 2200, 1500, '#ead8c4') + rect(-600, 290, 2200, 110, '#b88d6a') + rect(-600, 286, 2200, 7, '#a37a58') + [60, 240, 420, 600, 780].map((x) => rect(x, 304, 120, 82, '#c0966f', 3)).join('') +
      [150, 480, 810].map((x) => rect(x - 1, -20, 2, 52, '#7a5c40') + `<path fill="#c9574a" d="M${x - 24} 62Q${x} 20 ${x + 24} 62Z"/><ellipse cx="${x}" cy="62" rx="24" ry="5" fill="#f1dfa8"/>`).join('') +
      rect(280, 26, 96, 66, '#8e6b48', 3) + rect(288, 34, 80, 50, '#d9cbb0') + `<path fill="#9bb588" d="M288 84L318 52L340 72L352 60L368 84Z"/>` + rect(600, 30, 72, 58, '#8e6b48', 3) + rect(607, 37, 58, 44, '#cfdbd6') +
      rect(-600, 396, 2200, 800, '#8e6b55') + rect(-600, 396, 2200, 7, '#a37a58') + [440, 486].map((y) => rect(-600, y, 2200, 2, '#7d5c48')).join('') +
      [[40, 1], [920, 1]].map(([x]) => `<ellipse cx="${x}" cy="336" rx="110" ry="14" fill="#f6f2e8" stroke="#d6cfc0" stroke-width="1.8"/><path fill="#f6f2e8" stroke="#d6cfc0" stroke-width="1.8" d="M${x - 110} 336Q${x - 104} 380 ${x - 96} 404H${x + 96}Q${x + 104} 380 ${x + 110} 336Q${x} 356 ${x - 110} 336Z"/>` +
        rect(x - 4, 302, 8, 28, '#8fb07c', 4) + `<circle cx="${x}" cy="298" r="9" fill="#e8799a"/>` + `<ellipse cx="${x - 50}" cy="334" rx="22" ry="5" fill="#ffffff" stroke="#d6cfc0" stroke-width="1.4"/><ellipse cx="${x + 50}" cy="334" rx="22" ry="5" fill="#ffffff" stroke="#d6cfc0" stroke-width="1.4"/>`).join(''),
    front: '',
  }),
  stage: () => ({   // a comedy club: a brick wall, curtains at the edges, a pool of light, the front row's heads
    back: rect(-600, -400, 2200, 1500, '#a9796b') + `<path fill="none" stroke="#97685b" stroke-width="2" d="${[...Array(15)].map((_, r) => `M-600 ${r * 28 - 8}H1600` + [...Array(14)].map((_, i) => `M${i * 80 + (r % 2) * 40 - 60} ${r * 28 - 8}v28`).join('')).join('')}"/>` +
      `<ellipse cx="480" cy="210" rx="300" ry="250" fill="#f6e3b4" opacity=".2"/>` +
      `<path fill="#7d3440" d="M-600 -400H70Q40 100 84 404H-600Z"/><path fill="#7d3440" d="M1600 -400H890Q920 100 876 404H1600Z"/><path fill="none" stroke="#662a35" stroke-width="3" d="M-10 -40Q-30 200 4 404M40 -40Q14 200 50 404M970 -40Q990 200 956 404M920 -40Q946 200 910 404"/>` +
      rect(-600, 396, 2200, 800, '#7b5a45') + rect(-600, 396, 2200, 8, '#8f6c55') + [440, 484].map((y) => rect(-600, y, 2200, 2, '#6b4d3b')).join('') + `<ellipse cx="480" cy="462" rx="250" ry="34" fill="#f6e3b4" opacity=".16"/>`,
    front: [50, 180, 320, 470, 620, 770, 900].map((x, i) => `<ellipse cx="${x}" cy="${550 - (i % 2) * 6}" rx="48" ry="44" fill="#4a3b3a"/>`).join(''),
  }),
  studio: () => ({   // a television news set: screens above, a long desk in front of whoever presents
    back: rect(-600, -400, 2200, 1500, '#c3d0e2') + rect(-600, 96, 2200, 5, '#afbfd4') + [70, 370, 670].map((x, i) => rect(x, 12, 220, 78, '#3a4660', 6) + rect(x + 8, 20, 204, 62, ['#5f7fae', '#6f8fb8', '#5f7fae'][i]) +
      (i === 1 ? `<circle cx="${x + 110}" cy="51" r="24" fill="#8fb0d6"/><path fill="none" stroke="#c3d6ea" stroke-width="2" d="M${x + 86} 51H${x + 134}M${x + 110} 27V75M${x + 110} 27Q${x + 92} 51 ${x + 110} 75M${x + 110} 27Q${x + 128} 51 ${x + 110} 75"/>` : `<path stroke="#c3d6ea" stroke-width="5" stroke-linecap="round" d="M${x + 28} 40H${x + 150}M${x + 28} 58H${x + 110}"/>`)).join('') +
      [-30, 930].map((x) => rect(x, 110, 60, 294, '#aab9d0', 4) + rect(x + 22, 110, 16, 294, '#e0563f', 0, ' opacity=".55"')).join('') +
      rect(-600, 396, 2200, 800, '#8c98ad') + rect(-600, 396, 2200, 7, '#a3aec2'),
    front: `<path fill="#e9edf2" stroke="#b9c3d1" stroke-width="1.8" d="M90 392H870L900 410H60Z"/>` + rect(60, 410, 840, 200, '#4a5878') + rect(60, 410, 840, 8, '#3a4660') + rect(60, 452, 840, 10, '#e0563f') + rect(390, 478, 180, 34, '#3a4660', 6) + `<path stroke="#c3d6ea" stroke-width="5" stroke-linecap="round" d="M414 495H546"/>`,
  }),
  lift: () => ({   // inside a lift: steel panels, a floor display above, a handrail, the buttons at one edge
    back: rect(-600, -400, 2200, 1500, '#cdd3d7') + [-20, 220, 740, 980].map((x) => rect(x - 2, -400, 4, 800, '#b3bbc0')).join('') + rect(-600, 100, 2200, 4, '#b9c1c6') +
      rect(410, 22, 140, 52, '#2f353d', 6) + `<path fill="#f0a030" d="M446 58L460 34L474 58Z"/><path fill="none" stroke="#f0a030" stroke-width="5" stroke-linecap="round" d="M496 36H520L500 48Q522 50 518 60Q512 66 496 62"/>` +
      rect(-600, 318, 2200, 8, '#9aa3a9', 4) + [120, 480, 840].map((x) => rect(x - 4, 322, 8, 16, '#9aa3a9')).join('') +
      rect(876, 150, 60, 150, '#b3bbc0', 5, ' stroke="#9aa3a9" stroke-width="1.8"') + [0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => `<circle cx="${896 + c * 22}" cy="${172 + r * 24}" r="6.5" fill="${r === 1 && c === 0 ? '#f0a030' : '#e6eaec'}" stroke="#9aa3a9" stroke-width="1.4"/>`).join('')).join('') +
      rect(-600, 396, 2200, 800, '#6f7780') + rect(-600, 396, 2200, 7, '#8c949b'),
    front: '',
  }),
  beach: () => ({   // sky, a low band of sea below chin height, sand, a parasol and towel at the edges
    back: rect(-600, -400, 2200, 1500, '#cfe6f0') + `<circle cx="800" cy="60" r="30" fill="#f8e7a8"/><ellipse cx="250" cy="52" rx="80" ry="15" fill="#e9f3f6"/><ellipse cx="330" cy="66" rx="50" ry="12" fill="#e9f3f6"/>` +
      rect(-600, 300, 2200, 100, '#7fbfd0') + rect(-600, 300, 2200, 5, '#9fd2df') + `<path fill="none" stroke="#b9e0e8" stroke-width="3" stroke-linecap="round" d="M60 330H150M300 348H420M560 326H640M760 352H870M180 372H260M640 378H740"/>` +
      `<path fill="#f1ead0" d="M-600 392Q200 378 480 392T1600 388V404H-600Z"/>` + rect(-600, 398, 2200, 800, '#ecdcb4') + `<path fill="none" stroke="#dccb9f" stroke-width="3" stroke-linecap="round" d="M80 440H170M360 470H470M640 436H720M820 480H910M200 508H300"/>` +
      rect(52, 150, 6, 260, '#b89a72') + `<path fill="#e0563f" d="M-60 168Q55 74 170 168Q140 156 112 168Q84 156 55 168Q26 156 -2 168Q-30 156 -60 168Z"/><path fill="#f6f2e6" d="M-2 168Q10 110 55 98Q40 130 55 168Q26 156 -2 168ZM112 168Q100 110 55 98Q70 130 55 168Q84 156 112 168Z"/>` +
      `<path fill="#6fb6dd" d="M760 430H930L950 462H780Z"/><path fill="#f6f2e6" d="M800 430H828L848 462H820ZM872 430H900L920 462H892Z"/>`,
    front: '',
  }),
  forest: () => ({   // tall trunks at the edges, a low wall of bushes, grass and a path
    back: rect(-600, -400, 2200, 1500, '#d9e8dc') + `<path fill="#c2d9c2" d="M-600 150Q-300 60 0 130T500 110T960 120T1600 100V400H-600Z" opacity=".55"/>` +
      `<path fill="#9fbf9a" d="M-600 330Q-420 290 -240 322T120 310T420 326T700 308T960 322T1600 312V410H-600Z"/>` + rect(-600, 392, 2200, 800, '#a9c58f') + rect(-600, 392, 2200, 6, '#98b780') +
      `<path fill="#d6c7a3" d="M330 404H640L760 540H180Z"/>` +
      [[-30, 46, '#7d6650'], [70, 30, '#8a7259'], [876, 32, '#8a7259'], [960, 50, '#7d6650']].map(([x, w, fill]) => rect(x, -400, w, 800, fill) + `<path fill="none" stroke="#6b5744" stroke-width="2.4" stroke-linecap="round" d="M${x + w * 0.4} 120v40M${x + w * 0.6} 250v50"/>`).join('') +
      `<ellipse cx="20" cy="-10" rx="170" ry="96" fill="#8fb088"/><ellipse cx="940" cy="-16" rx="180" ry="100" fill="#86a880"/><ellipse cx="480" cy="-50" rx="330" ry="84" fill="#9cba93"/>` +
      `<ellipse cx="210" cy="388" rx="64" ry="34" fill="#86a880"/><ellipse cx="760" cy="386" rx="70" ry="36" fill="#8fb088"/>`,
    front: '',
  }),
  garage: () => ({   // a workshop: tools on a board above, a workbench, shelves of boxes at the edge
    back: rect(-600, -400, 2200, 1500, '#d9d6cf') + rect(-600, 104, 2200, 4, '#c9c5bc') + rect(180, 14, 420, 82, '#c2a57b', 4, ' stroke="#a98c62" stroke-width="1.8"') +
      `<path fill="none" stroke="#6f757c" stroke-width="6" stroke-linecap="round" d="M220 32V78M250 32V60M300 34L330 74M330 34L300 74"/><rect x="208" y="26" width="24" height="12" rx="2" fill="#6f757c"/><circle cx="400" cy="54" r="22" fill="none" stroke="#6f757c" stroke-width="5"/><path fill="#c9574a" d="M460 30H520V44H500V80H480V44H460Z"/><rect x="546" y="30" width="34" height="50" rx="3" fill="#3f6fa3"/>` +
      rect(-600, 396, 2200, 800, '#b9b6ae') + rect(-600, 396, 2200, 6, '#a9a69e') + `<ellipse cx="640" cy="470" rx="90" ry="16" fill="#a9a69e"/>` +
      rect(80, 318, 420, 14, '#a3855f', 3) + rect(92, 332, 12, 72, '#8e7758') + rect(476, 332, 12, 72, '#8e7758') + rect(104, 356, 372, 8, '#8e7758') + rect(140, 290, 60, 28, '#c9574a', 4) + rect(240, 296, 90, 22, '#8c9197', 3) + rect(380, 282, 30, 36, '#3f6fa3', 4) +
      rect(820, 130, 150, 274, '#aaa49a', 3) + [196, 266, 336].map((y) => rect(820, y, 150, 6, '#8f897f')).join('') +
      [[832, 152, 60, '#c9a37a'], [900, 162, 54, '#b58f66'], [836, 222, 50, '#b58f66'], [894, 216, 62, '#c9a37a'], [840, 290, 96, '#c9a37a']].map(([x, y, w, fill]) => rect(x, y, w, 266 - y > 70 ? 44 : 196 + 70 * Math.floor((y - 130) / 70) - y, fill, 2, ' stroke="#9c7a54" stroke-width="1.6"')).join(''),
    front: '',
  }),
  library: () => ({   // book spines above the heads and below the chins, tall shelves at the edges
    back: rect(-600, -400, 2200, 1500, '#e6dccb') + rect(-600, 396, 2200, 800, '#a9907a') + rect(-600, 396, 2200, 7, '#b9a28c') + `<ellipse cx="480" cy="470" rx="320" ry="40" fill="#8f6f6a"/>` +
      rect(120, 8, 720, 92, '#9a7a55', 3) + rect(120, 50, 720, 6, '#7d6243') +
      [0, 1].map((row) => [...Array(34)].map((_, i) => rect(128 + i * 21, 14 + row * 44 + (i * 5 + row) % 6, 16, 36 - (i * 5 + row) % 6, ['#8f4f44', '#55705f', '#4f6585', '#b08a4a', '#6f5a7a', '#8a7a66'][(i * 2 + row * 3) % 6], 1)).join('')).join('') +
      rect(150, 300, 660, 104, '#9a7a55', 3) + rect(150, 350, 660, 6, '#7d6243') +
      [0, 1].map((row) => [...Array(31)].map((_, i) => rect(158 + i * 21, 308 + row * 50 + (i * 7 + row) % 6, 16, 42 - (i * 7 + row) % 6, ['#55705f', '#8f4f44', '#b08a4a', '#4f6585', '#8a7a66', '#6f5a7a'][(i * 3 + row) % 6], 1)).join('')).join('') +
      [-60, 880].map((x) => rect(x, 104, 140, 300, '#9a7a55', 3) + [0, 1, 2, 3, 4].map((r) => rect(x, 160 + r * 58, 140, 6, '#7d6243') + [...Array(6)].map((_, i) => rect(x + 8 + i * 21, 114 + r * 58 + (i + r) % 4, 16, 46 - (i + r) % 4, ['#4f6585', '#8f4f44', '#55705f', '#b08a4a', '#6f5a7a'][(i + r * 2) % 5], 1)).join('')).join('')).join(''),
    front: '',
  }),
  lab: () => ({   // wall cupboards with glass doors, a bench of glassware, a chart
    back: rect(-600, -400, 2200, 1500, '#e2e9ec') + [60, 300, 720].map((x) => rect(x, 12, 190, 86, '#c3cfd4', 4, ' stroke="#a9b8be" stroke-width="1.8"') + rect(x + 8, 20, 82, 70, '#e3eef1') + rect(x + 100, 20, 82, 70, '#e3eef1') +
      [0, 1, 2].map((i) => rect(x + 18 + i * 24, 58, 14, 30, ['#7fc98a', '#6fb6dd', '#e0a05a'][i], 3, ' opacity=".8"')).join('')).join('') +
      rect(530, 22, 150, 70, '#f6f8f6', 3, ' stroke="#c3cfd4" stroke-width="1.8"') + [...Array(5)].map((_, r) => [...Array(9)].map((_, c) => (r < 2 && c > 1 && c < 7 ? '' : rect(538 + c * 15, 28 + r * 12, 12, 9, ['#a9cfd2', '#e3c9a3', '#c9b6d6'][(r + c) % 3]))).join('')).join('') +
      rect(-600, 396, 2200, 800, '#cfd6d8') + rect(-600, 396, 2200, 6, '#bcc6c9') +
      rect(60, 320, 840, 12, '#f6f8f6', 3, ' stroke="#c3cfd4" stroke-width="1.6"') + rect(72, 332, 816, 72, '#9fb0b8') + [270, 480, 690].map((x) => rect(x, 338, 3, 60, '#8a9ca4')).join('') +
      `<path fill="#dcebee" fill-opacity=".8" stroke="#9fb4b9" stroke-width="1.6" d="M140 280H156V298L172 320H124L140 298Z"/><path fill="#7fc98a" d="M133 310H163L170 319H126Z"/>` + rect(200, 276, 12, 44, '#dcebee', 5, ' stroke="#9fb4b9" stroke-width="1.6"') + rect(201, 298, 10, 21, '#e0a05a', 4) + rect(222, 284, 12, 36, '#dcebee', 5, ' stroke="#9fb4b9" stroke-width="1.6"') + rect(223, 304, 10, 15, '#6fb6dd', 4) +
      rect(716, 300, 96, 20, '#b89a72', 4, ' stroke="#a3855f" stroke-width="1.6"') + [0, 1, 2, 3].map((i) => rect(726 + i * 22, 270, 10, 40, '#dcebee', 5, ' stroke="#9fb4b9" stroke-width="1.6"') + rect(727 + i * 22, 288, 8, 21, ['#e8799a', '#6fb6dd', '#7fc98a', '#e0a05a'][i], 4)).join(''),
    front: '',
  }),
  airport: () => ({   // a departure gate: a board above, glass with a plane's tail beyond, a row of seats
    back: rect(-600, -400, 2200, 1500, '#dfe6ea') + rect(-600, 104, 2200, 296, '#bcd3de') + [-40, 200, 440, 680, 920].map((x) => rect(x - 3, 104, 6, 296, '#9fb6c2')).join('') + rect(-600, 104, 2200, 6, '#9fb6c2') +
      rect(-600, 344, 2200, 56, '#aebfc6') + `<path fill="#f4f6f6" d="M690 344L716 286H752L742 344Z"/><path fill="#d9644a" d="M716 286H752L749 304H708Z"/><path fill="#e6ebec" d="M560 344Q640 322 880 330V344Z"/>` +
      rect(330, 14, 300, 80, '#2f353d', 6) + [0, 1, 2].map((r) => `<path stroke="${r === 1 ? '#f0a030' : '#c3d6ea'}" stroke-width="5" stroke-linecap="round" d="M350 ${34 + r * 20}H${470 - r * 20}M510 ${34 + r * 20}H560M580 ${34 + r * 20}H610"/>`).join('') +
      rect(-600, 396, 2200, 800, '#b9bfc6') + rect(-600, 396, 2200, 7, '#cdd3d8') + rect(-600, 446, 2200, 2, '#a9b0b8') +
      rect(196, 286, 568, 90, '#6f86a8', 14, ' stroke="#5a7090" stroke-width="1.8"') + [338, 480, 622].map((x) => rect(x - 1.5, 290, 3, 84, '#5a7090')).join('') + rect(190, 366, 580, 16, '#7f95b5', 6, ' stroke="#5a7090" stroke-width="1.8"') +
      [230, 480, 730].map((x) => rect(x - 4, 382, 8, 28, '#8c9498')).join(''),
    front: '',
  }),
  train: () => ({   // inside a carriage: a long window, straps above, a bench seat along the wall
    back: rect(-600, -400, 2200, 1500, '#e3e1d8') + rect(-600, 22, 2200, 8, '#b9bfc6', 4) + [130, 300, 480, 660, 830].map((x) => rect(x - 1.5, 30, 3, 26, '#8c9498') + `<path fill="none" stroke="#d9a441" stroke-width="5" d="M${x - 10} 58h20l-4 20h-12Z"/>`).join('') +
      rect(60, 100, 840, 176, '#9fb0b8', 16) + rect(70, 110, 820, 156, '#c9dde6', 10) + `<path fill="#bcd1c2" d="M70 266V228Q260 196 480 224T890 206V256Q890 266 880 266Z"/>` + [340, 620].map((x) => rect(x - 5, 100, 10, 176, '#9fb0b8')).join('') +
      rect(-600, 396, 2200, 800, '#8f9499') + rect(-600, 396, 2200, 7, '#a6abb0') +
      rect(130, 290, 700, 86, '#4f7f8a', 12, ' stroke="#3d6873" stroke-width="1.8"') + rect(477, 292, 6, 82, '#3d6873') + rect(120, 366, 720, 18, '#5f919c', 7, ' stroke="#3d6873" stroke-width="1.8"') + rect(130, 384, 700, 22, '#6f757c') +
      [[30, 1], [930, 1]].map(([x]) => rect(x - 4, 30, 8, 372, '#d9a441', 4)).join(''),
    front: '',
  }),
  servers: () => ({   // a server room: racks with small lights at the edges, cable trays above, a cool floor
    back: rect(-600, -400, 2200, 1500, '#cfd6de') + rect(-600, 30, 2200, 14, '#aab4c0') + [60, 300, 540, 780].map((x) => rect(x, 44, 4, 30, '#aab4c0') + rect(x + 110, 44, 4, 30, '#aab4c0')).join('') + rect(-600, 74, 2200, 8, '#b9c2cd') +
      rect(-600, 396, 2200, 800, '#aab2bd') + rect(-600, 396, 2200, 6, '#bcc4ce') + [120, 360, 600, 840].map((x) => rect(x, 402, 2, 300, '#9aa3ae')).join('') + rect(-600, 456, 2200, 2, '#9aa3ae') +
      [-70, 60, 800, 930].map((x, n) => rect(x, 104, 112, 300, '#3f4856', 4, ' stroke="#2f3742" stroke-width="1.8"') + [...Array(9)].map((_, r) => rect(x + 8, 114 + r * 32, 96, 24, '#55606f', 2) +
        [0, 1, 2].map((i) => `<circle cx="${x + 18 + i * 10}" cy="${126 + r * 32}" r="2.6" fill="${['#5fc48a', '#5fc48a', '#f0a030', '#5fc48a', '#39c6d6'][(r * 3 + i + n) % 5]}"/>`).join('') + rect(x + 56, 123 + r * 32, 40, 6, '#3f4856', 2)).join('')).join(''),
    front: '',
  }),
  stall: () => ({   // a street-food or tea stall: a striped awning above, a counter with a kettle, glasses and jars
    back: rect(-600, -400, 2200, 1500, '#e9dfc9') + `<path fill="#d9644a" d="M60 -10H900L940 78H20Z"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path fill="#f6efdc" d="M${130 + i * 140} -10H${200 + i * 140}L${203.3 + i * 146.7} 78H${126.7 + i * 146.7 + 0}Z"/>`).join('') +
      `<path fill="#c9574a" d="M20 78H940V92Q${480} 104 20 92Z"/>` + rect(40, 92, 8, 310, '#8e7758') + rect(912, 92, 8, 310, '#8e7758') +
      rect(-600, 396, 2200, 800, '#c9c2b2') + rect(-600, 396, 2200, 6, '#b9b2a2') +
      rect(70, 318, 820, 14, '#b89a72', 3) + rect(80, 332, 800, 72, '#3f8f8a') + rect(80, 332, 800, 7, '#327570') + [210, 350, 490, 630, 770].map((x) => `<path fill="#f0c94a" d="M${x} 352L${x + 12} 368L${x} 384L${x - 12} 368Z"/>`).join('') +
      `<path fill="#aab1b5" stroke="#7d858a" stroke-width="1.8" d="M150 290Q150 268 176 268Q202 268 202 290V318H150Z"/><path fill="none" stroke="#7d858a" stroke-width="5" stroke-linecap="round" d="M202 284Q222 280 226 266M160 268Q176 250 192 268"/>` +
      [250, 276, 302].map((x) => `<path fill="#dcebee" fill-opacity=".8" stroke="#9fb4b9" stroke-width="1.4" d="M${x} 296H${x + 18}L${x + 16} 318H${x + 2}Z"/><path fill="#c98a4a" d="M${x + 1} 304H${x + 17}L${x + 16} 317H${x + 2}Z"/>`).join('') +
      [640, 700, 760].map((x, i) => rect(x, 278, 44, 40, '#e3eef1', 8, ' fill-opacity=".8" stroke="#9fb4b9" stroke-width="1.6"') + rect(x + 4, 292, 36, 24, ['#d9a05a', '#e8c9a0', '#c9744a'][i], 6) + rect(x + 6, 272, 32, 8, '#c9574a', 3)).join(''),
    front: '',
  }),
  // Future places, added 2026-11-27 for a world where agents live beside people. Same rules as above. A future room
  // is told by rounded corners, pale cool colours and a few thin glowing strips (GLOW), not by busy screens.
  futurecafe: () => ({   // a future coffee bar: floating menu panels above, a rounded counter with a glowing strip and a pickup hatch
    back: rect(-600, -400, 2200, 1500, '#e3e5e6') + rect(-600, 0, 2200, 8, '#f3f6f7') +
      [150, 380, 610].map((x) => rect(x, 18, 200, 72, '#c4e2e5', 12, ' fill-opacity=".75" stroke="#97c9ce" stroke-width="1.8"') + strokes('#6fa4aa', 4, `M${x + 22} 40H${x + 120}M${x + 22} 56H${x + 92}M${x + 22} 72H${x + 140}`) + `<circle cx="${x + 170}" cy="54" r="12" fill="#97c9ce"/>`).join('') +
      rect(-30, 120, 96, 280, '#d3e9e6', 48, ' fill-opacity=".85" stroke="#a9cfca" stroke-width="1.8"') + leafy(18, 380, '#7fa98a') + leafy(14, 320, '#8fb79a') +
      rect(884, 92, 120, 308, '#c9d2d6', 10) + rect(896, 104, 96, 296, '#c7e1e6', 6) + rect(940, 104, 4, 296, '#c9d2d6') +
      rect(-600, 396, 2200, 800, '#c3c8cc') + rect(-600, 396, 2200, 5, '#d6dadd') + [140, 420, 700].map((x) => `<path fill="#d0d4d8" opacity=".7" d="M${x} 410H${x + 120}L${x + 150} 540H${x + 10}Z"/>`).join('') +
      rect(110, 300, 740, 100, '#eef1f2', 22, edged(1, '#c3cacd')) + rect(130, 352, 700, 5, GLOW, 2) +
      rect(150, 258, 86, 44, '#9aa6b0', 14, edged(1, '#808c96')) + rect(166, 270, 54, 10, GLOW, 5) +
      rect(690, 262, 130, 40, '#3a4450', 12) + rect(704, 270, 102, 6, GLOW, 3) + rect(744, 280, 22, 22, '#f3efe6', 5, edged(1, '#bdb5a4')),
    front: '',
  }),
  skyline: () => ({   // a future street: pale towers and a sky-lane with pods above, a glowing kerb, a moving walkway and a road of light below
    back: rect(-600, -400, 2200, 1500, '#dde8ee') +
      [[-80, 40, 130], [60, 110, 90], [170, 10, 110], [300, 70, 90], [410, 26, 140], [570, 90, 90], [680, 0, 120], [820, 56, 110], [940, 20, 120]].map(([x, top, w], n) =>
        rect(x, top, w, 420, n % 2 ? '#c9d7df' : '#c0d0d9', w / 4) + [0, 1, 2].filter((r) => top + 28 + r * 34 < 92).map((r) => rect(x + w * .2, top + 28 + r * 34, w * .6, 7, '#d9e4ea', 3.5)).join('')).join('') +
      rect(380, 146, 200, 12, '#b5c6d0', 6) +
      strokes('#c3d3dc', 3, 'M-600 74Q480 30 1600 80', ' stroke-dasharray="14 12"') +
      [[140, 48], [520, 34], [800, 62]].map(([x, y]) => rect(x, y, 56, 22, '#eef3f6', 11, edged(1, '#a9bcc8')) + rect(x + 32, y + 5, 16, 9, '#a9d3dc', 4)).join('') +
      rect(-600, 396, 2200, 800, '#cdd2d6') + rect(-600, 396, 2200, 5, GLOW) + rect(-600, 401, 2200, 3, '#bfe9ed') +
      rect(-600, 430, 2200, 40, '#bcc3c9') + [60, 260, 460, 660, 860].map((x) => `<path fill="#d6dbdf" d="M${x} 440L${x + 24} 450L${x} 460Z"/>`).join('') +
      rect(-600, 482, 2200, 300, '#8d959c') + [0, 200, 400, 600, 800].map((x) => rect(x + 30, 512, 110, 6, '#a8e6ec', 3)).join(''),
    front: '',
  }),
  apartment: () => ({   // a future flat: a long window on the towers above, a charging nook at one side, a wall screen at the other, a sofa to sit on
    back: rect(-600, -400, 2200, 1500, '#e7e3ea') + rect(-600, 396, 2200, 700, '#cfc8c0') + rect(-600, 390, 2200, 8, '#ddd8e0') +
      rect(250, 12, 460, 86, '#cfc8d8', 43) + rect(258, 20, 444, 70, '#d9e6ee', 35) +
      [[300, 50, 28], [338, 34, 24], [374, 58, 34], [420, 40, 24], [458, 52, 40], [512, 28, 28], [552, 46, 36], [600, 36, 26], [636, 54, 30]].map(([x, top, w]) => rect(x, top, w, 90 - top, '#c2d2dc', 5)).join('') +
      rect(258, 82, 444, 8, '#d9e6ee') +
      rect(-10, 150, 96, 250, '#d8d6e6', 48, edged(1, '#bdb9d0')) + rect(30, 176, 16, 6, GLOW, 3) + `<ellipse cx="38" cy="392" rx="34" ry="6" fill="${GLOW}" opacity=".7"/>` +
      rect(872, 140, 74, 150, '#3a4250', 10) + rect(878, 146, 62, 138, '#8fa6c4', 6) + strokes('#c3d6ea', 5, 'M890 180H926M890 198H914') +
      // The sofa has the living room's seat height, so the same sitting places work here.
      rect(262, 290, 436, 150, '#b9b0cf', 40, edged(1, '#9d93b8')) + rect(226, 340, 52, 100, '#c3bad6', 24, edged(1, '#9d93b8')) + rect(682, 340, 52, 100, '#c3bad6', 24, edged(1, '#9d93b8')) +
      rect(268, 368, 424, 76, '#c8c0db', 20, edged(1, '#9d93b8')) + `<ellipse cx="480" cy="452" rx="190" ry="5" fill="${GLOW}" opacity=".55"/>` +
      `<ellipse cx="480" cy="480" rx="330" ry="44" fill="#dcd6cc"/>`,
    front: '',
  }),
  chargebar: () => ({   // a bar where agents charge: shelves of glowing cells above, cables down the walls, a dark counter with sockets
    back: rect(-600, -400, 2200, 1500, '#6b7385') + rect(-600, -400, 2200, 506, '#646c7d') +
      [20, 62].map((y) => rect(120, y + 24, 720, 5, '#4f5664', 2) + [...Array(18)].map((_, i) => rect(140 + i * 39, y, 22, 24, ['#7fd6de', '#c9a8f0', '#f0c47a', '#7fd6de', '#9fe3a8'][(i + y) % 5], 6, ' opacity=".7"')).join('')).join('') +
      [34, 926].map((x) => strokes('#3a404c', 6, `M${x} -10V300Q${x} 330 ${x < 480 ? x + 20 : x - 20} 336`) + rect(x < 480 ? x + 12 : x - 28, 330, 16, 18, GLOW, 4)).join('') +
      rect(-600, 396, 2200, 800, '#4c5260') + rect(-600, 396, 2200, 5, '#737a8b') +
      rect(110, 300, 740, 100, '#353b47', 18, edged(1, '#2a2f39')) + rect(126, 312, 708, 5, GLOW, 2, ' opacity=".9"') +
      [200, 360, 520, 680].map((x) => rect(x, 342, 34, 24, '#434a57', 6) + `<circle cx="${x + 11}" cy="354" r="3" fill="${GLOW}"/><circle cx="${x + 23}" cy="354" r="3" fill="${GLOW}"/>`).join(''),
    front: '',
  }),
  agency: () => ({   // an agent staffing agency: a board of person-and-agent matches above, glass booths at the sides
    back: rect(-600, -400, 2200, 1500, '#e8e5ee') + rect(200, 14, 560, 82, '#d6d1e2', 10) +
      [0, 1, 2, 3].map((i) => { const x = 220 + i * 134;
        return rect(x, 24, 118, 62, '#f6f4fa', 8, edged(1, '#c6bfd8')) + `<circle cx="${x + 28}" cy="44" r="10" fill="#d9a87e"/>` + rect(x + 18, 56, 20, 20, '#8fa6c4', 6) +
          rect(x + 80, 34, 20, 20, '#c9d2d8', 5) + rect(x + 80, 56, 20, 20, '#9aa9b8', 6) +
          (i === 2 ? strokes('#d9644a', 3.4, `M${x + 52} 46L${x + 64} 58M${x + 64} 46L${x + 52} 58`) : strokes('#4fae78', 3.4, `M${x + 51} 52L${x + 56} 58L${x + 66} 45`)); }).join('') +
      [-20, 884].map((x) => rect(x, 108, 96, 292, '#cfe1e6', 10, ' fill-opacity=".75" stroke="#a9c3cb" stroke-width="1.8"') + `<circle cx="${x + 48}" cy="216" r="22" fill="#b9ccd3"/>` + rect(x + 18, 244, 60, 90, '#b9ccd3', 22)).join('') +
      rect(-600, 396, 2200, 800, '#d2cddb') + rect(-600, 396, 2200, 5, '#c3bdd0') + `<ellipse cx="480" cy="470" rx="220" ry="32" fill="none" stroke="#bfb6d2" stroke-width="6"/>`,
    front: '',
  }),
  servicecentre: () => ({   // an agent service centre: an update sign above, a scanning arch at one side, a row of waiting seats
    back: rect(-600, -400, 2200, 1500, '#e1e9e5') + rect(-600, 0, 2200, 8, '#f1f6f3') +
      rect(320, 16, 320, 78, '#3a4450', 10) + type(344, 46, 20, '#d6e6ea', 'UPDATING  62%', 700) + rect(344, 60, 272, 14, '#56606c', 7) + rect(344, 60, 170, 14, GLOW, 7) +
      path('#c9d4d0', 'M-40 400V170Q-40 90 40 90Q120 90 120 170V400H96V172Q96 114 40 114Q-16 114 -16 172V400Z', edged(1, '#a9b8b3')) + strokes(GLOW, 3, 'M-4 400V174Q-4 126 40 126Q84 126 84 174V400', ' opacity=".8"') +
      rect(868, 120, 76, 56, '#3a4450', 8) + type(882, 158, 26, GLOW, 'A47', 700) +
      rect(-600, 396, 2200, 800, '#c5d0cb') + rect(-600, 396, 2200, 5, '#d6dfdb') + rect(-600, 452, 2200, 4, GLOW, 2, ' opacity=".6"') +
      rect(196, 286, 568, 90, '#8fb3ab', 14, edged(1, '#769a92')) + [338, 480, 622].map((x) => rect(x - 1.5, 290, 3, 84, '#769a92')).join('') + rect(190, 366, 580, 16, '#9fc2ba', 6, edged(1, '#769a92')) +
      [230, 480, 730].map((x) => rect(x - 4, 382, 8, 28, '#8c9498')).join(''),
    front: '',
  }),
  skypod: () => {   // inside a sky-pod carriage: one long rounded window on the towers going by, a bench seat along the wall
    const view = [[90, 160, 70], [180, 120, 60], [262, 176, 80], [370, 140, 56], [450, 110, 90], [570, 170, 66], [660, 130, 70], [760, 160, 90], [860, 124, 60]]
      .map(([x, top, w]) => rect(x, top, w, 280 - top, '#c6d6e0', 8)).join('');
    return { back: rect(-600, -400, 2200, 1500, '#e6e8ec') + rect(-600, 0, 2200, 10, '#f3f5f7') +
      rect(50, 70, 860, 210, '#c3ccd6', 100) + `<clipPath id="skypod-window"><rect x="62" y="82" width="836" height="186" rx="92"/></clipPath>` +
      `<g clip-path="url(#skypod-window)">${rect(62, 82, 836, 186, '#d9e7ef')}${view}${strokes('#eef4f8', 3, 'M120 104H300M520 96H760M160 250H420M600 256H840')}</g>` +
      rect(-600, 396, 2200, 800, '#a9b0b8') + rect(-600, 396, 2200, 6, GLOW) +
      rect(130, 290, 700, 86, '#7f8fb0', 30, edged(1, '#68779a')) + rect(120, 366, 720, 18, '#8f9fc0', 9, edged(1, '#68779a')) + rect(130, 384, 700, 22, '#6f757c', 6),
    front: '' };
  },
  skydock: () => ({   // a sky-dock on a roof: far towers, a glass rail, a landing ring on the deck and the nose of a parked hover-car
    back: rect(-600, -400, 2200, 1500, '#dfe7ee') +
      [[-60, 170, 110], [70, 230, 80], [180, 150, 100], [320, 250, 70], [420, 190, 120], [580, 240, 80], [690, 160, 100], [820, 220, 90]].map(([x, top, w], n) => rect(x, top, w, 330 - top, n % 2 ? '#d0dbe3' : '#c9d5de', w / 4)).join('') +
      [[200, 44], [600, 70]].map(([x, y]) => rect(x, y, 56, 22, '#eef3f6', 11, edged(1, '#a9bcc8')) + rect(x + 32, y + 5, 16, 9, '#a9d3dc', 4)).join('') +
      rect(-600, 330, 2200, 66, '#d6e6ec', 0, ' fill-opacity=".8"') + rect(-600, 326, 2200, 6, '#a9bcc8', 3) + [40, 280, 520, 760].map((x) => rect(x, 330, 5, 66, '#b5c6d0')).join('') +
      rect(-600, 396, 2200, 800, '#b9bec4') + rect(-600, 396, 2200, 5, '#cdd2d6') +
      `<ellipse cx="480" cy="470" rx="270" ry="42" fill="none" stroke="${GLOW}" stroke-width="6"/><ellipse cx="480" cy="470" rx="200" ry="30" fill="none" stroke="#a9b0b8" stroke-width="3" stroke-dasharray="18 14"/>` +
      path('#b9c8d8', 'M850 300Q860 264 910 262H1010V380H880Q846 376 850 340Z', edged(1, '#97a8bb')) + path('#d6e6ee', 'M890 280Q898 272 920 272H990V300H884Z') + rect(860, 374, 160, 6, GLOW, 3) +
      `<ellipse cx="930" cy="396" rx="60" ry="6" fill="#000" opacity=".12"/>`,
    front: '',
  }),
};

// ---- Things: furniture and objects that can be placed in any room (2026-11-26) ---------------------------
// Each is drawn around its own origin. For something that stands on the floor the origin is the middle of its
// base; for something on a wall it is its centre. `at` is where it goes when a scene gives no place: wall things
// above the heads, floor things on the line where wall meets floor. `front` things are drawn in front of the cast.
const leafy = (x, y, fill = '#7e9a6c') => strokes(fill, 7, `M${x} ${y}Q${x - 12} ${y - 40} ${x - 34} ${y - 50}M${x} ${y}Q${x + 2} ${y - 44} ${x + 24} ${y - 60}M${x} ${y}Q${x + 16} ${y - 30} ${x + 40} ${y - 28}`);
export const things = {
  // On the wall
  clock:{ at:60, note:'A wall clock', draw:() => `<circle r="28" fill="#f6f2e6" stroke="#8c9197" stroke-width="3.4"/>`+strokes('#55585f', 3, 'M0 0V-17M0 0L12 6')+`<circle r="2.6" fill="#55585f"/>` },
  picture:{ at:58, note:'A framed picture', draw:() => rect(-42, -32, 84, 64, '#b89a72', 3)+rect(-35, -25, 70, 50, '#d7e3df')+path('#9bb588', 'M-35 25L-8 -6L10 12L20 2L35 25Z')+`<circle cx="18" cy="-12" r="6" fill="#f1dfa8"/>` },
  window:{ at:58, note:'A window', draw:() => rect(-80, -42, 160, 84, '#c9b596', 4)+rect(-73, -35, 146, 70, '#d7e6ee')+path('#e7f1f5', 'M-73 -35H-10L-52 35H-73Z')+rect(-3, -35, 6, 70, '#c9b596') },
  tv:{ at:58, note:'A wall screen', draw:() => rect(-84, -44, 168, 88, '#2f353d', 6)+rect(-77, -37, 154, 74, '#7f95b5')+strokes('#c3d6ea', 5, 'M-56 -14H30M-56 6H0') },
  whiteboard:{ at:58, note:'A whiteboard with a few lines on it', draw:() => rect(-110, -44, 220, 88, '#b9bfc6', 5)+rect(-104, -38, 208, 76, '#f8f8f4')+strokes('#5f7fae', 3, 'M-84 -18H-10M-84 0H-30M-84 18H-50')+strokes('#c9574a', 3, 'M20 20L40 -4L58 8L84 -22')+rect(-40, 44, 80, 6, '#9aa3a9', 2) },
  poster:{ at:58, note:'A poster', draw:() => rect(-34, -44, 68, 88, '#f1e3c6', 3, edged(1, '#cfc0a0'))+`<circle cy="-12" r="18" fill="#e0a05a"/>`+strokes('#8a7a66', 4, 'M-20 20H20M-14 32H14') },
  bunting:{ at:36, note:'A string of party flags', draw:() => strokes('#8c9197', 2, 'M-220 -14Q0 30 220 -14')+[...Array(9)].map((_, i) => { const x = -196+i*49, y = -8+22*(1-((i-4)/4.6)**2); return path(['#e0563f', '#f0c94a', '#5fa88a', '#6a8fb8', '#b98ab0'][i%5], `M${x-14} ${y}H${x+14}L${x} ${y+30}Z`); }).join('') },
  shelf:{ at:66, note:'A wall shelf with books and a plant', draw:() => rect(-80, 14, 160, 8, '#a3855f', 3)+[[-70, 30, '#8f4f44'], [-56, 36, '#4f6585'], [-42, 28, '#b08a4a'], [-28, 34, '#55705f']].map(([x, h, fill]) => rect(x, 14-h, 12, h, fill, 1)).join('')+path('#a9795a', 'M36 -4H64L60 14H40Z')+strokes('#7e9a6c', 5, 'M50 -4Q44 -22 34 -26M50 -4Q52 -24 62 -30') },
  // Against the back wall
  plant:{ note:'A tall plant in a pot', draw:() => leafy(0, -70)+leafy(-4, -96, '#8fae7a')+path('#b9795a', 'M-28 -74H28L20 0H-20Z', edged(1, '#8e563c')) },
  lamp:{ note:'A floor lamp', draw:() => rect(-3, -250, 6, 250, '#8e7758')+`<ellipse cy="-3" rx="30" ry="6" fill="#8e7758"/>`+path('#f1dfa8', 'M-34 -250H34L24 -302H-24Z', edged(1, '#d6c285')) },
  bookshelf:{ note:'A bookcase', draw:() => rect(-70, -280, 140, 280, '#9a7a55', 3, edged(1, '#7d6243'))+[0, 1, 2, 3].map(r => rect(-62, -212+r*68, 124, 6, '#7d6243')+[...Array(5)].map((_, i) => rect(-58+i*24, -272+r*68+(i+r)%4*3, 18, 60-(i+r)%4*3, ['#8f4f44', '#55705f', '#4f6585', '#b08a4a', '#6f5a7a'][(i+r*2)%5], 1)).join('')).join('') },
  door:{ note:'A door', draw:() => rect(-56, -276, 112, 276, '#a59880', 3)+rect(-50, -270, 100, 270, '#c3b59d', 2)+rect(-38, -256, 76, 96, '#b5a78f', 2)+rect(-38, -140, 76, 124, '#b5a78f', 2)+`<circle cx="36" cy="-128" r="5.5" fill="#8c9197"/>` },
  fridge:{ note:'A fridge', draw:() => rect(-58, -264, 116, 264, '#d5d9db', 8, edged(1, '#b3b9bc'))+rect(-58, -172, 116, 3, '#b3b9bc')+rect(-48, -234, 6, 40, '#9aa1a5', 3)+rect(-48, -154, 6, 60, '#9aa1a5', 3) },
  cooler:{ note:'A water cooler', draw:() => path('#93b5b9', 'M-24 -218Q-24 -238 -6 -238H6Q24 -238 24 -218V-160H-24Z', edged(1, '#7a9ea2'))+rect(-34, -166, 68, 166, '#d3d1c4', 7, edged(1, '#b7b5a7'))+rect(-20, -150, 40, 30, '#7c8c88', 4)+`<circle cx="-8" cy="-112" r="4" fill="#c9574a"/><circle cx="8" cy="-112" r="4" fill="#6a8fb8"/>` },
  vending:{ note:'A vending machine', draw:() => rect(-70, -280, 140, 280, '#c9574a', 6, edged(1, '#a3443a'))+rect(-58, -266, 86, 170, '#2f353d', 3)+[0, 1, 2, 3].map(r => [0, 1, 2].map(i => rect(-52+i*27, -260+r*41, 20, 30, ['#f0c94a', '#6a8fb8', '#5fa88a', '#e8799a'][(i+r)%4], 3)).join('')+rect(-58, -228+r*41, 86, 3, '#55585f')).join('')+rect(38, -260, 22, 60, '#e9e4d8', 3)+rect(-52, -76, 80, 30, '#2f353d', 4) },
  coatrack:{ note:'A coat stand with a coat and a hat', draw:() => rect(-3, -290, 6, 290, '#7a5c40')+strokes('#7a5c40', 6, 'M-34 0H34M0 -280L-28 -262M0 -280L28 -262')+path('#6a7fae', 'M-34 -262Q-46 -180 -36 -110H-8V-262Z', edged(1, '#55688f'))+`<ellipse cx="30" cy="-266" rx="26" ry="7" fill="#8a6a4a"/>`+path('#8a6a4a', 'M16 -268Q30 -292 44 -268Z') },
  bin:{ note:'A waste bin', draw:() => path('#9aa3a9', 'M-24 -64H24L19 0H-19Z', edged(1, '#7d858a'))+rect(-28, -70, 56, 8, '#7d858a', 4) },
  sofa:{ note:'A two-seat sofa', draw:() => rect(-200, -114, 400, 114, '#a5b3a6', 26, edged(1, '#8b9a8c'))+rect(-232, -68, 52, 72, '#aebbae', 20, edged(1, '#8b9a8c'))+rect(180, -68, 52, 72, '#aebbae', 20, edged(1, '#8b9a8c'))+rect(-190, -36, 380, 40, '#b3c0b3', 16, edged(1, '#8b9a8c')) },
  armchair:{ note:'An armchair', draw:() => rect(-70, -150, 140, 150, '#b98a6a', 24, edged(1, '#9a6f52'))+rect(-92, -78, 40, 82, '#c49778', 16, edged(1, '#9a6f52'))+rect(52, -78, 40, 82, '#c49778', 16, edged(1, '#9a6f52'))+rect(-58, -44, 116, 46, '#c9a085', 14, edged(1, '#9a6f52')) },
  bed:{ note:'A bed, seen from the side', draw:() => rect(-200, -118, 30, 122, '#a98f6f', 6)+rect(-190, -56, 390, 60, '#a98f6f', 6)+rect(-184, -78, 380, 44, '#f1ece2', 12, edged(1, '#d3ccbd'))+rect(-176, -96, 96, 34, '#fbf8f0', 14, edged(1, '#d3ccbd'))+rect(-40, -72, 236, 50, '#8fa3bd', 12, edged(1, '#7689a3')) },
  tree:{ note:'A tree', draw:() => rect(-14, -230, 28, 232, '#9a8266')+`<ellipse cy="-290" rx="100" ry="92" fill="#9bb588"/><ellipse cx="-40" cy="-250" rx="60" ry="50" fill="#a6bd92"/>` },
  bush:{ note:'A bush', draw:() => `<ellipse cx="-30" cy="-30" rx="46" ry="34" fill="#8fb088"/><ellipse cx="26" cy="-36" rx="52" ry="40" fill="#86a880"/><ellipse cy="-14" rx="70" ry="22" fill="#9cba93"/>` },
  streetlamp:{ note:'A street lamp', draw:() => rect(-5, -330, 10, 330, '#55606a')+rect(-12, -14, 24, 14, '#55606a', 3)+strokes('#55606a', 8, 'M0 -326Q0 -350 34 -350')+path('#f6e9b0', 'M24 -350H62L54 -332H32Z', edged(1, '#55606a')) },
  bench:{ note:'A park bench', draw:() => rect(-128, -32, 12, 74, '#8e7758')+rect(116, -32, 12, 74, '#8e7758')+rect(-140, -98, 280, 13, '#b89a72', 3)+rect(-140, -76, 280, 13, '#b89a72', 3)+rect(-148, -38, 296, 15, '#c2a47b', 4) },
  car:{ note:'A parked car', draw:() => path('#6a8fb8', 'M-190 -44Q-190 -84 -150 -88L-104 -140Q-96 -150 -80 -150H56Q72 -150 84 -138L132 -90L172 -82Q192 -78 192 -54V-30H-190Z', edged(1, '#557499'))+path('#d3e3ea', 'M-92 -92L-64 -134H-10V-92ZM4 -134H52Q62 -134 70 -126L104 -92H4Z')+rect(-194, -40, 390, 14, '#3f444c', 6)+[-112, 116].map(x => `<circle cx="${x}" cy="-28" r="32" fill="#3a3d44"/><circle cx="${x}" cy="-28" r="14" fill="#c9cdd0"/>`).join('')+`<circle cx="182" cy="-64" r="7" fill="#f6e9b0"/>` },
  bike:{ note:'A bicycle', draw:() => [-70, 70].map(x => `<circle cx="${x}" cy="-44" r="42" fill="none" stroke="#3a3d44" stroke-width="6"/><circle cx="${x}" cy="-44" r="4" fill="#3a3d44"/>`).join('')+strokes('#c9574a', 7, 'M-70 -44L-22 -112H46L70 -44M-22 -112L4 -44H-70M46 -112L4 -44M40 -128L50 -100')+strokes('#3a3d44', 7, 'M-40 -118H-6M28 -132H56') },
  rack:{ note:'A server rack with small lights', draw:() => rect(-56, -300, 112, 300, '#3f4856', 4, edged(1, '#2f3742'))+[...Array(9)].map((_, r) => rect(-48, -290+r*32, 96, 24, '#55606f', 2)+[0, 1, 2].map(i => `<circle cx="${-38+i*10}" cy="${-278+r*32}" r="2.6" fill="${['#5fc48a', '#5fc48a', '#f0a030', '#39c6d6'][(r*3+i)%4]}"/>`).join('')).join('') },
  xmastree:{ note:'A decorated Christmas tree', draw:() => rect(-10, -34, 20, 34, '#8e7758')+path('#5f8f6a', 'M0 -300L-56 -210H-30L-84 -124H-48L-104 -34H104L48 -124H84L30 -210H56Z', edged(1, '#4a7354'))+[[-20, -190, '#e0563f'], [24, -150, '#f0c94a'], [-46, -100, '#6fb6dd'], [40, -70, '#e0563f'], [-10, -60, '#f0c94a'], [4, -236, '#6fb6dd']].map(([x, y, fill]) => `<circle cx="${x}" cy="${y}" r="8" fill="${fill}"/>`).join('')+path('#f0c94a', 'M0 -324L7 -306L26 -304L11 -292L16 -274L0 -284L-16 -274L-11 -292L-26 -304L-7 -306Z') },
  balloons:{ note:'A bunch of balloons', draw:() => strokes('#8c9197', 1.6, 'M0 0Q-10 -100 -40 -200M0 0Q4 -120 6 -236M0 0Q14 -100 50 -190')+[[-40, -232, '#e0563f'], [6, -270, '#f0c94a'], [50, -222, '#6a8fb8']].map(([x, y, fill]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="36" fill="${fill}"/><ellipse cx="${x-9}" cy="${y-12}" rx="6" ry="10" fill="#fff" opacity=".35"/>`).join('')+rect(-10, -8, 20, 10, '#8c9197', 3) },
  tent:{ note:'A camping tent', draw:() => path('#d9a441', 'M0 -170L-170 0H170Z', edged(1, '#b3832b'))+path('#3f444c', 'M0 -120L-44 0H44Z')+path('#e9c06a', 'M0 -170L-44 0H-170Z', ' opacity=".5"') },
  // In front of the cast, near the camera
  desk:{ front:true, note:'A desk with a monitor, seen from behind the screen', draw:() => rect(-170, -112, 340, 14, '#c9b596', 3)+rect(-160, -98, 320, 120, '#a98f6f')+rect(-160, -98, 320, 6, '#977f61')+rect(-60, -184, 120, 66, '#3a3d44', 5)+rect(-8, -118, 16, 8, '#3a3d44')+`<circle cy="-151" r="7" fill="#55585f"/>`+rect(100, -132, 22, 20, '#ece7db', 4) },
  podium:{ front:true, note:'A speaker\'s lectern', draw:() => path('#a98f6f', 'M-62 -150H62L50 30H-50Z', edged(1, '#8e7758'))+path('#c9b596', 'M-72 -164H72L62 -146H-62Z', edged(1, '#a98f6f'))+rect(-22, -110, 44, 30, '#8e7758', 4) },
  micstand:{ front:true, note:'A microphone on a stand', draw:() => rect(-2.5, -250, 5, 260, '#55585f')+`<ellipse cy="12" rx="34" ry="7" fill="#55585f"/>`+`<g transform="translate(0 -250) rotate(-28)"><rect x="-4" y="-34" width="8" height="34" rx="3" fill="#3a3d44"/><ellipse cy="-42" rx="11" ry="13" fill="#70757d" stroke="#4b4f57" stroke-width="1.6"/></g>` },
  cafetable:{ front:true, note:'A small round table with two cups', draw:() => rect(-5, -110, 10, 130, '#7a5c40')+`<ellipse cy="22" rx="46" ry="8" fill="#7a5c40"/><ellipse cy="-112" rx="96" ry="14" fill="#c9b596" stroke="#a98f6f" stroke-width="1.8"/>`+rect(-50, -140, 22, 22, '#f3efe6', 4, edged(1, '#bdb5a4'))+rect(28, -140, 22, 22, '#f3efe6', 4, edged(1, '#bdb5a4')) },
  stool:{ front:true, note:'A bar stool', draw:() => strokes('#7a5c40', 7, 'M-22 -128L-34 20M22 -128L34 20M-30 -30H30')+`<ellipse cy="-132" rx="40" ry="10" fill="#b89a72" stroke="#8e7758" stroke-width="1.8"/>` },
  easel:{ front:true, note:'A flip chart on an easel', draw:() => strokes('#8e7758', 7, 'M-50 -260L-74 24M50 -260L74 24M0 -260V-20')+rect(-78, -270, 156, 190, '#f8f8f4', 3, edged(1, '#cfc8b6'))+strokes('#5f7fae', 5, 'M-50 -230H30M-50 -204H10')+strokes('#c9574a', 5, 'M-50 -120L-14 -160L14 -140L50 -186') },
  cart:{ front:true, note:'A shopping trolley', draw:() => path('#c9cdd0', 'M-90 -150H80L62 -50H-70Z', ' fill-opacity=".5" stroke="#8c9197" stroke-width="5" stroke-linejoin="round"')+strokes('#8c9197', 3, 'M-50 -148L-36 -52M-10 -148L-4 -52M34 -148L28 -52M-84 -100H72')+strokes('#8c9197', 6, 'M-90 -150L-116 -176H-140M-64 -50V-14M56 -50V-14M-64 -24H56')+`<circle cx="-64" cy="0" r="13" fill="#3a3d44"/><circle cx="56" cy="0" r="13" fill="#3a3d44"/>`+rect(-40, -180, 50, 40, '#d9a441', 4)+rect(16, -172, 40, 30, '#6f9a6c', 4) },
  boxes:{ front:true, note:'A pile of cardboard boxes', draw:() => [[-90, -80, 110, 80], [26, -100, 96, 100], [-50, -150, 96, 70]].map(([x, y, w, h]) => rect(x, y, w, h, '#c9a37a', 3, edged(1, '#9c7a54'))+rect(x+w/2-7, y, 14, h*.42, '#e9dcc3')).join('') },
  cone:{ front:true, note:'A traffic cone', draw:() => rect(-38, -8, 76, 12, '#d9644a', 3)+path('#e8743c', 'M-26 -8L-7 -100H7L26 -8Z', edged(1, '#b85528'))+path('#f6f2e6', 'M-18.6 -44H18.6L14 -66H-14Z') },
  campfire:{ front:true, note:'A campfire', draw:() => strokes('#7a5c40', 16, 'M-56 0L44 -22M56 0L-44 -22')+path('#f0a030', 'M0 -150Q54 -90 34 -44Q20 -14 0 -14Q-20 -14 -34 -44Q-54 -90 0 -150Z')+path('#f6e39a', 'M0 -96Q26 -64 14 -38Q8 -22 0 -22Q-8 -22 -14 -38Q-26 -64 0 -96Z') },
  suitcases:{ front:true, note:'Two suitcases', draw:() => rect(-80, -140, 84, 140, '#3f8f8a', 10, edged(1, '#2c6b67'))+strokes('#2c6b67', 3, 'M-58 -140V0M-18 -140V0')+strokes('#4b4f57', 6, 'M-56 -140V-168H-20V-140')+rect(16, -92, 78, 92, '#c9744a', 9, edged(1, '#a35a36'))+strokes('#4b4f57', 5, 'M40 -92V-110H70V-92') },
  dog:{ front:true, note:'A sitting dog', draw:() => path('#c9a37a', 'M-30 0Q-44 -60 -16 -84Q14 -92 26 -60Q36 -30 30 0Z', edged(1, '#a3825c'))+strokes('#c9a37a', 12, 'M30 -10Q56 -14 60 -40')+`<ellipse cx="-2" cy="-112" rx="34" ry="30" fill="#c9a37a" stroke="#a3825c" stroke-width="1.8"/>`+path('#8a6a4a', 'M-32 -128Q-50 -110 -40 -84Q-26 -100 -24 -124ZM28 -128Q46 -110 36 -84Q22 -100 20 -124Z')+`<ellipse cx="-2" cy="-100" rx="14" ry="10" fill="#efe2cc"/><ellipse cx="-2" cy="-106" rx="5" ry="3.6" fill="#3a2f2a"/><circle cx="-14" cy="-118" r="3.4" fill="#2b2024"/><circle cx="10" cy="-118" r="3.4" fill="#2b2024"/>`+strokes('#6b3324', 2, 'M-8 -96Q-2 -91 4 -96')+rect(-24, -8, 20, 12, '#c9a37a', 6, edged(1, '#a3825c'))+rect(4, -8, 20, 12, '#c9a37a', 6, edged(1, '#a3825c')) },
  cat:{ front:true, note:'A sitting cat', draw:() => strokes('#8c8f96', 9, 'M22 -6Q52 -8 50 -44')+path('#8c8f96', 'M-22 0Q-32 -44 -10 -62Q14 -66 22 -42Q28 -20 22 0Z', edged(1, '#6f727a'))+path('#8c8f96', 'M-24 -92L-20 -116L-6 -100ZM20 -92L16 -116L2 -100Z', edged(1, '#6f727a'))+`<ellipse cx="-2" cy="-82" rx="25" ry="21" fill="#8c8f96" stroke="#6f727a" stroke-width="1.8"/><circle cx="-11" cy="-85" r="3" fill="#2b2024"/><circle cx="7" cy="-85" r="3" fill="#2b2024"/>`+path('#e8a0a8', 'M-5 -78H1L-2 -74Z')+strokes('#6f727a', 1.4, 'M-26 -78H-12M-26 -72L-12 -75M22 -78H8M22 -72L8 -75') },
  // Future things, added 2026-11-27. Same origins as above. Things that float are drawn above a faint shadow on the floor.
  holoboard:{ at:56, note:'A floating see-through screen sign', draw:() => rect(-90, -36, 180, 72, '#c4e2e5', 12, ' fill-opacity=".75" stroke="#97c9ce" stroke-width="1.8"')+strokes('#6fa4aa', 4, 'M-66 -12H30M-66 6H0M-66 22H40') },
  drone:{ at:84, note:'A hovering delivery drone with a parcel', draw:() => strokes('#8c9197', 4, 'M-28 -6L-54 -16M28 -6L54 -16')+[-54, 54].map(x => `<ellipse cx="${x}" cy="-20" rx="24" ry="4" fill="#c3cbd0" opacity=".85"/>`).join('')+
    rect(-30, -14, 60, 26, '#e7ecef', 11, edged(1, '#b3bbc0'))+`<circle cx="14" cy="-1" r="3.4" fill="${GLOW}"/>`+strokes('#8c9197', 2, 'M-8 12V26M8 12V26')+rect(-16, 26, 32, 24, '#c9a37a', 3, edged(1, '#9c7a54')) },
  kiosk:{ note:'An ordering kiosk with a tilted screen', draw:() => rect(-30, -150, 60, 150, '#d8dde0', 14, edged(1, '#b3bbc0'))+path('#3a4450', 'M-46 -198L46 -188L42 -142L-42 -150Z')+path('#8fd3dc', 'M-38 -190L38 -182L35 -150L-35 -156Z')+rect(-22, -60, 44, 6, GLOW, 3) },
  dock:{ note:'A charging nook an agent stands in', draw:() => rect(-62, -290, 124, 290, '#d8d6e6', 62, edged(1, '#bdb9d0'))+rect(-46, -272, 92, 256, '#e9e7f1', 46)+rect(-10, -250, 20, 6, GLOW, 3)+`<ellipse cy="-4" rx="50" ry="7" fill="${GLOW}" opacity=".75"/>` },
  chargepost:{ note:'A public charging post with a cable', draw:() => `<ellipse cy="-2" rx="34" ry="6" fill="#9aa6b0"/>`+rect(-14, -170, 28, 170, '#c9d2d8', 10, edged(1, '#a9b4bc'))+`<circle cy="-140" r="14" fill="#3a4450"/><circle cy="-140" r="7" fill="${GLOW}"/>`+
    strokes('#3a4450', 5, 'M14 -100Q44 -96 38 -58')+rect(30, -62, 16, 12, GLOW, 3) },
  slidedoor:{ note:'A sliding glass door', draw:() => rect(-64, -290, 128, 290, '#c9d2d6', 10)+rect(-54, -280, 108, 280, '#d8e6ea', 6)+rect(-2, -280, 4, 280, '#b3bbc0')+rect(-48, -200, 4, 60, GLOW, 2)+rect(44, -200, 4, 60, GLOW, 2) },
  podchair:{ note:'An egg chair on a stem', draw:() => `<ellipse cy="-3" rx="44" ry="7" fill="#8c9197"/>`+rect(-6, -56, 12, 54, '#8c9197')+`<ellipse cy="-150" rx="74" ry="102" fill="#ece9f1" stroke="#c9c3d6" stroke-width="1.8"/><ellipse cy="-138" rx="54" ry="78" fill="#b9b0cf"/>` },
  floatlamp:{ note:'A lamp that floats in the air', draw:() => `<ellipse cy="-2" rx="26" ry="5" fill="#000" opacity=".12"/><circle cy="-230" r="44" fill="#f6e9b0" opacity=".3"/><circle cy="-230" r="26" fill="#f6e9b0" stroke="#d6c285" stroke-width="1.8"/>` },
  hovercar:{ note:'A parked hover-car, floating over its shadow', draw:() => `<ellipse cy="-4" rx="170" ry="10" fill="#000" opacity=".12"/>`+
    path('#b9c8d8', 'M-190 -60Q-196 -110 -140 -118L-90 -158Q-80 -166 -60 -166H70Q92 -166 108 -152L150 -116Q196 -110 192 -64Q190 -40 160 -40H-160Q-188 -40 -190 -60Z', edged(1, '#97a8bb'))+
    path('#d6e6ee', 'M-80 -118L-56 -152H-6V-118ZM6 -152H64Q78 -152 90 -140L112 -118H6Z')+rect(-160, -48, 320, 6, GLOW, 3)+[-110, 110].map(x => `<ellipse cx="${x}" cy="-28" rx="40" ry="6" fill="${GLOW}" opacity=".55"/>`).join('') },
  queuerope:{ front:true, note:'Queue posts with a glowing rope between them', draw:() => [-120, 120].map(x => `<ellipse cx="${x}" cy="2" rx="22" ry="5" fill="#808c96"/>`+rect(x-5, -112, 10, 114, '#9aa6b0', 4)+`<circle cx="${x}" cy="-114" r="8" fill="#b3bbc0"/>`).join('')+strokes(GLOW, 5, 'M-114 -100Q0 -52 114 -100') },
  minibot:{ front:true, note:'A small floor-cleaning robot', draw:() => rect(-46, -8, 92, 10, '#9aa6b0', 5)+path('#d8dde0', 'M-40 -6V-22Q-40 -54 0 -54Q40 -54 40 -22V-6Z', edged(1, '#b3bbc0'))+rect(-26, -38, 52, 13, '#3a4450', 6)+`<circle cx="-10" cy="-31.5" r="3" fill="${GLOW}"/><circle cx="10" cy="-31.5" r="3" fill="${GLOW}"/>` },
  holotable:{ front:true, note:'A low table showing a hologram', draw:() => rect(-8, -60, 16, 62, '#9aa6b0')+`<ellipse cy="2" rx="50" ry="7" fill="#9aa6b0"/><ellipse cy="-62" rx="110" ry="14" fill="#d8dde0" stroke="#b3bbc0" stroke-width="1.8"/>`+
    path(GLOW, 'M-40 -66L-18 -168H18L40 -66Z', ' opacity=".22"')+`<circle cy="-190" r="26" fill="none" stroke="${GLOW}" stroke-width="3"/><ellipse cy="-190" rx="26" ry="9" fill="none" stroke="${GLOW}" stroke-width="2"/><path stroke="${GLOW}" stroke-width="2" d="M0 -216V-164"/>` },
};
// A scene's things as two layers. Each entry is { what, x, y, scale, flip, front }; only `what` and `x` are needed.
export function dress(list = []) {
  let back = '', front = '';
  for (const item of list) {
    const thing = things[item?.what]; if (!thing) continue;
    const inFront = item.front ?? Boolean(thing.front), y = item.y ?? thing.at ?? (inFront ? 506 : 404), k = item.scale ?? 1;
    const art = `<g transform="translate(${item.x ?? 480} ${y}) scale(${item.flip ? -k : k} ${k})">${thing.draw()}</g>`;
    if (inFront) front += art; else back += art;
  }
  return { back, front };
}

// ---- Light and weather (2026-11-26) -------------------------------------------------------------------
// Light is drawn in two passes so the room changes more than the people do. `washBehind` goes over the room and
// under the cast: it carries most of the change. `wash` goes over the finished picture and is gentle, so faces and
// hair keep their colours. (One pass over everything made a night street murky and turned black hair brown at
// sunset.) Night and dim multiply the colours under them, so dark stays dark and light takes the tint. Evening
// behind the cast is a glow laid over the room, orange from the top: multiplying a blue sky by a warm colour gave
// grey. Rain and snow fall across the frame and move with the clock.
export const lights = { day:null,
  evening:{ behind:'glow', over:['#ffe7d6', '#6a5a9a', .04] },
  night:{ behind:['#9aa6d8', '#1a2248', .16], over:['#c6cdef', '#1a2248', .07] },
  // A future city at night (2026-11-27): violet behind the cast, a faint teal over everything.
  neon:{ behind:['#c9bdf0', '#2a1850', .13], over:['#cfe9ef', '#1c2a50', .06] },
  dim:{ over:['#c3bfce', '#3a3648', .12] } };
export const weathers = ['rain', 'snow'];
const tinted = (tone, w, h) => `<rect width="${w}" height="${h}" fill="${tone[0]}" style="mix-blend-mode:multiply"/><rect width="${w}" height="${h}" fill="${tone[1]}" opacity="${tone[2]}"/>`;
export function washBehind(light, w = 960, h = 540) {
  const tone = lights[light]?.behind;
  return tone === 'glow' ? `<linearGradient id="wash-evening" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2994a" stop-opacity=".5"/><stop offset=".55" stop-color="#f4b98a" stop-opacity=".24"/><stop offset="1" stop-color="#7a5a8a" stop-opacity=".2"/></linearGradient><rect width="${w}" height="${h}" fill="url(#wash-evening)"/>`
    : tone ? tinted(tone, w, h) : '';
}
export function wash(light, weather, clock = 0, w = 960, h = 540) {
  const tone = lights[light]?.over;
  let out = tone ? tinted(tone, w, h) : '';
  if (weather === 'rain') { const fall = clock*26%120, drops = [];
    for (let i = 0; i < 70; i++) { const x = (i*137.5)%(w+80)-40, y = ((i*61.3)%(h+120)+fall)%(h+120)-60; drops.push(`M${x} ${y}l-7 30`); }
    out += `<path fill="none" stroke="#dcecf4" stroke-width="2" stroke-linecap="round" opacity=".55" d="${drops.join('')}"/><rect width="${w}" height="${h}" fill="#5f7386" opacity=".14"/>`; }
  if (weather === 'snow') { const flakes = [];
    for (let i = 0; i < 80; i++) { const y = ((i*47.7)%(h+40)+clock*(2.2+i%3))%(h+40)-20, x = (i*151.3)%w+10*Math.sin((clock+i*9)/14); flakes.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${2+i%3}" fill="#ffffff" opacity=".85"/>`); }
    out += flakes.join('')+`<rect width="${w}" height="${h}" fill="#e6eef4" opacity=".12"/>`; }
  return out;
}

// The built-in rooms, by the set name the Studio plan uses. Any other set falls back to its own drawing.
export const builtIn = { meeting, cabin, floor, ...places };
// A line about each place, for anyone choosing one.
export const placeNotes = { plain:'An empty wall and floor', home:'A living room with a sofa to sit on', park:'Grass, a path and a bench to sit on', conference:'A talk on a stage, with a screen and an audience',
  terrace:'An office roof terrace with a skyline', kitchen:'An office kitchen with a coffee machine', reception:'A lobby with a front desk', cafe:'A coffee shop counter', corridor:'An office corridor with doors',
  bedroom:'A bedroom with a bed, a window and a bedside lamp', classroom:'A classroom with a board, a teacher\'s desk and pupils in front', hospital:'A hospital ward with a bed, a curtain and a drip stand', gym:'A gym with weights, a treadmill and a rubber floor',
  street:'A pavement in front of buildings, with the road below', shop:'A supermarket aisle with shelves of goods', restaurant:'A restaurant with laid tables and hanging lamps', stage:'A comedy-club stage with a brick wall and an audience',
  studio:'A television news set with a desk in front', lift:'Inside a lift', beach:'A beach with the sea behind and a parasol', forest:'A forest clearing with a path', garage:'A garage workshop with a bench and tools',
  library:'A library with shelves of books', lab:'A laboratory with a bench of glassware', airport:'An airport gate with a row of seats to sit on', train:'Inside a train carriage, with a bench seat to sit on',
  servers:'A server room with racks of lights', stall:'A street-food or tea stall under an awning',
  futurecafe:'A future coffee bar with floating menus and a pickup hatch', skyline:'A future street: towers, sky-pods and a moving walkway', apartment:'A future flat with a city window and a sofa to sit on',
  chargebar:'A dim bar where agents charge, with sockets on the counter', agency:'An agent staffing agency with a board of matches', servicecentre:'An agent service centre with seats to sit on',
  skypod:'Inside a sky-pod carriage, with a bench seat to sit on', skydock:'A rooftop landing deck with a parked hover-car' };

// Every room, cutaway and insert by name, drawn without people, for Studio's Set screen: what to call it,
// the part of the room to show as [x, y, width, height], and how to draw it. The meeting room is shown with
// its three usual seats (the same places cutout-draw.mjs seats the leads) so its chairs and table things show.
const USUAL_SEATS = [{ id:'ch001', x:235 }, { id:'ch003', x:480 }, { id:'ch002', x:716 }];
const FULL = [0, 0, 960, 540];
export const catalogue = {
  meeting:{ label:'Meeting room', frame:FULL, draw:() => meeting(USUAL_SEATS) },
  cabin:{ label:'Cabin', frame:[1180, 96, 560, 315], draw:() => cabin() },
  floor:{ label:'Office floor', frame:FULL, draw:() => floor() },
  ...Object.fromEntries(Object.keys(places).map(name => [name, { label:name[0].toUpperCase()+name.slice(1), note:placeNotes[name], frame:FULL, draw:() => places[name]() }])),
  ...Object.fromEntries(Object.keys(cutaways).map(name => [name, { label:'Office-floor cutaway', frame:FULL, draw:() => floor(name) }])),
  ...Object.fromEntries(Object.keys(inserts).map(name => [name, { label:'Insert', frame:FULL, draw:() => ({ back:inserts[name](), front:'' }) }])),
};
