// art.js — every picture in the cottage is drawn here as hand-written SVG:
// the one-room panorama, the takeable objects, and the inventory icons.
// roomSvg(state) re-renders the whole room from puzzle state, so an opened
// drawer, an ajar safe and a dawn-lit door are the same drawing, changed.

const esc = (s) => s;

function rainStreaks(x0, y0, w, h, n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i * 67) % w);
    const y = y0 + ((i * 41) % h);
    const len = 16 + (i % 4) * 7;
    out += `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + len}" class="rain" style="animation-delay:${(i % 9) * 0.13}s"/>`;
  }
  return out;
}

function stoneWall() {
  let rows = '';
  for (let r = 0; r < 9; r++) {
    const y = 18 + r * 56;
    const off = r % 2 ? 60 : 0;
    for (let c = -1; c < 12; c++) {
      const x = c * 122 + off;
      rows += `<rect x="${x + 3}" y="${y}" width="116" height="50" rx="9" fill="${r % 2 ? '#3d3a44' : '#43404c'}" stroke="#2c2933" stroke-width="3"/>`;
    }
  }
  return rows;
}

function floorBoards() {
  let out = `<rect x="0" y="548" width="1280" height="110" fill="#4a3018"/>`;
  for (let i = 0; i < 7; i++) {
    const y = 552 + i * 16;
    out += `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="#33200e" stroke-width="3"/>`;
  }
  for (let i = 0; i < 14; i++) {
    const x = i * 96 + (i % 3) * 22;
    out += `<line x1="${x}" y1="548" x2="${x - 26}" y2="658" stroke="#3a2612" stroke-width="3"/>`;
  }
  return out;
}

function windowScene() {
  return `
  <g>
    <path d="M96 452 L96 190 Q96 84 232 84 Q368 84 368 190 L368 452 Z" fill="#101c33"/>
    <clipPath id="winClip"><path d="M108 440 L108 196 Q108 98 232 98 Q356 98 356 196 L356 440 Z"/></clipPath>
    <g clip-path="url(#winClip)">
      <rect x="100" y="90" width="270" height="360" fill="url(#skyGrad)"/>
      <circle cx="312" cy="150" r="26" fill="#e8ecf4" opacity=".9"/>
      <circle cx="300" cy="142" r="22" fill="#16233d" opacity=".55"/>
      <path d="M100 352 Q160 330 220 350 T370 346 L370 452 L100 452 Z" fill="#14263f"/>
      <path d="M100 386 Q170 366 240 384 T370 380 L370 452 L100 452 Z" fill="#0e1c30"/>
      <path d="M118 368 q14 -8 28 0 M196 402 q14 -8 28 0 M286 372 q14 -8 28 0" stroke="#7fa6c9" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
      <g>
        <path d="M150 352 L162 268 L178 268 L190 352 Z" fill="#1b2436"/>
        <path d="M156 318 L184 318 L181 296 L159 296 Z" fill="#8c2f2f"/>
        <rect x="158" y="248" width="24" height="22" rx="3" fill="#ffd98a"/>
        <path d="M154 248 L186 248 L170 232 Z" fill="#101623"/>
        <g class="beam"><path d="M170 259 L356 196 L356 300 Z" fill="url(#beamGrad)" opacity=".55"/></g>
      </g>
      ${rainStreaks(112, 104, 240, 330, 42)}
    </g>
    <path d="M96 452 L96 190 Q96 84 232 84 Q368 84 368 190 L368 452" fill="none" stroke="#5a3d1c" stroke-width="16"/>
    <line x1="232" y1="92" x2="232" y2="452" stroke="#5a3d1c" stroke-width="10"/>
    <line x1="100" y1="272" x2="364" y2="272" stroke="#5a3d1c" stroke-width="10"/>
    <rect x="82" y="448" width="300" height="18" rx="4" fill="#6b4a24"/>
    <g><rect x="128" y="414" width="34" height="36" rx="4" fill="#7a4a2a"/>
       <path d="M145 414 q-16 -26 -30 -30 M145 414 q2 -30 -8 -44 M145 414 q18 -24 32 -26" stroke="#3f6b3a" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <g><rect x="296" y="420" width="26" height="30" rx="3" fill="#274b63"/>
       <rect x="300" y="408" width="18" height="14" rx="2" fill="#c8a86a"/></g>
  </g>`;
}

function tideChart() {
  const rows = [['LOW', '01:18', '0.4 m'], ['HIGH', '07:42', '4.9 m'], ['LOW', '13:55', '0.6 m'], ['HIGH', '20:07', '4.6 m']];
  let body = '';
  rows.forEach((r, i) => {
    const y = 196 + i * 30;
    if (r[0] === 'HIGH' && i === 1) body += `<rect x="428" y="${y - 20}" width="158" height="27" fill="#c97b1e" opacity=".3"/>`;
    body += `<text x="436" y="${y}" class="chartTxt">${r[0]}</text><text x="492" y="${y}" class="chartTxt" font-weight="bold">${r[1]}</text><text x="548" y="${y}" class="chartTxt">${r[2]}</text>`;
  });
  return `
  <g transform="rotate(-1.6 508 210)">
    <rect x="414" y="92" width="188" height="238" rx="5" fill="url(#parchGrad)" stroke="#a97f3d" stroke-width="3"/>
    <circle cx="508" cy="104" r="7" fill="#8c2f2f" stroke="#5e1d1d" stroke-width="2"/>
    <text x="508" y="140" text-anchor="middle" class="chartTitle">TIDE TABLE</text>
    <text x="508" y="163" text-anchor="middle" class="chartSub">— Gull Rock, tonight —</text>
    <line x1="430" y1="176" x2="586" y2="176" stroke="#a97f3d" stroke-width="2"/>
    ${body}
    <path d="M436 318 q36 -22 72 0 t72 0" stroke="#3d6b8c" stroke-width="3" fill="none"/>
  </g>`;
}

function wallClock(minutes) {
  const hA = ((11 + minutes / 60) % 12) * 30;
  const mA = (47 + minutes) % 60 * 6;
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * Math.PI / 180;
    ticks += `<line x1="${672 + Math.sin(a) * 44}" y1="${168 - Math.cos(a) * 44}" x2="${672 + Math.sin(a) * 52}" y2="${168 - Math.cos(a) * 52}" stroke="#43300f" stroke-width="4"/>`;
  }
  return `
  <g>
    <rect x="646" y="222" width="52" height="96" rx="8" fill="#4a3018" stroke="#33200e" stroke-width="3"/>
    <line x1="672" y1="238" x2="672" y2="292" stroke="#c8a86a" stroke-width="3" class="pendulum"/>
    <circle cx="672" cy="300" r="13" fill="url(#brassGrad)" stroke="#8a5f1c" stroke-width="2"/>
    <circle cx="672" cy="168" r="66" fill="#5a3d1c"/>
    <circle cx="672" cy="168" r="56" fill="#f4e3ba"/>
    ${ticks}
    <line x1="672" y1="168" x2="${672 + Math.sin(hA * Math.PI / 180) * 30}" y2="${168 - Math.cos(hA * Math.PI / 180) * 30}" stroke="#33240c" stroke-width="7" stroke-linecap="round"/>
    <line x1="672" y1="168" x2="${672 + Math.sin(mA * Math.PI / 180) * 46}" y2="${168 - Math.cos(mA * Math.PI / 180) * 46}" stroke="#33240c" stroke-width="4" stroke-linecap="round"/>
    <circle cx="672" cy="168" r="6" fill="#8a5f1c"/>
    <text x="672" y="118" text-anchor="middle" class="clockBrand">GULL ROCK</text>
  </g>`;
}

function shelfAndJars() {
  const jar = (x, y, w, h, c) => `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="6" fill="${c}" opacity=".92"/>
    <rect x="${x + 3}" y="${y - h - 8}" width="${w - 6}" height="10" rx="3" fill="#8a6a33"/>
    <rect x="${x + 5}" y="${y - h + 12}" width="${w - 10}" height="${h - 24}" rx="4" fill="#ffffff" opacity=".14"/></g>`;
  const book = (x, y, w, h, c, lean = 0) => `<g transform="rotate(${lean} ${x + w / 2} ${y})"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="${c}"/>
    <rect x="${x + 3}" y="${y - h + 8}" width="${w - 6}" height="4" fill="#e8d3a3" opacity=".7"/>
    <rect x="${x + 3}" y="${y - 16}" width="${w - 6}" height="4" fill="#e8d3a3" opacity=".7"/></g>`;
  return `
  <g>
    <rect x="762" y="150" width="238" height="14" rx="3" fill="#5a3d1c"/>
    ${jar(778, 150, 34, 58, '#3d6b8c')}${jar(820, 150, 28, 44, '#7a8c3d')}${jar(856, 150, 38, 66, '#8c5a2f')}
    ${book(912, 150, 24, 74, '#6b2f3a')}${book(938, 150, 20, 66, '#274b63')}${book(960, 150, 26, 78, '#3f5a34', 7)}
    <rect x="762" y="262" width="238" height="14" rx="3" fill="#5a3d1c"/>
    ${book(776, 262, 22, 68, '#54406b')}${book(800, 262, 26, 76, '#8c2f2f')}${book(828, 262, 20, 62, '#2f5a5e')}
    ${jar(866, 262, 40, 52, '#a9762f')}
    <g><circle cx="952" cy="226" r="30" fill="none" stroke="url(#brassGrad)" stroke-width="9"/>
       <path d="M952 196 L952 214 M952 238 L952 256 M922 226 L940 226 M964 226 L982 226" stroke="#c8a86a" stroke-width="6"/>
       <circle cx="952" cy="226" r="7" fill="#c8a86a"/></g>
  </g>`;
}

function deskArea(s) {
  const lamp = s.hasLamp ? '' : `
    <g class="flicker">
      <ellipse cx="706" cy="392" rx="86" ry="66" fill="url(#lampGlow)"/>
      <path d="M688 438 L724 438 L716 404 L696 404 Z" fill="#7a4a21"/>
      <path d="M694 404 Q706 356 718 404 Z" fill="#ffd98a" opacity=".92"/>
      <path d="M701 404 Q706 378 711 404 Z" fill="#fff3cf"/>
      <rect x="684" y="438" width="44" height="9" rx="4" fill="#5a3d1c"/>
      <path d="M718 412 q22 4 16 26" stroke="#7a4a21" stroke-width="5" fill="none"/>
    </g>`;
  const drawerFront = s.drawerOpen ? `
      <rect x="470" y="486" width="170" height="58" rx="5" fill="#241608"/>
      <rect x="486" y="500" width="120" height="30" rx="3" fill="#e3cb96" transform="rotate(-3 546 515)"/>
      <text x="546" y="520" text-anchor="middle" class="drawerNote">almanac page</text>
      <rect x="458" y="540" width="194" height="16" rx="4" fill="#6b4a24"/>`
    : `
      <rect x="470" y="486" width="170" height="58" rx="5" fill="#5f4020" stroke="#3a2612" stroke-width="3"/>
      <rect x="484" y="498" width="142" height="34" rx="4" fill="none" stroke="#3a2612" stroke-width="2"/>
      <circle cx="555" cy="515" r="10" fill="url(#brassGrad)" stroke="#8a5f1c" stroke-width="2"/>
      <circle cx="555" cy="512" r="3.4" fill="#33240c"/><rect x="553" y="512" width="4" height="8" fill="#33240c"/>`;
  return `
  <g>
    <rect x="392" y="446" width="392" height="20" rx="5" fill="#6b4a24"/>
    <rect x="404" y="466" width="368" height="128" fill="#4f3519"/>
    <rect x="404" y="466" width="368" height="128" fill="none" stroke="#33200e" stroke-width="4"/>
    ${drawerFront}
    <rect x="660" y="486" width="92" height="58" rx="5" fill="#5f4020" stroke="#3a2612" stroke-width="3"/>
    <circle cx="706" cy="515" r="8" fill="url(#brassGrad)"/>
    <rect x="660" y="556" width="92" height="28" rx="4" fill="#54391b"/>
    <g>
      <path d="M452 446 L560 372 L574 388 L478 446 Z" fill="url(#brassGrad)"/>
      <path d="M548 378 L586 352 L598 368 L562 392 Z" fill="#8a5f1c"/>
      <ellipse cx="592" cy="360" rx="10" ry="14" transform="rotate(38 592 360)" fill="#274b63" stroke="#c8a86a" stroke-width="3"/>
      <path d="M486 446 L462 520 M500 446 L516 520 M493 446 L493 520" stroke="#3a2612" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g transform="rotate(-4 616 436)">
      <rect x="566" y="414" width="104" height="34" rx="4" fill="#6b2f3a"/>
      <rect x="574" y="420" width="88" height="22" rx="2" fill="#f4e3ba"/>
      <path d="M582 428 h72 M582 436 h56" stroke="#8a6a33" stroke-width="2.4"/>
    </g>
    <g><rect x="416" y="420" width="30" height="26" rx="4" fill="#274b63"/>
       <path d="M446 426 q16 4 0 14" stroke="#274b63" stroke-width="5" fill="none"/>
       <path class="steam" d="M426 414 q4 -10 0 -18 M438 414 q4 -10 0 -18" stroke="#cfd8e6" stroke-width="3" fill="none" opacity=".65"/></g>
    ${lamp}
    <g><rect x="330" y="470" width="54" height="124" rx="8" fill="#2c2c34"/>
       <rect x="340" y="486" width="34" height="44" rx="5" fill="#17171e"/>
       <path d="M346 522 q11 -26 22 0 q-11 8 -22 0" fill="#e8722a" class="flicker"/>
       <rect x="348" y="416" width="18" height="58" fill="#3a3a44"/>
       <ellipse cx="357" cy="466" rx="24" ry="7" fill="#3a3a44"/>
       <g><path d="M338 452 q-6 -20 12 -24 l22 0 q16 4 12 24 Z" fill="#54406b"/>
          <path d="M384 438 q18 -8 22 4" stroke="#54406b" stroke-width="6" fill="none"/>
          <path class="steam" d="M362 420 q4 -10 0 -18" stroke="#cfd8e6" stroke-width="3" fill="none" opacity=".6"/></g>
    </g>
  </g>`;
}

function safeBox(s) {
  const dial = `
    <circle cx="884" cy="452" r="46" fill="#22262e" stroke="#c8a86a" stroke-width="5"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const a = i * 36 * Math.PI / 180;
      return `<text x="${884 + Math.sin(a) * 34}" y="${452 - Math.cos(a) * 34 + 6}" text-anchor="middle" class="dialNum">${i}</text>`;
    }).join('')}
    <circle cx="884" cy="452" r="15" fill="url(#brassGrad)" stroke="#8a5f1c" stroke-width="2"/>
    <path d="M884 400 l7 14 h-14 Z" fill="#ffcf6e"/>`;
  if (s.safeOpen) {
    return `
    <g>
      <rect x="806" y="368" width="156" height="196" rx="12" fill="#1c1f26" stroke="#454b57" stroke-width="5"/>
      <rect x="822" y="384" width="124" height="164" rx="8" fill="#0d0f14"/>
      <rect x="838" y="420" width="92" height="16" rx="4" fill="#3a3f4a"/>
      <rect x="838" y="492" width="92" height="16" rx="4" fill="#3a3f4a"/>
      ${s.hasCrank ? '' : `<g><circle cx="884" cy="470" r="17" fill="none" stroke="url(#brassGrad)" stroke-width="8"/>
        <line x1="884" y1="470" x2="912" y2="446" stroke="#c8a86a" stroke-width="8" stroke-linecap="round"/>
        <circle cx="916" cy="442" r="9" fill="#7a4a21"/></g>`}
      <g transform="rotate(-24 962 466)">
        <rect x="962" y="368" width="118" height="196" rx="12" fill="#262b34" stroke="#454b57" stroke-width="5"/>
        ${dial.replaceAll('884', '1021')}
      </g>
      <text x="884" y="592" text-anchor="middle" class="plateTxt">THE SAFE</text>
    </g>`;
  }
  return `
  <g>
    <rect x="806" y="368" width="156" height="196" rx="12" fill="#262b34" stroke="#454b57" stroke-width="5"/>
    <rect x="822" y="384" width="124" height="164" rx="8" fill="none" stroke="#171a20" stroke-width="4"/>
    ${dial}
    <rect x="852" y="516" width="64" height="15" rx="7" fill="#171a20"/>
    <circle cx="836" cy="398" r="6" fill="#c8a86a"/><circle cx="932" cy="398" r="6" fill="#c8a86a"/>
    <circle cx="836" cy="534" r="6" fill="#c8a86a"/><circle cx="932" cy="534" r="6" fill="#c8a86a"/>
    <text x="884" y="592" text-anchor="middle" class="plateTxt">THE SAFE</text>
  </g>`;
}

function doorAndSignal(s) {
  const plate = (y, done, label) => `
    <g>
      <rect x="1052" y="${y}" width="128" height="44" rx="8" fill="${done ? '#3d2c12' : '#2c2c34'}" stroke="${done ? '#ffcf6e' : '#6a7280'}" stroke-width="3"/>
      <circle cx="1076" cy="${y + 22}" r="12" fill="${done ? 'url(#brassGrad)' : '#17171e'}" stroke="#c8a86a" stroke-width="2.5"/>
      ${done ? `<path d="M1070 ${y + 22} l4.5 4.5 l8 -9" stroke="#33240c" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
             : `<circle cx="1076" cy="${y + 19}" r="3.6" fill="#c8a86a"/><rect x="1074" y="${y + 19}" width="4" height="9" fill="#c8a86a"/>`}
      <text x="1098" y="${y + 29}" class="lockTxt">${label}</text>
    </g>`;
  const doorBody = s.doorOpen ? `
      <rect x="1032" y="108" width="196" height="492" fill="url(#dawnGrad)"/>
      <circle cx="1130" cy="470" r="52" fill="#ffe9a8"/>
      <path d="M1032 520 Q1100 486 1160 512 T1228 506 L1228 600 L1032 600 Z" fill="#2e4a63"/>
      <path d="M1046 548 q16 -9 32 0 M1120 566 q16 -9 32 0" stroke="#bcd6ea" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <g transform="rotate(14 1032 354)">
        <rect x="1032" y="108" width="58" height="492" fill="#4f3519" stroke="#33200e" stroke-width="4"/>
        <rect x="1044" y="140" width="34" height="150" fill="none" stroke="#33200e" stroke-width="3"/>
        <rect x="1044" y="330" width="34" height="150" fill="none" stroke="#33200e" stroke-width="3"/>
      </g>
      <path d="M1032 600 L1228 600 L1280 658 L980 658 Z" fill="#ffdf9e" opacity=".28"/>`
    : `
      <rect x="1032" y="108" width="196" height="492" fill="#4f3519"/>
      ${[0, 1, 2, 3].map(i => `<line x1="${1072 + i * 44}" y1="112" x2="${1072 + i * 44}" y2="596" stroke="#3a2612" stroke-width="4"/>`).join('')}
      <rect x="1052" y="140" width="156" height="120" fill="none" stroke="#33200e" stroke-width="5"/>
      <rect x="1052" y="496" width="156" height="74" fill="none" stroke="#33200e" stroke-width="5"/>
      <rect x="1086" y="292" width="88" height="34" rx="6" fill="#2c2c34" stroke="#c8a86a" stroke-width="2.5"/>
      <text x="1130" y="315" text-anchor="middle" class="plateTxt">KEEPER</text>
      ${plate(338, s.drawerOpen, 'DRAWER')}
      ${plate(390, s.safeOpen, 'SAFE')}
      ${plate(442, s.signalDone, 'SIGNAL')}
      <circle cx="1206" cy="368" r="13" fill="url(#brassGrad)" stroke="#8a5f1c" stroke-width="3"/>`;
  const signal = `
    <g>
      <rect x="966" y="300" width="56" height="118" rx="9" fill="#262b34" stroke="#c8a86a" stroke-width="3"/>
      <circle cx="994" cy="332" r="17" fill="${s.signalDone ? '#ffd98a' : '#3a3f4a'}" stroke="#c8a86a" stroke-width="3" class="${s.signalFlash ? 'signalFlash' : ''}"/>
      ${s.crankFitted
        ? `<circle cx="994" cy="384" r="14" fill="none" stroke="url(#brassGrad)" stroke-width="6"/>
           <line x1="994" y1="384" x2="1016" y2="364" stroke="#c8a86a" stroke-width="6" stroke-linecap="round"/>
           <circle cx="1019" cy="361" r="7" fill="#7a4a21"/>`
        : `<circle cx="994" cy="384" r="10" fill="#171a20" stroke="#6a7280" stroke-width="3"/>
           <path d="M988 384 h12 M994 378 v12" stroke="#6a7280" stroke-width="3"/>`}
      <text x="994" y="440" text-anchor="middle" class="plateTxt">SIGNAL</text>
    </g>`;
  return `<g>
    <rect x="1020" y="96" width="220" height="516" rx="10" fill="#3a2612"/>
    ${doorBody}
    ${signal}
  </g>`;
}

function cornerAndCat(s) {
  const glint = s.cornerLit && !s.hasKey ? `
    <ellipse cx="128" cy="560" rx="120" ry="86" fill="url(#lampGlow)"/>
    <g transform="rotate(24 128 566)">
      <circle cx="112" cy="566" r="13" fill="none" stroke="#ffcf6e" stroke-width="7"/>
      <rect x="122" y="562" width="42" height="8" rx="4" fill="#ffcf6e"/>
      <rect x="150" y="570" width="8" height="13" fill="#ffcf6e"/>
      <rect x="162" y="570" width="8" height="10" fill="#ffcf6e"/>
    </g>` : '';
  const dark = s.cornerLit ? '' : `<path d="M0 380 L210 380 L240 658 L0 658 Z" fill="#06080f" opacity=".55"/>`;
  return `
  <g>
    <line x1="86" y1="300" x2="86" y2="596" stroke="#3a2612" stroke-width="11" stroke-linecap="round"/>
    <path d="M86 318 q-38 -6 -44 -34 M86 318 q38 -6 44 -34 M86 352 q-30 -2 -38 -26" stroke="#3a2612" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M40 292 q-14 96 8 168 l34 0 q10 -84 -4 -168 Z" fill="#33415e"/>
    <path d="M40 292 q20 -16 38 0 l-4 22 q-15 -10 -30 0 Z" fill="#27334a"/>
    <path d="M118 300 q22 60 14 128 l-30 0 q-8 -70 2 -128 Z" fill="#5e3340"/>
    <ellipse cx="86" cy="604" rx="52" ry="12" fill="#33200e"/>
    ${dark}${glint}
    <ellipse cx="560" cy="612" rx="215" ry="38" fill="#6b2f3a"/>
    <ellipse cx="560" cy="612" rx="188" ry="30" fill="none" stroke="#c8a86a" stroke-width="3" stroke-dasharray="10 7"/>
    <ellipse cx="560" cy="612" rx="120" ry="18" fill="none" stroke="#a9762f" stroke-width="2.4"/>
    <g class="catBreath">
      <ellipse cx="668" cy="606" rx="46" ry="19" fill="#22262e"/>
      <circle cx="632" cy="598" r="16" fill="#22262e"/>
      <path d="M622 586 l-3 -13 l12 7 M640 584 l4 -12 l9 10" fill="#22262e"/>
      <path d="M706 612 q34 4 30 -16" stroke="#22262e" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M624 598 q5 3 10 0" stroke="#8a93a5" stroke-width="2.4" fill="none"/>
    </g>
  </g>`;
}

function hangingLamp() {
  return `
  <g>
    <ellipse cx="640" cy="120" rx="330" ry="210" fill="url(#lampGlow)" opacity=".8"/>
    <line x1="640" y1="0" x2="640" y2="52" stroke="#33200e" stroke-width="5"/>
    <path d="M606 92 L674 92 L656 52 L624 52 Z" fill="#7a4a21"/>
    <path d="M622 92 Q640 128 658 92 Z" fill="#ffd98a" class="flicker"/>
    <ellipse cx="640" cy="96" rx="17" ry="9" fill="#fff3cf" class="flicker"/>
  </g>`;
}

export function roomSvg(s) {
  return `<svg viewBox="0 0 1280 658" role="img" aria-label="A storm-lit lighthouse keeper's cottage: window, tide chart, clock, desk, safe and a three-lock door">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d2c4a"/><stop offset=".62" stop-color="#16233d"/><stop offset="1" stop-color="#101c33"/>
    </linearGradient>
    <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="lampGlow">
      <stop offset="0" stop-color="#ffcf6e" stop-opacity=".5"/><stop offset=".55" stop-color="#ff9d3c" stop-opacity=".18"/>
      <stop offset="1" stop-color="#ff9d3c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe1a0"/><stop offset=".5" stop-color="#c9973f"/><stop offset="1" stop-color="#8a5f1c"/>
    </linearGradient>
    <linearGradient id="parchGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4e3ba"/><stop offset="1" stop-color="#e0c48c"/>
    </linearGradient>
    <linearGradient id="dawnGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7c873"/><stop offset=".55" stop-color="#f2a65e"/><stop offset="1" stop-color="#7d9db8"/>
    </linearGradient>
    <style>
      .rain { stroke: #a9c4de; stroke-width: 2.2; opacity: .5; animation: rainFall .9s linear infinite; }
      @keyframes rainFall { from { transform: translateY(-16px); } to { transform: translateY(20px); } }
      .beam { transform-origin: 170px 259px; animation: beamSweep 9s ease-in-out infinite alternate; }
      @keyframes beamSweep { from { transform: rotate(-7deg); } to { transform: rotate(9deg); } }
      .flicker { animation: flick 2.6s ease-in-out infinite; }
      @keyframes flick { 0%,100% { opacity: 1; } 42% { opacity: .82; } 58% { opacity: .95; } 74% { opacity: .86; } }
      .steam { animation: steamUp 3s ease-in-out infinite; }
      @keyframes steamUp { 0%,100% { opacity: .25; transform: translateY(2px); } 50% { opacity: .7; transform: translateY(-3px); } }
      .pendulum { transform-origin: 672px 238px; animation: swing 2s ease-in-out infinite alternate; }
      @keyframes swing { from { transform: rotate(9deg); } to { transform: rotate(-9deg); } }
      .catBreath { transform-origin: 668px 606px; animation: breath 3.4s ease-in-out infinite; }
      @keyframes breath { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(1.045); } }
      .signalFlash { animation: sigFlash .5s ease-in-out 6 alternate; }
      @keyframes sigFlash { from { fill: #3a3f4a; } to { fill: #ffe9a8; } }
      .chartTitle { font: bold 25px Georgia, serif; fill: #5a3d12; letter-spacing: 3px; }
      .chartSub { font: italic 15px Georgia, serif; fill: #7a5a24; }
      .chartTxt { font: 19px Georgia, serif; fill: #43300f; }
      .clockBrand { font: bold 12px Georgia, serif; fill: #7a5a24; letter-spacing: 2px; }
      .dialNum { font: bold 17px Georgia, serif; fill: #e8d3a3; }
      .plateTxt { font: bold 15px Georgia, serif; fill: #c8a86a; letter-spacing: 3px; }
      .lockTxt { font: bold 16px Georgia, serif; fill: #e8d3a3; letter-spacing: 2px; }
      .drawerNote { font: italic 15px Georgia, serif; fill: #7a5a24; }
    </style>
  </defs>
  <rect x="0" y="0" width="1280" height="658" fill="#35323e"/>
  ${stoneWall()}
  ${floorBoards()}
  ${windowScene()}
  ${tideChart()}
  ${wallClock(s.clockMinutes || 0)}
  ${shelfAndJars()}
  ${deskArea(s)}
  ${safeBox(s)}
  ${doorAndSignal(s)}
  ${cornerAndCat(s)}
  ${hangingLamp()}
  <rect x="0" y="0" width="1280" height="658" fill="url(#lampGlow)" opacity=".35" pointer-events="none"/>
</svg>`;
}

export function itemIcon(id) {
  const icons = {
    lamp: `<svg viewBox="0 0 48 48"><path d="M16 40 L32 40 L29 28 L19 28 Z" fill="#a9762f"/>
      <path d="M19 28 Q24 8 29 28 Z" fill="#ffd98a"/><path d="M22 28 Q24 17 26 28 Z" fill="#fff3cf"/>
      <rect x="13" y="40" width="22" height="4" rx="2" fill="#7a4a21"/></svg>`,
    key: `<svg viewBox="0 0 48 48"><circle cx="15" cy="24" r="9" fill="none" stroke="#ffcf6e" stroke-width="5"/>
      <rect x="22" y="21" width="20" height="6" rx="3" fill="#ffcf6e"/>
      <rect x="34" y="27" width="5" height="9" fill="#ffcf6e"/><rect x="41" y="27" width="5" height="7" fill="#ffcf6e"/></svg>`,
    almanac: `<svg viewBox="0 0 48 48"><rect x="10" y="7" width="28" height="36" rx="3" fill="#f4e3ba" transform="rotate(-4 24 25)"/>
      <path d="M16 17 h17 M16 24 h17 M16 31 h11" stroke="#a97f3d" stroke-width="2.6"/>
      <circle cx="24" cy="12" r="3" fill="#8c2f2f"/></svg>`,
    crank: `<svg viewBox="0 0 48 48"><circle cx="19" cy="29" r="11" fill="none" stroke="#c8a86a" stroke-width="6"/>
      <line x1="19" y1="29" x2="36" y2="14" stroke="#c8a86a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="39" cy="11" r="6" fill="#7a4a21"/></svg>`,
  };
  return icons[id] || '';
}

export function dialSvg(value) {
  let nums = '';
  for (let i = 0; i < 10; i++) {
    const a = i * 36;
    const rad = a * Math.PI / 180;
    nums += `<text x="${130 + Math.sin(rad) * 92}" y="${130 - Math.cos(rad) * 92 + 10}" text-anchor="middle"
      font-family="Georgia, serif" font-size="30" font-weight="bold"
      fill="${i === value ? '#ffcf6e' : '#a98f5f'}">${i}</text>`;
  }
  return `<svg viewBox="0 0 260 260" width="260" height="260" role="img" aria-label="Safe dial showing ${value}">
    <circle cx="130" cy="130" r="124" fill="#22262e" stroke="#c8a86a" stroke-width="6"/>
    <circle cx="130" cy="130" r="104" fill="none" stroke="#454b57" stroke-width="3"/>
    <g style="transform: rotate(${-value * 36}deg); transform-origin: 130px 130px; transition: transform .35s cubic-bezier(.3,1.4,.5,1)">
      ${nums}
      ${Array.from({ length: 40 }, (_, i) => {
        const a = i * 9 * Math.PI / 180;
        const r1 = i % 4 === 0 ? 104 : 110;
        return `<line x1="${130 + Math.sin(a) * r1}" y1="${130 - Math.cos(a) * r1}" x2="${130 + Math.sin(a) * 116}" y2="${130 - Math.cos(a) * 116}" stroke="#6a7280" stroke-width="2.4"/>`;
      }).join('')}
    </g>
    <circle cx="130" cy="130" r="34" fill="#c9973f" stroke="#8a5f1c" stroke-width="4"/>
    <circle cx="130" cy="130" r="20" fill="#8a5f1c"/>
    <path d="M130 2 l11 22 h-22 Z" fill="#ffcf6e"/>
  </svg>`;
}
