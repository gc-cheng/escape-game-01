// main.js — wiring for The Lantern Keeper's Last Shift: renders the room
// from puzzle state, lays clickable hotspots over it, runs the satchel,
// the close-up modals (tide chart, almanac, safe dial, signal levers),
// the timer, hints, keyboard play and the ?shot= staging for screenshots.

import { roomSvg, itemIcon, dialSvg } from './art.js';
import { freshState, locksDone, objective, nextHint, gradeFor, gradeLine, ITEMS, SAFE_COMBINATION, SIGNAL_PATTERN } from './puzzles.js';
import { ensureAudio, startStorm, calmStorm, setMuted, isMuted, sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const sceneEl = $('scene'), toastEl = $('toast'), modalEl = $('modal'), cardEl = $('modalCard');
let s = freshState();
let toastTimer = null;
let hintReadyAt = 0;
let dialValue = 0;
let dialEntered = [];
let leverState = ['short', 'short', 'short'];

const LOCK_LABELS = ['Drawer', 'Safe', 'Signal'];

/* ---------------- rendering ---------------- */

function renderLocks() {
  const done = [s.drawerOpen, s.safeOpen, s.signalDone];
  $('locks').innerHTML = LOCK_LABELS.map((label, i) =>
    `<span class="lockpip ${done[i] ? 'done' : ''}"><span class="dot"></span>${label}${done[i] ? ' ✓' : ''}</span>`).join('');
}

function renderInventory() {
  const slots = [];
  for (let i = 0; i < 5; i++) {
    const id = s.inventory[i];
    slots.push(`<div class="invslot">${id
      ? `<button class="invitem ${s.selected === id ? 'selected' : ''}" data-item="${id}"
           title="${ITEMS[id].name} — click to select, click again to examine">
           ${itemIcon(id)}<span>${ITEMS[id].name}</span></button>`
      : ''}</div>`);
  }
  $('invslots').innerHTML = slots.join('');
  $('invslots').querySelectorAll('.invitem').forEach((btn) => {
    btn.addEventListener('click', () => onItemClick(btn.dataset.item));
  });
  $('objectiveText').textContent = objective(s);
}

const HOTSPOTS = [
  { id: 'window',   x: 96,   y: 84,  w: 272, h: 330, label: 'Storm window' },
  { id: 'chart',    x: 410,  y: 88,  w: 196, h: 246, label: 'Tide chart' },
  { id: 'clock',    x: 602,  y: 98,  w: 140, h: 224, label: 'Wall clock' },
  { id: 'shelf',    x: 758,  y: 66,  w: 246, h: 214, label: 'Shelves' },
  { id: 'telescope',x: 428,  y: 336, w: 196, h: 118, label: 'Brass telescope' },
  { id: 'logbook',  x: 558,  y: 404, w: 122, h: 48,  label: 'Keeper’s logbook' },
  { id: 'lamp',     x: 656,  y: 346, w: 116, h: 104, label: 'Oil lamp', when: () => !s.hasLamp },
  { id: 'drawer',   x: 454,  y: 476, w: 202, h: 78,  label: 'Desk drawer' },
  { id: 'stove',    x: 320,  y: 406, w: 100, h: 196, label: 'Stove & kettle' },
  { id: 'safe',     x: 798,  y: 360, w: 176, h: 212, label: 'The safe' },
  { id: 'signal',   x: 958,  y: 292, w: 72,  h: 156, label: 'Signal box' },
  { id: 'door',     x: 1030, y: 104, w: 200, h: 500, label: 'The barred door' },
  { id: 'corner',   x: 2,    y: 264, w: 224, h: 394, label: 'Dark corner' },
  { id: 'key',      x: 76,   y: 522, w: 118, h: 84,  label: 'A brass key!', glint: true,
    when: () => s.cornerLit && !s.hasKey },
  { id: 'cat',      x: 586,  y: 572, w: 180, h: 56,  label: 'Mackerel, asleep' },
];

function renderScene() {
  sceneEl.innerHTML = roomSvg(s);
  for (const h of HOTSPOTS) {
    if (h.when && !h.when()) continue;
    const b = document.createElement('button');
    b.className = 'hotspot';
    b.dataset.hotspot = h.id;
    b.dataset.label = h.id === 'corner' && s.cornerLit ? 'Coat stand' : h.label;
    b.setAttribute('aria-label', b.dataset.label);
    b.style.cssText = `left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px`;
    if (h.glint) b.innerHTML = '<span class="glint" style="left:44px;top:26px"></span>';
    b.addEventListener('click', () => onHotspot(h.id));
    sceneEl.appendChild(b);
  }
  renderLocks();
  renderInventory();
}

function toast(html, ms = 5200) {
  toastEl.innerHTML = html;
  clearTimeout(toastTimer);
  if (ms > 0) toastTimer = setTimeout(() => { toastEl.innerHTML = ''; }, ms);
}

function say(html) { toast(html); }

/* ---------------- modals ---------------- */

function showModal(html) {
  cardEl.innerHTML = html;
  cardEl.classList.remove('shake');
  modalEl.hidden = false;
  const first = cardEl.querySelector('button:not(.closebtn)') || cardEl.querySelector('.closebtn');
  if (first) first.focus();
}
function closeModal() { modalEl.hidden = true; cardEl.innerHTML = ''; }
function modalOpen() { return !modalEl.hidden; }
const closeBtn = '<button class="closebtn" data-close aria-label="Close">✕</button>';
cardEl.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { sfx.click(); closeModal(); } });
modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });

function showTitle() {
  showModal(`
    <div class="sub">Gull Rock Lighthouse · the storm of the decade</div>
    <h2>The Lantern Keeper's<br>Last Shift</h2>
    <p style="max-width:620px;margin:10px auto 0">Midnight. The relief boat is due at dawn, but the
    storm has slammed the cottage door and its three old locks have fallen shut —
    <b>drawer, safe and signal</b>. Everything you need is in this one room:
    a lamp, a tide chart, and whatever the keeper hid from himself.</p>
    <p style="max-width:620px;margin:10px auto 0">Click things to examine them. Take what glints.
    Select an item in your satchel, then click where it belongs.</p>
    <button class="bigbtn" id="beginBtn">Begin the shift</button>
    <button class="bigbtn" id="howBtn" style="background:linear-gradient(180deg,#8a93a5,#5a6478);border-color:#3a4256;color:#eef2f8">How to play</button>`);
  $('beginBtn').addEventListener('click', beginGame);
  $('howBtn').addEventListener('click', showHelp);
}

function showHelp() {
  showModal(`${closeBtn}
    <div class="sub">How to play</div>
    <h2>One room, three locks</h2>
    <p style="text-align:left;max-width:600px;margin:8px auto">
    • <b>Click</b> anything that catches your eye — hotspots glow and name themselves.<br>
    • <b>Take</b> useful things; they land in your satchel along the bottom.<br>
    • <b>Select</b> a satchel item, then click where it should be used. Click it again to examine it.<br>
    • Read everything: the clue you need is always in plain sight.<br>
    • <b>Hint</b> (or H) nudges you, gently first. Hints cost grade, not progress.<br>
    • Keyboard: Tab walks the room, Enter clicks, Esc closes a close-up, M mutes.</p>
    <button class="bigbtn" data-close>Back to the storm</button>`);
}

function beginGame() {
  ensureAudio(); startStorm();
  s.started = true;
  s.startedAt = Date.now();
  closeModal();
  renderScene();
  say('The door is barred by <b>three locks</b>. First: light. Take the <b>oil lamp</b> from the desk.');
  scheduleThunder();
}

function showTideChart() {
  sfx.paper();
  showModal(`${closeBtn}
    <div class="parchment" style="width:560px">
      <h3>TIDE TABLE</h3>
      <p style="text-align:center;font-style:italic;margin-bottom:10px">Gull Rock — tonight, by the keeper's own hand</p>
      <table>
        <tr><th></th><th>Time</th><th>Height</th></tr>
        <tr><td>Low water</td><td>01:18</td><td>0.4 m</td></tr>
        <tr class="hl"><td>High water</td><td>07:42</td><td>4.9 m</td></tr>
        <tr><td>Low water</td><td>13:55</td><td>0.6 m</td></tr>
        <tr><td>High water</td><td>20:07</td><td>4.6 m</td></tr>
      </table>
      <p style="margin-top:12px;font-style:italic">“When the tide turns at its highest, the whole rock
      holds its breath.” — underlined twice, in pencil.</p>
    </div>`);
}

function showAlmanac() {
  sfx.paper();
  showModal(`${closeBtn}
    <div class="parchment" style="width:580px">
      <h3>FROM THE KEEPER'S ALMANAC</h3>
      <p>Three locks keep this door, and I have hidden each answer from my own forgetfulness:</p>
      <p style="margin-top:10px">— The <b>drawer</b> key sleeps where the lamplight rarely goes.<br>
      — The <b>safe</b> keeps the hour the tide turns.<br>
      — The <b>signal</b> that calls the relief boat is the old one:</p>
      <div style="display:flex;gap:14px;justify-content:center;margin:16px 0 6px;align-items:center">
        <span style="display:inline-block;width:120px;height:22px;border-radius:11px;background:#c97b1e"></span>
        <span style="display:inline-block;width:44px;height:22px;border-radius:11px;background:#c97b1e"></span>
        <span style="display:inline-block;width:120px;height:22px;border-radius:11px;background:#c97b1e"></span>
      </div>
      <p style="text-align:center;letter-spacing:.24em;font-weight:bold">LONG · SHORT · LONG</p>
      <p style="margin-top:10px;font-style:italic">Set the levers so, fit the crank, and pull.
      She will answer. She always answers.</p>
    </div>`);
}

function showLogbook() {
  sfx.paper();
  showModal(`${closeBtn}
    <div class="parchment" style="width:560px">
      <h3>KEEPER'S LOG</h3>
      <p><b>23:10</b> — Wind backing nor'west. Sea like a kicked beehive.</p>
      <p style="margin-top:8px"><b>23:40</b> — Mackerel asleep on the rug. Useless cat. Warm feet, though.</p>
      <p style="margin-top:8px"><b>23:58</b> — Door slammed itself and all three locks fell to.
      Last shift, and the cottage is playing one final trick. Lamp, chart, almanac — the usual
      trail. I hid the answers from myself years ago; tonight I get to be surprised by me.</p>
    </div>`);
}

function showTelescope() {
  sfx.click();
  const answered = s.signalDone;
  showModal(`${closeBtn}
    <div class="sub">Through the brass telescope</div>
    <svg viewBox="0 0 520 320" width="520" height="320" style="border-radius:50%/46%;margin-top:8px">
      <rect width="520" height="320" fill="#101c33"/>
      <circle cx="420" cy="64" r="24" fill="#e8ecf4"/>
      <path d="M0 226 Q90 202 180 222 T360 218 T520 224 L520 320 L0 320 Z" fill="#14263f"/>
      <path d="M0 262 Q110 240 220 258 T520 256 L520 320 L0 320 Z" fill="#0e1c30"/>
      <g><path d="M196 238 L330 238 L306 264 L220 264 Z" fill="#0a0f1c"/>
         <rect x="252" y="196" width="10" height="44" fill="#0a0f1c"/>
         <path d="M262 198 L306 232 L262 232 Z" fill="#1d2c4a"/>
         <circle cx="238" cy="228" r="5" fill="#ffd98a"/>
         ${answered ? '<circle cx="288" cy="222" r="7" fill="#ffe9a8"/><circle cx="288" cy="222" r="16" fill="#ffe9a8" opacity=".3"/>' : ''}
      </g>
      <path d="M60 248 q16 -9 32 0 M380 276 q16 -9 32 0" stroke="#7fa6c9" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    </svg>
    <p style="max-width:520px;margin:8px auto 0">${answered
      ? 'There she is — the relief boat, answering your signal, lantern swinging. <b>She saw it.</b>'
      : 'The relief boat rides at anchor beyond the rocks, lantern dark, waiting for a signal that has not come.'}</p>`);
}

/* ---------------- safe dial ---------------- */

function showSafeDial() {
  dialEntered = [];
  dialValue = 0;
  renderDialModal();
}

function renderDialModal() {
  const slots = [0, 1, 2].map((i) => {
    const v = dialEntered[i];
    const cls = v !== undefined ? 'filled' : (i === dialEntered.length ? 'next' : '');
    return `<div class="slot ${cls}">${v !== undefined ? v : '·'}</div>`;
  }).join('');
  showModal(`${closeBtn}
    <div class="sub">The safe · three numbers</div>
    <h2>“The hour the tide turns”</h2>
    <div class="dialwrap">
      <button class="dialbtn" id="dialDown" aria-label="Turn dial down">◀</button>
      <div id="dialArt">${dialSvg(dialValue)}</div>
      <button class="dialbtn" id="dialUp" aria-label="Turn dial up">▶</button>
    </div>
    <div class="slots">${slots}</div>
    <p style="margin-top:8px">Turn the dial, then <b>SET</b> each number. Arrow keys work too.</p>
    <button class="bigbtn" id="dialSet">Set ${dialValue}</button>
    <button class="bigbtn" id="dialClear" style="background:linear-gradient(180deg,#8a93a5,#5a6478);border-color:#3a4256;color:#eef2f8">Clear</button>`);
  $('dialUp').addEventListener('click', () => turnDial(1));
  $('dialDown').addEventListener('click', () => turnDial(-1));
  $('dialSet').addEventListener('click', setDialDigit);
  $('dialClear').addEventListener('click', () => { dialEntered = []; sfx.click(); renderDialModal(); });
}

function turnDial(d) {
  dialValue = (dialValue + d + 10) % 10;
  sfx.dialTurn();
  $('dialArt').innerHTML = dialSvg(dialValue);
  $('dialSet').textContent = `Set ${dialValue}`;
}

function setDialDigit() {
  dialEntered.push(dialValue);
  sfx.dialSet();
  if (dialEntered.length < 3) { renderDialModal(); return; }
  if (dialEntered.join('') === SAFE_COMBINATION.join('')) {
    s.safeOpen = true;
    s.hintLevel = 0;
    sfx.unlock();
    closeModal();
    renderScene();
    say('Seven… four… two. The safe sighs open — <b>lock two</b>. Inside: an iron <b>crank handle</b>.');
  } else {
    sfx.wrong();
    cardEl.classList.remove('shake'); void cardEl.offsetWidth; cardEl.classList.add('shake');
    dialEntered = [];
    setTimeout(renderDialModal, 420);
    toast('The dial spins free and settles on nothing. <b>Wrong hour.</b> The tide chart knows.');
  }
}

/* ---------------- signal levers ---------------- */

function showSignalLevers() {
  const levers = leverState.map((v, i) => `
    <div class="lever">
      <button data-lever="${i}" class="${v}" aria-label="Signal lever ${i + 1}, currently ${v}">${v.toUpperCase()}</button>
      <small>LEVER ${i + 1}</small>
    </div>`).join('');
  showModal(`${closeBtn}
    <div class="sub">The signal box · crank fitted</div>
    <h2>Call the relief boat</h2>
    <p>Three levers, long or short. The almanac remembers the pattern.<br>
    Set them, then pull the crank and let the lamp speak.</p>
    <div class="levers">${levers}</div>
    <button class="bigbtn" id="pullCrank">Pull the crank</button>`);
  cardEl.querySelectorAll('[data-lever]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.lever);
      leverState[i] = leverState[i] === 'long' ? 'short' : 'long';
      sfx.lever();
      showSignalLevers();
    });
  });
  $('pullCrank').addEventListener('click', pullCrank);
}

function pullCrank() {
  const btn = $('pullCrank');
  btn.disabled = true;
  btn.textContent = 'Signalling…';
  leverState.forEach((v, i) => {
    setTimeout(() => sfx.signalBlast(v === 'long'), i * 950);
  });
  setTimeout(() => {
    if (leverState.join(',') === SIGNAL_PATTERN.join(',')) {
      s.signalDone = true;
      s.signalFlash = true;
      s.hintLevel = 0;
      sfx.unlock();
      closeModal();
      renderScene();
      say('LONG… short… LONG. Out in the storm, a lantern answers — and the door’s last bolt <b>slides home</b>.');
      setTimeout(() => { s.signalFlash = false; renderScene(); }, 3400);
    } else {
      sfx.wrong();
      cardEl.classList.remove('shake'); void cardEl.offsetWidth; cardEl.classList.add('shake');
      btn.disabled = false;
      btn.textContent = 'Pull the crank';
      toast('The lamp stutters its message into the rain. <b>No answer.</b> The almanac page knows the pattern.');
    }
  }, leverState.length * 950 + 500);
}

/* ---------------- ending ---------------- */

function showEnding() {
  const seconds = Math.round((s.finishedAt - s.startedAt) / 1000);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const grade = gradeFor(seconds, s.hintsUsed);
  showModal(`
    <div class="sub">Dawn · the relief boat is coming</div>
    <h2>The door stands open</h2>
    <div class="grade">${grade}</div>
    <p>${gradeLine(grade)}</p>
    <p style="margin-top:10px">Escaped in <b>${mm}:${ss}</b> · hints used <b>${s.hintsUsed}</b> · locks <b>3 / 3</b></p>
    <p style="margin-top:8px;max-width:560px;margin-left:auto;margin-right:auto">You hang the lamp by the door,
    scratch Mackerel behind one ear, and step out into a washed-clean morning.
    Last shift, done.</p>
    <button class="bigbtn" id="againBtn">Play again</button>`);
  $('againBtn').addEventListener('click', () => {
    const mutedBefore = isMuted();
    s = freshState();
    leverState = ['short', 'short', 'short'];
    setMuted(mutedBefore);
    closeModal();
    renderScene();
    showTitle();
  });
}

/* ---------------- interactions ---------------- */

function giveItem(id) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
  s.selected = id;
  s.hintLevel = 0;
}

function onItemClick(id) {
  ensureAudio();
  if (s.selected === id) {
    if (id === 'almanac') { showAlmanac(); return; }
    say(ITEMS[id].blurb);
    sfx.click();
    return;
  }
  s.selected = id;
  sfx.click();
  renderInventory();
  say(`<b>${ITEMS[id].name}</b> in hand. Click where it belongs.`);
}

function useSelectedOn(hotspot) {
  const item = s.selected;
  if (!item) return false;
  if (item === 'lamp' && hotspot === 'corner' && !s.cornerLit) {
    s.cornerLit = true;
    s.hintLevel = 0;
    sfx.pickup();
    renderScene();
    say('Lamplight spills over the coats — and something <b>brass glints</b> on the floorboards.');
    return true;
  }
  if (item === 'key' && hotspot === 'drawer' && !s.drawerOpen) {
    s.drawerOpen = true;
    s.hintLevel = 0;
    sfx.unlock(); setTimeout(() => sfx.drawer(), 350);
    renderScene();
    say('The brass key turns like it was oiled yesterday. <b>Lock one</b> — the drawer slides open.');
    return true;
  }
  if (item === 'crank' && hotspot === 'signal' && !s.crankFitted) {
    s.crankFitted = true;
    s.inventory = s.inventory.filter((i) => i !== 'crank');
    s.selected = null;
    s.hintLevel = 0;
    sfx.unlock();
    renderScene();
    say('The crank seats into the signal box with a satisfying <b>clunk</b>. Now the pattern.');
    setTimeout(showSignalLevers, 650);
    return true;
  }
  return false;
}

function onHotspot(id) {
  if (!s.started || s.finished) return;
  ensureAudio();
  if (useSelectedOn(id)) return;
  switch (id) {
    case 'lamp':
      s.hasLamp = true;
      giveItem('lamp');
      sfx.pickup();
      renderScene();
      say('You take the <b>oil lamp</b>. Its circle of light makes the room feel smaller — and braver.');
      break;
    case 'corner':
      if (s.cornerLit && !s.hasKey) { takeKey(); break; }
      say(s.hasLamp
        ? 'Coats, boots, and a darkness the hanging lamp cannot reach. Your <b>oil lamp</b> might.'
        : 'Coats and boots in a pool of shadow. Too dark to search by feel.');
      sfx.click();
      break;
    case 'key':
      takeKey();
      break;
    case 'drawer':
      if (!s.drawerOpen) {
        say(s.hasKey
          ? 'Locked fast. The <b>brass key</b> in your satchel is surely its other half — select it, then click here.'
          : 'The desk drawer is locked. A small, well-oiled lock, waiting for a small brass key.');
        sfx.click();
      } else if (!s.hasAlmanac) {
        s.hasAlmanac = true;
        giveItem('almanac');
        sfx.paper(); sfx.pickup();
        renderScene();
        say('Inside: a torn <b>almanac page</b>, covered in the keeper’s pencil. Click it in your satchel to read.');
      } else {
        say('Pencils, string, a spare wick. The drawer has given up its secret.');
        sfx.drawer();
      }
      break;
    case 'safe':
      if (!s.safeOpen) { showSafeDial(); }
      else if (!s.hasCrank) {
        s.hasCrank = true;
        giveItem('crank');
        sfx.pickup();
        renderScene();
        say('You lift out the <b>crank handle</b> — heavy, oiled, and exactly the shape of the signal box’s empty socket.');
      } else {
        say('Empty but for a smell of iron and machine oil.');
        sfx.click();
      }
      break;
    case 'signal':
      if (s.signalDone) { say('The signal lamp glows steady now. She is coming.'); sfx.click(); }
      else if (s.crankFitted) { showSignalLevers(); }
      else {
        say(s.hasCrank
          ? 'A square socket waits for a handle. Select the <b>crank</b>, then click here.'
          : 'The signal box beside the door: three levers, a lamp, and an empty square socket where a crank should be.');
        sfx.click();
      }
      break;
    case 'door':
      if (s.signalDone && !s.doorOpen) {
        s.doorOpen = true;
        s.finished = true;
        s.finishedAt = Date.now();
        sfx.doorOpen();
        calmStorm();
        renderScene();
        toast('');
        setTimeout(showEnding, 1400);
      } else if (s.doorOpen) {
        showEnding();
      } else {
        const left = 3 - locksDone(s);
        say(`Barred by three old locks. <b>${left}</b> still ${left === 1 ? 'holds' : 'hold'} — drawer, safe, signal.`);
        sfx.wrong();
      }
      break;
    case 'chart': showTideChart(); break;
    case 'logbook': showLogbook(); break;
    case 'telescope': showTelescope(); break;
    case 'clock':
      sfx.tick();
      say('Eleven forty-seven, and ticking like a heartbeat. Dawn relief is due at first light — <b>if</b> the signal calls her in.');
      break;
    case 'window':
      say('Rain needling the glass, the beam sweeping the rocks. Somewhere out there, the relief boat waits for a signal.');
      sfx.click();
      break;
    case 'shelf':
      say('Lamp oil, tinned peaches, three novels with cracked spines, and a ship’s wheel that steers nothing but memories.');
      sfx.click();
      break;
    case 'stove':
      say('The kettle mutters on the stove. Tea would help. Tea always helps. But first, the door.');
      sfx.click();
      break;
    case 'cat':
      sfx.purr();
      say('Mackerel opens one eye, judges the storm, the locks and you — and goes back to sleep.');
      break;
    default:
      sfx.click();
  }
}

function takeKey() {
  s.hasKey = true;
  giveItem('key');
  sfx.pickup();
  renderScene();
  say('A <b>brass key</b>, cold from the floorboards. Small lock, small key: the desk drawer, surely.');
}

/* ---------------- HUD, timer, keys ---------------- */

function fmtTime(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

setInterval(() => {
  if (s.started && !s.finished) {
    $('timer').textContent = fmtTime(Date.now() - s.startedAt);
    const mins = Math.floor((Date.now() - s.startedAt) / 60000);
    if (mins !== s.clockMinutes) { s.clockMinutes = mins; if (!modalOpen()) renderScene(); }
  }
}, 250);

let thunderTimer = null;
function scheduleThunder() {
  clearTimeout(thunderTimer);
  thunderTimer = setTimeout(() => {
    if (!s.finished) { sfx.thunder(); scheduleThunder(); }
  }, 26000 + Math.random() * 26000);
}

$('hintBtn').addEventListener('click', () => {
  if (!s.started || s.finished) return;
  ensureAudio();
  const now = Date.now();
  if (now < hintReadyAt) {
    say(`The room is still thinking. A nudge in <b>${Math.ceil((hintReadyAt - now) / 1000)}s</b>.`);
    return;
  }
  hintReadyAt = now + 20000;
  sfx.click();
  say(`💡 ${nextHint(s)}`);
});
$('soundBtn').addEventListener('click', () => {
  ensureAudio();
  setMuted(!isMuted());
  $('soundBtn').textContent = isMuted() ? '🔇' : '🔊';
});
$('helpBtn').addEventListener('click', () => { ensureAudio(); showHelp(); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOpen()) { closeModal(); return; }
  if (e.key === 'm' || e.key === 'M') { $('soundBtn').click(); return; }
  if ((e.key === 'h' || e.key === 'H') && !modalOpen()) { $('hintBtn').click(); return; }
  if (modalOpen() && $('dialArt')) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { turnDial(1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { turnDial(-1); e.preventDefault(); }
    if (e.key === 'Enter' && document.activeElement?.id !== 'dialSet') { setDialDigit(); e.preventDefault(); }
  }
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  $('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

/* ---------------- screenshot staging (?shot=) ---------------- */

function stageShot(name) {
  const base = () => {
    s.started = true;
    s.startedAt = Date.now() - 192000;
    s.hasLamp = true; s.cornerLit = true; s.hasKey = true;
    s.drawerOpen = true; s.hasAlmanac = true;
    s.inventory = ['lamp', 'key', 'almanac'];
    s.selected = 'lamp';
  };
  if (name === 'panorama') {
    base();
    renderScene();
    $('timer').textContent = '03:12';
    say('Lock one open. The almanac says the safe keeps <b>the hour the tide turns</b> — and the chart is right there.');
  } else if (name === 'dial') {
    base();
    s.startedAt = Date.now() - 264000;
    renderScene();
    $('timer').textContent = '04:24';
    dialEntered = [7, 4];
    dialValue = 2;
    renderDialModal();
  } else if (name === 'clues') {
    base();
    s.selected = 'almanac';
    renderScene();
    $('timer').textContent = '03:12';
    showTideChart();
  } else if (name === 'ending') {
    base();
    s.safeOpen = true; s.hasCrank = true; s.crankFitted = true;
    s.signalDone = true; s.doorOpen = true; s.finished = true;
    s.inventory = ['lamp', 'key', 'almanac'];
    s.selected = null;
    s.startedAt = Date.now() - 277000;
    s.finishedAt = Date.now();
    s.hintsUsed = 1;
    renderScene();
    $('timer').textContent = '04:37';
    showEnding();
  }
}

const shot = new URLSearchParams(location.search).get('shot');
renderScene();
if (shot) stageShot(shot);
else showTitle();
