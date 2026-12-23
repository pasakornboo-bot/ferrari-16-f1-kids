// Ferrari #16 Junior F1 2026 — 3D Edition (Three.js)
// All 24 F1 2026 Circuits, smooth ribbon tracks, city/night street circuits,
// detailed 3D F1 cars, and a true 3D Cockpit View with rotating steering wheel!

const canvas = document.getElementById('gameCanvas');

// UI elements
const hud = document.getElementById('hud');
const startScreen = document.getElementById('startScreen');
const pitOverlay = document.getElementById('pitOverlay');
const pitAlert = document.getElementById('pitAlert');
const touchControls = document.getElementById('touchControls');
const trackGrid = document.getElementById('trackGrid');

const lapText = document.getElementById('lapText');
const speedText = document.getElementById('speedText');
const tireIcon = document.getElementById('tireIcon');
const tireName = document.getElementById('tireName');
const tireBar = document.getElementById('tireBar');
const healthBar = document.getElementById('healthBar');
const pitTireStatus = document.getElementById('pitTireStatus');
const pitHealthStatus = document.getElementById('pitHealthStatus');
const pitMessage = document.getElementById('pitMessage');

const btnStart = document.getElementById('btnStart');
const btnCamera = document.getElementById('btnCamera');
const btnAutoDrive = document.getElementById('btnAutoDrive');
const btnSound = document.getElementById('btnSound');
const btnMenu = document.getElementById('btnMenu');
const btnRepair = document.getElementById('btnRepair');
const btnExitPit = document.getElementById('btnExitPit');
const startLights = document.getElementById('startLights');
const startLightText = document.getElementById('startLightText');
const f1LightEls = document.querySelectorAll('.f1-light');
const minimap = document.getElementById('minimap');
const mctx = minimap.getContext('2d');
const leaderboard = document.getElementById('leaderboard');
const podiumOverlay = document.getElementById('podiumOverlay');
const podiumResultText = document.getElementById('podiumResultText');
const podiumStandings = document.getElementById('podiumStandings');
const champStandings = document.getElementById('champStandings');
const champBadge = document.getElementById('champBadge');
const champText = document.getElementById('champText');
const champInfo = document.getElementById('champInfo');
const trackSectionTitle = document.getElementById('trackSectionTitle');
const btnRaceAgain = document.getElementById('btnRaceAgain');
const btnPodiumMenu = document.getElementById('btnPodiumMenu');
let totalLaps = 3;

// Difficulty settings (Rookie / Easy / Medium / Hard)
const DIFFICULTIES = {
  rookie: {
    label: 'เด็กหัดขับ',
    playerSpeedMult: 0.58,
    turboBoost: 55,
    accelRate: 1.4,
    steerRate: 1.75,
    aiSpeedMult: 0.45,
    wearMult: 0.25,
    dmgMult: 0.2,
    tone: 400,
    hint: 'รถช้าลง • เลี้ยวง่าย • คู่แข่งไม่เร็ว เหมาะสำหรับน้องๆ หัดขับ'
  },
  easy: {
    label: 'ง่าย',
    playerSpeedMult: 1.0,
    turboBoost: 115,
    accelRate: 2.2,
    steerRate: 2.2,
    aiSpeedMult: 0.72,
    wearMult: 0.55,
    dmgMult: 0.5,
    tone: 480,
    hint: 'ความเร็วเต็มที่ • คู่แข่งช้าลง • ยางสึกช้าและชนไม่แรง'
  },
  medium: {
    label: 'ปานกลาง',
    playerSpeedMult: 1.0,
    turboBoost: 115,
    accelRate: 2.2,
    steerRate: 2.2,
    aiSpeedMult: 1.0,
    wearMult: 1.0,
    dmgMult: 1.0,
    tone: 600,
    hint: 'ความเร็วมาตรฐาน • คู่แข่งสมดุล'
  },
  hard: {
    label: 'ยาก',
    playerSpeedMult: 1.0,
    turboBoost: 115,
    accelRate: 2.2,
    steerRate: 2.2,
    aiSpeedMult: 1.24,
    wearMult: 1.4,
    dmgMult: 1.5,
    tone: 760,
    hint: 'คู่แข่งเร็วมาก • ยางสึกไว • ชนเสียหายหนักขึ้น'
  }
};
let difficulty = 'medium';
const diffHintEl = document.getElementById('diffHint');

// Game Mode & Grand Prix Championship State
const F1_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const MINI_GP_IDS = ['australia', 'japan', 'monaco', 'britain', 'monza'];
let gameMode = 'single'; // 'single' | 'mini' | 'full'
let champQueue = [];
let champRoundIdx = 0;
let champPoints = {};
let champFinished = false;

function getSeasonTracks(modeKey) {
  if (modeKey === 'mini') {
    return MINI_GP_IDS.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
  }
  return TRACKS.slice();
}

function resetChampionship(modeKey) {
  champQueue = getSeasonTracks(modeKey);
  champRoundIdx = 0;
  champFinished = false;
  champPoints = {};
  Object.values(LIVERIES).forEach(liv => { champPoints[liv.code] = 0; });
  if (champQueue.length > 0) selectedTrack = champQueue[0];
}

function updateChampBadge() {
  if (!champBadge || !champText) return;
  if (gameMode === 'single' || champQueue.length === 0) {
    champBadge.classList.add('hidden');
    return;
  }
  const pts = champPoints['FER'] || 0;
  champText.textContent = `🏆 สนาม ${Math.min(champRoundIdx + 1, champQueue.length)}/${champQueue.length} • ${pts} แต้ม`;
  champBadge.classList.remove('hidden');
}

function updateModeUI() {
  document.querySelectorAll('.mode-pill').forEach(p => {
    p.classList.toggle('selected', p.dataset.mode === gameMode);
  });
  if (gameMode === 'single') {
    champInfo.classList.add('hidden');
    trackGrid.classList.remove('disabled-in-champ');
    trackSectionTitle.textContent = 'เลือกสนามแข่งปี 2026';
    btnStart.textContent = '🚦 เริ่มแข่งเลย!';
  } else {
    const seasonTracks = getSeasonTracks(gameMode);
    const preview = seasonTracks.slice(0, 5).map(t => `${t.flag} ${t.name.split(' ')[0]}`).join(' → ');
    const more = seasonTracks.length > 5 ? ` → ... (+${seasonTracks.length - 5} สนาม)` : '';
    champInfo.textContent = `ตารางแข่ง ${seasonTracks.length} สนาม: ${preview}${more} • คะแนนจริง 25-18-15-12-10-8-6-4-2-1`;
    champInfo.classList.remove('hidden');
    trackGrid.classList.add('disabled-in-champ');
    trackSectionTitle.textContent = 'ตารางสนามแข่งในฤดูกาล';
    btnStart.textContent = gameMode === 'mini' ? '🏆 เริ่มมินิกรังด์ปรีซ์!' : '🏆 เริ่มชิงแชมป์โลก!';
  }
}

// ============================================================
// Audio Engine (Web Audio F1 V6 Hybrid + Turbo + Wind + Shift)
// ============================================================
let soundEnabled = true;
let audioCtx = null;
let engineOsc1 = null;
let engineOsc2 = null;
let engineGain = null;
let engineFilter = null;
let engineDistort = null;
let windGain = null;
let lastGear = 1;

function makeDistortionCurve(amount = 18) {
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playBumpSound() { playTone(125, 0.14, 'triangle', 0.14, 50); }
function playTurboSound() { playTone(260, 0.28, 'sawtooth', 0.06, 820); }
function playShiftPop() { playTone(95, 0.05, 'triangle', 0.05, 55); }
function playTireGunSound() {
  playTone(540, 0.09, 'sawtooth', 0.06, 1020);
  setTimeout(() => playTone(700, 0.12, 'sawtooth', 0.06, 1240), 110);
  setTimeout(() => playTone(920, 0.16, 'triangle', 0.08, 1360), 240);
}
function playRepairSound() {
  playTone(440, 0.1, 'square', 0.05, 660);
  setTimeout(() => playTone(660, 0.12, 'square', 0.05, 880), 120);
  setTimeout(() => playTone(880, 0.18, 'sine', 0.08, 1175), 250);
}
function playLapSound() {
  [523, 659, 784, 1046].forEach((n, i) => setTimeout(() => playTone(n, 0.18, 'triangle', 0.09), i * 100));
}

function updateEngineSound() {
  if (!soundEnabled || mode !== 'race') {
    if (engineGain && audioCtx) engineGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
    if (windGain && audioCtx) windGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
    return;
  }
  const ac = audioCtx;
  if (!ac || ac.state !== 'running') return;

  if (!engineOsc1) {
    engineOsc1 = ac.createOscillator();
    engineOsc2 = ac.createOscillator();
    engineDistort = ac.createWaveShaper();
    engineFilter = ac.createBiquadFilter();
    engineGain = ac.createGain();

    engineOsc1.type = 'sawtooth';
    engineOsc2.type = 'triangle';
    engineDistort.curve = makeDistortionCurve(20);
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 650;
    engineGain.gain.value = 0.0001;

    engineOsc1.connect(engineDistort);
    engineOsc2.connect(engineDistort);
    engineDistort.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(ac.destination);

    engineOsc1.start();
    engineOsc2.start();

    const bufSize = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, bufSize, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const nFilter = ac.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.value = 700;
    windGain = ac.createGain();
    windGain.gain.value = 0.0001;
    noise.connect(nFilter);
    nFilter.connect(windGain);
    windGain.connect(ac.destination);
    noise.start();
  }

  const spdKmh = Math.abs(car.speed) * 0.92;
  const spdNorm = Math.min(1.25, spdKmh / 300);
  const gear = Math.min(8, Math.max(1, Math.floor(spdKmh / 38) + 1));
  if (gear > lastGear && spdKmh > 40) playShiftPop();
  lastGear = gear;

  const gearCycle = (spdKmh % 38) / 38;
  const baseFreq = 92 + spdNorm * 140 + gearCycle * 68 + (car.turboTimer > 0 ? 55 : 0);

  engineOsc1.frequency.setTargetAtTime(baseFreq, ac.currentTime, 0.045);
  engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, ac.currentTime, 0.045);
  engineFilter.frequency.setTargetAtTime(480 + spdNorm * 1150, ac.currentTime, 0.06);
  engineGain.gain.setTargetAtTime(0.02 + spdNorm * 0.032, ac.currentTime, 0.05);
  if (windGain) windGain.gain.setTargetAtTime(spdNorm * 0.018, ac.currentTime, 0.08);
}

// ============================================================
// All 24 Circuits of the 2026 F1 Calendar
// decorType: 'trees' | 'sakura' | 'desert' | 'sea' | 'city' | 'sea_city' | 'night_city'
// ============================================================
const TRACKS = [
  { id: 'australia', flag: '🇦🇺', name: 'Melbourne (ออสเตรเลีย)', desc: 'Albert Park ในเมืองริมทะเลสาบ', sky: 0x7dd3fc, grass: 0x2d6a4f, road: 0x334155, curbA: 0xdc0000, curbB: 0xffffff, decorType: 'city', roadWidth: 25,
    points: [[-130,-50],[-40,-66],[60,-62],[135,-42],[160,-5],[118,22],[142,56],[75,70],[12,48],[-62,68],[-138,44],[-158,0]] },
  { id: 'china', flag: '🇨🇳', name: 'Shanghai (เซี่ยงไฮ้)', desc: 'โค้งหอยทากอันเป็นเอกลักษณ์', sky: 0x93c5fd, grass: 0x3a7d5c, road: 0x374151, curbA: 0xdc2626, curbB: 0xfacc15, decorType: 'trees', roadWidth: 26,
    points: [[-120,-62],[-10,-66],[95,-66],[160,-40],[150,-8],[115,0],[125,28],[40,42],[-60,40],[-130,68],[-165,24],[-140,-20]] },
  { id: 'japan', flag: '🇯🇵', name: 'Suzuka (ซูซูกะ)', desc: 'โค้งตัว S สุดมันส์ ล้อมด้วยซากุระ', sky: 0xfbcfe8, grass: 0x40916c, road: 0x374151, curbA: 0xef4444, curbB: 0xffffff, decorType: 'sakura', roadWidth: 24,
    points: [[-135,-48],[-55,-65],[10,-48],[68,-64],[148,-40],[162,10],[105,36],[48,14],[15,58],[-68,66],[-138,34],[-162,-12]] },
  { id: 'bahrain', flag: '🇧🇭', name: 'Bahrain (บาห์เรน)', desc: 'สนามกลางทะเลทราย แสงไฟสวย', sky: 0x1e1b4b, grass: 0xa16207, road: 0x27272a, curbA: 0xdc2626, curbB: 0xffffff, decorType: 'desert', roadWidth: 26,
    points: [[-135,-58],[10,-62],[140,-58],[162,-14],[105,12],[135,54],[45,68],[-10,32],[-78,64],[-152,32],[-162,-18]] },
  { id: 'saudi', flag: '🇸🇦', name: 'Jeddah (เจดดาห์)', desc: 'สตรีทเซอร์กิตความเร็วสูงตอนกลางคืน', sky: 0x0f172a, grass: 0x1e293b, road: 0x27272a, curbA: 0x10b981, curbB: 0xffffff, decorType: 'night_city', roadWidth: 24,
    points: [[-160,-30],[-90,-48],[-20,-34],[48,-52],[118,-36],[168,-12],[142,24],[72,18],[4,40],[-68,26],[-138,44],[-170,12]] },
  { id: 'miami', flag: '🇺🇸', name: 'Miami (ไมอามี)', desc: 'สนามในเมืองสุดคึกคัก แดดจ้า', sky: 0x38bdf8, grass: 0x0e7490, road: 0x334155, curbA: 0xf43f5e, curbB: 0x2dd4bf, decorType: 'city', roadWidth: 25,
    points: [[-140,-50],[-50,-64],[55,-60],[150,-48],[164,-12],[100,12],[138,54],[55,66],[-35,64],[-95,38],[-148,54],[-162,4]] },
  { id: 'canada', flag: '🇨🇦', name: 'Montreal (แคนาดา)', desc: 'ทางตรงยาวบนเกาะกลางแม่น้ำ', sky: 0x7dd3fc, grass: 0x2d6a4f, road: 0x374151, curbA: 0xdc0000, curbB: 0xffffff, decorType: 'trees', roadWidth: 25,
    points: [[-148,-40],[-72,-54],[30,-50],[128,-46],[168,-18],[146,24],[52,44],[-48,46],[-132,58],[-166,18]] },
  { id: 'monaco', flag: '🇲🇨', name: 'Monaco (โมนาโก)', desc: 'สตรีทเซอร์กิตสุดหรูริมทะเล', sky: 0x60a5fa, grass: 0x0284c7, road: 0x334155, curbA: 0xe11d48, curbB: 0xffffff, decorType: 'sea_city', roadWidth: 23,
    points: [[-125,-46],[-45,-62],[45,-56],[125,-42],[158,-8],[122,22],[65,12],[45,52],[-25,64],[-95,48],[-145,22],[-152,-18]] },
  { id: 'barcelona', flag: '🇪🇸', name: 'Barcelona (บาร์เซโลนา)', desc: 'โค้งยาวท้าทายฝีมือ', sky: 0x7dd3fc, grass: 0x3f8f5c, road: 0x374151, curbA: 0xdc2626, curbB: 0xfacc15, decorType: 'trees', roadWidth: 25,
    points: [[-132,-56],[0,-62],[125,-56],[160,-18],[122,26],[62,56],[-12,62],[-68,38],[-122,60],[-158,18],[-154,-24]] },
  { id: 'austria', flag: '🇦🇹', name: 'Spielberg (ออสเตรีย)', desc: 'Red Bull Ring กลางขุนเขา', sky: 0x93c5fd, grass: 0x15803d, road: 0x374151, curbA: 0xef4444, curbB: 0xffffff, decorType: 'trees', roadWidth: 26,
    points: [[-128,-56],[35,-64],[145,-34],[152,20],[88,60],[12,48],[-48,66],[-132,48],[-156,-6]] },
  { id: 'britain', flag: '🇬🇧', name: 'Silverstone (อังกฤษ)', desc: 'สนามความเร็วสูง โค้งไหลลื่น', sky: 0x94a3b8, grass: 0x2d6a4f, road: 0x334155, curbA: 0xdc2626, curbB: 0xffffff, decorType: 'trees', roadWidth: 26,
    points: [[-138,-48],[-62,-68],[28,-58],[112,-66],[162,-24],[140,26],[72,38],[44,68],[-44,62],[-108,34],[-154,18]] },
  { id: 'belgium', flag: '🇧🇪', name: 'Spa (เบลเยียม)', desc: 'สนามยาวระดับตำนานกลางป่า', sky: 0x94a3b8, grass: 0x1b4332, road: 0x334155, curbA: 0xdc2626, curbB: 0xfacc15, decorType: 'trees', roadWidth: 25,
    points: [[-155,-42],[-82,-64],[12,-70],[112,-58],[168,-12],[122,42],[44,68],[-18,38],[-88,64],[-152,28]] },
  { id: 'hungary', flag: '🇭🇺', name: 'Budapest (ฮังการี)', desc: 'โค้งต่อเนื่องสนุกทุกจังหวะ', sky: 0x7dd3fc, grass: 0x3a7d5c, road: 0x374151, curbA: 0xef4444, curbB: 0x22c55e, decorType: 'trees', roadWidth: 24,
    points: [[-132,-52],[-48,-66],[48,-58],[132,-48],[158,0],[112,38],[48,22],[12,62],[-68,66],[-132,38],[-158,-10]] },
  { id: 'netherlands', flag: '🇳🇱', name: 'Zandvoort (เนเธอร์แลนด์)', desc: 'สนามริมทะเลทรายชายฝั่ง', sky: 0x60a5fa, grass: 0xd4a373, road: 0x334155, curbA: 0xf97316, curbB: 0xffffff, decorType: 'sea', roadWidth: 24,
    points: [[-128,-52],[-35,-68],[62,-62],[142,-36],[156,14],[95,52],[22,32],[-38,66],[-118,52],[-156,8]] },
  { id: 'monza', flag: '🇮🇹', name: 'Monza (มอนซา)', desc: 'สนามเหย้าเฟอร์รารี ทางตรงยาว!', sky: 0x87ceeb, grass: 0x2d6a4f, road: 0x363b42, curbA: 0xdc0000, curbB: 0xffffff, decorType: 'trees', roadWidth: 26,
    points: [[-138,-56],[-12,-62],[132,-56],[166,-22],[152,28],[96,62],[24,52],[-44,64],[-128,58],[-166,18],[-162,-26]] },
  { id: 'madrid', flag: '🇪🇸', name: 'Madrid 2026 (มาดริด)', desc: 'สนามใหม่ในเมืองปี 2026!', sky: 0x60a5fa, grass: 0x475569, road: 0x2d3748, curbA: 0xfacc15, curbB: 0xdc2626, decorType: 'city', roadWidth: 25,
    points: [[-128,-58],[20,-62],[136,-58],[166,-16],[124,24],[144,64],[52,70],[-16,42],[-92,68],[-164,40],[-160,-22]] },
  { id: 'baku', flag: '🇦🇿', name: 'Baku (บากู)', desc: 'สตรีทเซอร์กิตในเมือง ทางตรงยาวมาก', sky: 0x1e293b, grass: 0x334155, road: 0x27272a, curbA: 0x06b6d4, curbB: 0xef4444, decorType: 'night_city', roadWidth: 24,
    points: [[-145,-48],[10,-52],[155,-48],[165,12],[95,20],[88,62],[-10,64],[-65,30],[-142,58],[-162,10]] },
  { id: 'singapore', flag: '🇸🇬', name: 'Singapore (สิงคโปร์)', desc: 'การแข่งกลางคืนสุดอลังการกลางเมือง', sky: 0x090d16, grass: 0x1e293b, road: 0x262626, curbA: 0xef4444, curbB: 0xffffff, decorType: 'night_city', roadWidth: 24,
    points: [[-136,-54],[-42,-62],[52,-54],[142,-44],[162,4],[116,46],[42,26],[2,64],[-76,62],[-136,42],[-160,-10]] },
  { id: 'austin', flag: '🇺🇸', name: 'Austin (ออสติน)', desc: 'COTA โค้งหลากหลายกลางเนินเขา', sky: 0x60a5fa, grass: 0xb45309, road: 0x334155, curbA: 0xdc2626, curbB: 0xffffff, decorType: 'desert', roadWidth: 25,
    points: [[-142,-46],[-62,-68],[22,-44],[88,-66],[156,-34],[148,18],[82,58],[12,64],[-48,32],[-112,62],[-158,20]] },
  { id: 'mexico', flag: '🇲🇽', name: 'Mexico City (เม็กซิโก)', desc: 'สนามในเมืองและสเตเดียมสุดมันส์', sky: 0x60a5fa, grass: 0x475569, road: 0x334155, curbA: 0x16a34a, curbB: 0xef4444, decorType: 'city', roadWidth: 25,
    points: [[-144,-46],[8,-52],[146,-46],[164,-4],[108,24],[124,62],[48,68],[-22,52],[-96,64],[-154,28]] },
  { id: 'brazil', flag: '🇧🇷', name: 'São Paulo (บราซิล)', desc: 'Interlagos ขึ้นลงเนินสนุกมาก', sky: 0x7dd3fc, grass: 0x16a34a, road: 0x374151, curbA: 0x16a34a, curbB: 0xfacc15, decorType: 'trees', roadWidth: 25,
    points: [[-128,-56],[-12,-68],[118,-52],[162,-12],[122,36],[54,66],[-18,40],[-72,66],[-142,38],[-158,-12]] },
  { id: 'vegas', flag: '🇺🇸', name: 'Las Vegas (ลาสเวกัส)', desc: 'แข่งกลางคืนบนถนน The Strip!', sky: 0x050816, grass: 0x18181b, road: 0x262626, curbA: 0xec4899, curbB: 0x38bdf8, decorType: 'night_city', roadWidth: 26,
    points: [[-155,-42],[-20,-48],[135,-44],[168,-4],[145,42],[20,48],[-110,44],[-162,18]] },
  { id: 'qatar', flag: '🇶🇦', name: 'Lusail (กาตาร์)', desc: 'สนามกลางทะเลทรายใต้แสงสปอตไลท์', sky: 0x0f172a, grass: 0x92400e, road: 0x27272a, curbA: 0xe11d48, curbB: 0xffffff, decorType: 'desert', roadWidth: 26,
    points: [[-136,-54],[18,-62],[142,-52],[164,-6],[122,44],[44,62],[-38,48],[-112,62],[-158,20],[-158,-22]] },
  { id: 'abudhabi', flag: '🇦🇪', name: 'Abu Dhabi (อาบูดาบี)', desc: 'Yas Marina ริมน้ำและโรงแรมแสงสี', sky: 0x0f172a, grass: 0x1e293b, road: 0x27272a, curbA: 0x38bdf8, curbB: 0xdc2626, decorType: 'night_city', roadWidth: 25,
    points: [[-144,-48],[-38,-60],[68,-54],[152,-36],[164,18],[95,54],[18,46],[-46,64],[-128,48],[-162,4]] }
];

const COMPOUNDS = {
  soft:   { name: 'Soft',   color: 0xef4444, css: '#ef4444', icon: '🔴', maxSpeed: 315, wearRate: 1.8 },
  medium: { name: 'Medium', color: 0xfacc15, css: '#facc15', icon: '🟡', maxSpeed: 295, wearRate: 1.1 },
  hard:   { name: 'Hard',   color: 0xf8fafc, css: '#f8fafc', icon: '⚪', maxSpeed: 278, wearRate: 0.65 }
};

const LIVERIES = {
  ferrari:  { code: 'FER', name: 'Ferrari',      number: '16', body: 0xdc0000, accent: 0xfacc15, wing: 0xdc0000, helmet: 0xffffff, css: '#dc0000' },
  redbull:  { code: 'RBR', name: 'Red Bull',     number: '1',  body: 0x1e2959, accent: 0xfacc15, wing: 0xef4444, helmet: 0x0f172a, css: '#1e3a8a' },
  mclaren:  { code: 'MCL', name: 'McLaren',      number: '4',  body: 0xf97316, accent: 0x38bdf8, wing: 0x111827, helmet: 0xfacc15, css: '#f97316' },
  mercedes: { code: 'MER', name: 'Mercedes',     number: '63', body: 0xcbd5e1, accent: 0x14b8a6, wing: 0x14b8a6, helmet: 0x38bdf8, css: '#14b8a6' },
  aston:    { code: 'AMR', name: 'Aston Martin', number: '14', body: 0x065f46, accent: 0xa3e635, wing: 0x065f46, helmet: 0x22c55e, css: '#059669' },
  alpine:   { code: 'ALP', name: 'Alpine',       number: '10', body: 0x0284c7, accent: 0xf472b6, wing: 0xf472b6, helmet: 0x38bdf8, css: '#0284c7' },
  williams: { code: 'WIL', name: 'Williams',     number: '23', body: 0x1d4ed8, accent: 0x38bdf8, wing: 0x0f172a, helmet: 0x60a5fa, css: '#2563eb' },
  rb:       { code: 'RB',  name: 'Racing Bulls', number: '30', body: 0x2563eb, accent: 0xef4444, wing: 0xffffff, helmet: 0xf8fafc, css: '#3b82f6' },
  haas:     { code: 'HAA', name: 'Haas',         number: '87', body: 0xe2e8f0, accent: 0xef4444, wing: 0x111827, helmet: 0xef4444, css: '#94a3b8' },
  audi:     { code: 'AUD', name: 'Audi 2026',    number: '27', body: 0x475569, accent: 0xef4444, wing: 0xef4444, helmet: 0x94a3b8, css: '#64748b' },
  cadillac: { code: 'CAD', name: 'Cadillac 2026',number: '11', body: 0x1f2937, accent: 0xfacc15, wing: 0x111827, helmet: 0xfacc15, css: '#eab308' }
};

// ============================================================
// Three.js Scene Setup
// ============================================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.15, 700);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.0);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
sunLight.position.set(80, 140, 60);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 20;
sunLight.shadow.camera.far = 380;
const sBound = 200;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
scene.add(sunLight);

const worldGroup = new THREE.Group();
scene.add(worldGroup);

// Sleek, Sculpted 3D F1 Car Builder (Smooth Extruded Aero Curves!)
function makeDecalTexture(text, bg, fg, sub = '') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  if (bg && bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);
  }
  ctx.fillStyle = fg;
  ctx.font = sub ? 'bold 58px sans-serif' : '900 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, sub ? 52 : 66);
  if (sub) {
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = fg;
    ctx.fillText(sub, 128, 98);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SPONSOR_MAP = {
  FER: { side: 'HP',       sideBg: '#0284c7', sideFg: '#ffffff', wing: 'Shell',    wingBg: '#facc15', wingFg: '#dc0000' },
  RBR: { side: 'ORACLE',   sideBg: '#1e2959', sideFg: '#ef4444', wing: 'RED BULL', wingBg: '#ef4444', wingFg: '#facc15' },
  MCL: { side: 'OKX',      sideBg: '#111827', sideFg: '#ffffff', wing: 'DP World', wingBg: '#f97316', wingFg: '#111827' },
  MER: { side: 'PETRONAS', sideBg: '#0f766e', sideFg: '#ffffff', wing: 'INEOS',    wingBg: '#111827', wingFg: '#38bdf8' },
  AMR: { side: 'aramco',   sideBg: '#065f46', sideFg: '#a3e635', wing: 'COGNIZANT',wingBg: '#064e3b', wingFg: '#ffffff' },
  ALP: { side: 'BWT',      sideBg: '#f472b6', sideFg: '#ffffff', wing: 'CASTROL',  wingBg: '#0284c7', wingFg: '#ffffff' },
  WIL: { side: 'KRAKEN',   sideBg: '#1d4ed8', sideFg: '#38bdf8', wing: 'DURACELL', wingBg: '#0f172a', wingFg: '#facc15' },
  RB:  { side: 'VISA',     sideBg: '#1e3a8a', sideFg: '#ffffff', wing: 'CASH APP', wingBg: '#22c55e', wingFg: '#0f172a' },
  HAA: { side: 'MONEYGRAM',sideBg: '#e2e8f0', sideFg: '#dc2626', wing: 'HAAS',     wingBg: '#111827', wingFg: '#ffffff' },
  AUD: { side: 'AUDI',     sideBg: '#334155', sideFg: '#ef4444', wing: 'REVOLUT',  wingBg: '#0f172a', wingFg: '#ffffff' },
  CAD: { side: 'CADILLAC', sideBg: '#1f2937', sideFg: '#facc15', wing: 'GM',       wingBg: '#0f172a', wingFg: '#facc15' }
};

function createF1Car3D(livery, compoundKey = 'soft', isPlayer = false) {
  const group = new THREE.Group();
  const compColor = COMPOUNDS[compoundKey].color;

  const bodyMat = new THREE.MeshStandardMaterial({ color: livery.body, metalness: 0.65, roughness: 0.14 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.3, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: livery.accent, metalness: 0.45, roughness: 0.22 });
  const wingMat = new THREE.MeshStandardMaterial({ color: livery.wing, metalness: 0.5, roughness: 0.22 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const ringMat = new THREE.MeshBasicMaterial({ color: compColor });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.82, roughness: 0.18 });

  // Ground-effect sculpted carbon floor with tapered rear diffuser
  const floorShape = new THREE.Shape();
  floorShape.moveTo(-1.18, -2.55);
  floorShape.lineTo(1.18, -2.55);
  floorShape.lineTo(1.22, 0.9);
  floorShape.quadraticCurveTo(0.95, 1.35, 0.52, 1.5);
  floorShape.lineTo(-0.52, 1.5);
  floorShape.quadraticCurveTo(-0.95, 1.35, -1.22, 0.9);
  floorShape.closePath();
  const floor = new THREE.Mesh(
    new THREE.ExtrudeGeometry(floorShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }),
    carbonMat
  );
  floor.rotation.x = Math.PI / 2;
  floor.position.y = 0.28;
  floor.castShadow = true;
  group.add(floor);

  // Smooth aerodynamic side-profile monocoque & nose cone
  const sideProfile = new THREE.Shape();
  sideProfile.moveTo(-2.45, 0.28);
  sideProfile.lineTo(2.9, 0.26);
  sideProfile.quadraticCurveTo(3.45, 0.28, 3.25, 0.44);
  sideProfile.quadraticCurveTo(2.1, 0.72, 0.85, 0.82);
  sideProfile.lineTo(-0.25, 0.82);
  sideProfile.quadraticCurveTo(-0.55, 1.34, -0.85, 1.36);
  sideProfile.quadraticCurveTo(-1.6, 1.25, -2.35, 0.78);
  sideProfile.closePath();
  const mono = new THREE.Mesh(
    new THREE.ExtrudeGeometry(sideProfile, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.08, bevelSegments: 3 }),
    bodyMat
  );
  mono.rotation.y = -Math.PI / 2;
  mono.position.x = 0.36;
  mono.castShadow = true;
  group.add(mono);

  // Sculpted teardrop sidepods (left & right)
  const podShape = new THREE.Shape();
  podShape.moveTo(-1.45, 0);
  podShape.quadraticCurveTo(-0.6, 0.54, 0.85, 0.48);
  podShape.quadraticCurveTo(1.25, 0.38, 1.15, 0);
  podShape.lineTo(-1.45, 0);
  [-1, 1].forEach(side => {
    const pod = new THREE.Mesh(
      new THREE.ExtrudeGeometry(podShape, { depth: 0.52, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 3 }),
      bodyMat
    );
    pod.rotation.x = Math.PI / 2;
    pod.rotation.z = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    pod.position.set(side * 0.52, 0.78, -0.35);
    pod.castShadow = true;
    group.add(pod);

    // Sidepod dark air intake scoop
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.16), carbonMat);
    intake.position.set(side * 0.84, 0.56, 0.72);
    group.add(intake);

    // Sleek accent stripe along sidepod
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 1.9), accentMat);
    stripe.position.set(side * 1.05, 0.62, -0.4);
    group.add(stripe);

    // Aerodynamic wing mirror
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.18), bodyMat);
    mirror.position.set(side * 0.82, 1.02, 0.85);
    group.add(mirror);
  });

  // Rounded airbox roll hoop & yellow T-cam
  const airbox = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.42, 12), carbonMat);
  airbox.rotation.x = Math.PI / 2;
  airbox.position.set(0, 1.24, -0.68);
  group.add(airbox);

  const tCam = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.16), accentMat);
  tCam.position.set(0, 1.48, -0.62);
  group.add(tCam);

  // Realistic Sponsor Decals & Racing Number Plates (DoubleSide, slightly raised boxes for guaranteed visibility)
  const sp = SPONSOR_MAP[livery.code] || { side: livery.code, sideBg: '#0f172a', sideFg: '#ffffff', wing: livery.name, wingBg: '#0f172a', wingFg: '#facc15' };
  const sideDecalMat = new THREE.MeshBasicMaterial({ map: makeDecalTexture(sp.side, sp.sideBg, sp.sideFg), side: THREE.DoubleSide });
  const numDecalMat = new THREE.MeshBasicMaterial({ map: makeDecalTexture(livery.number, livery.css, '#ffffff'), side: THREE.DoubleSide });
  const wingDecalMat = new THREE.MeshBasicMaterial({ map: makeDecalTexture(sp.wing, sp.wingBg, sp.wingFg), side: THREE.DoubleSide });

  // Sidepod sponsor panels (left & right — thick plate clearly outside sidepod body)
  [-1, 1].forEach(side => {
    const spPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 1.65), sideDecalMat);
    spPlate.position.set(side * 1.28, 0.62, -0.35);
    group.add(spPlate);

    // Rear wing endplate sponsor decal (thick plate clearly outside endplate)
    const wPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.85), wingDecalMat);
    wPlate.position.set(side * 1.18, 1.08, -2.35);
    group.add(wPlate);
  });

  // Nose cone racing number decal (floating cleanly above nose bevel)
  const noseNum = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.68), numDecalMat);
  noseNum.position.set(0, 0.94, 1.65);
  noseNum.rotation.x = 0.14;
  group.add(noseNum);

  // Shark fin engine cover number plate (both sides)
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 1.05), bodyMat);
  fin.position.set(0, 1.24, -1.55);
  group.add(fin);
  const fNum = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, 0.68), numDecalMat);
  fNum.position.set(0, 1.24, -1.55);
  group.add(fNum);

  // Angled double-wishbone carbon suspension arms
  [-1, 1].forEach(side => {
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 0.1), carbonMat);
    fTop.position.set(side * 0.72, 0.62, 1.96);
    fTop.rotation.z = -side * 0.16;
    group.add(fTop);
    const fBot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 0.1), carbonMat);
    fBot.position.set(side * 0.72, 0.42, 1.96);
    fBot.rotation.z = side * 0.1;
    group.add(fBot);

    const rArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.14), carbonMat);
    rArm.position.set(side * 0.72, 0.52, -1.85);
    group.add(rArm);
  });

  // Cockpit opening & Driver Helmet (hidden on player in driver view)
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 1.2), carbonMat);
  cockpit.position.set(0, 0.84, 0.12);
  group.add(cockpit);

  // Glossy LEGO-style driver helmet + smiling face peeking through tinted visor inside cockpit
  const helmetGroup = new THREE.Group();
  const legoYellowMat = new THREE.MeshStandardMaterial({ color: 0xfed201, roughness: 0.18, metalness: 0.04 });
  const legoHelmMat = new THREE.MeshStandardMaterial({ color: livery.helmet, roughness: 0.15, metalness: 0.15 });
  const legoAccentMat = new THREE.MeshStandardMaterial({ color: livery.accent, roughness: 0.18, metalness: 0.08 });
  const legoVisorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.06, metalness: 0.85, transparent: true, opacity: 0.62 });
  const headCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 16), legoYellowMat);
  headCyl.position.set(0, 1.04, 0.0);
  helmetGroup.add(headCyl);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 14), legoHelmMat);
  helmet.scale.set(1.0, 0.96, 1.08);
  helmet.position.set(0, 1.08, -0.01);
  helmetGroup.add(helmet);
  const helmStripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.56), legoAccentMat);
  helmStripe.position.set(0, 1.29, -0.02);
  helmetGroup.add(helmStripe);
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.16, 16, 1, true, -0.95, 1.9), legoVisorMat);
  visor.position.set(0, 1.08, 0.02);
  helmetGroup.add(visor);
  group.add(helmetGroup);

  // Real 3D F1 Steering Wheel (visible inside Cockpit view!)
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 0.98, 0.74);
  const swBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.06), carbonMat);
  wheelPivot.add(swBody);
  const swScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.07),
    new THREE.MeshBasicMaterial({ color: 0x0284c7 })
  );
  swScreen.position.set(0, 0.02, 0.01);
  wheelPivot.add(swScreen);
  [0x22c55e, 0x22c55e, 0xfacc15, 0xef4444, 0x3b82f6].forEach((col, i) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.075), new THREE.MeshBasicMaterial({ color: col }));
    led.position.set(-0.08 + i * 0.04, 0.1, 0.01);
    wheelPivot.add(led);
  });
  [-0.22, 0.22].forEach(gx => {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.07), wingMat);
    grip.position.set(gx, 0, 0.01);
    wheelPivot.add(grip);
  });
  if (isPlayer) group.add(wheelPivot);

  // Halo protection bar
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.052, 10, 22, Math.PI), carbonMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.set(0, 1.2, 0.14);
  group.add(haloRing);
  const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.5, 8), carbonMat);
  haloPillar.position.set(0, 0.98, 0.58);
  haloPillar.rotation.x = -0.35;
  group.add(haloPillar);

  // Swept Multi-element Front Wing + Endplates
  const fWing = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.1, 0.62), carbonMat);
  fWing.position.set(0, 0.2, 3.05);
  fWing.castShadow = true;
  group.add(fWing);
  const fFlap = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.08, 0.24), wingMat);
  fFlap.position.set(0, 0.28, 2.9);
  fFlap.rotation.x = 0.22;
  group.add(fFlap);
  [-1.46, 1.46].forEach(ex => {
    const endp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.72), wingMat);
    endp.position.set(ex, 0.34, 3.02);
    group.add(endp);
  });

  // Curved DRS Rear Wing + Swan-neck pillar + Blinking ERS Light
  const rWing = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.12, 0.54), wingMat);
  rWing.position.set(0, 1.26, -2.55);
  rWing.rotation.x = -0.15;
  rWing.castShadow = true;
  group.add(rWing);
  const rFlap = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.08, 0.24), accentMat);
  rFlap.position.set(0, 1.4, -2.68);
  rFlap.rotation.x = -0.25;
  group.add(rFlap);
  const rSupport = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.24), carbonMat);
  rSupport.position.set(0, 0.75, -2.38);
  group.add(rSupport);
  [-1.1, 1.1].forEach(ex => {
    const endp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.66), carbonMat);
    endp.position.set(ex, 0.94, -2.55);
    group.add(endp);
  });
  const rainLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xff2222 })
  );
  rainLight.position.set(0, 0.44, -2.68);
  group.add(rainLight);

  // 4 F1 Wheels with recessed rim hubs & compound sidewall rings
  const makeWheel = (radius, width) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 16), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, 0.045, 8, 24), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = width / 2 + 0.01;
    wg.add(ring);
    const ring2 = ring.clone();
    ring2.position.x = -width / 2 - 0.01;
    wg.add(ring2);
    return wg;
  };

  const frontPivots = [];
  [-1.34, 1.34].forEach(wx => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.48, 1.98);
    pivot.add(makeWheel(0.48, 0.58));
    group.add(pivot);
    frontPivots.push(pivot);

    const rearW = makeWheel(0.54, 0.74);
    rearW.position.set(wx * 1.03, 0.54, -1.85);
    group.add(rearW);
  });

  group.userData = { frontPivots, ringMat, rainLight, wheelPivot, helmetGroup };
  return group;
}

// ============================================================
// Smooth Continuous Ribbon Track Builder
// ============================================================
function createSmoothRibbon(samples, width, yOffset, mat, lateralOffset = 0) {
  const n = samples.length;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= n; i++) {
    const p = samples[i % n];
    const pNext = samples[(i + 1) % n];
    const pPrev = samples[(i - 1 + n) % n];
    const dx = pNext.x - pPrev.x;
    const dz = pNext.z - pPrev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = dz / len;
    const nz = -dx / len;
    const cx = p.x + nx * lateralOffset;
    const cz = p.z + nz * lateralOffset;
    positions.push(cx - nx * width / 2, yOffset, cz - nz * width / 2);
    positions.push(cx + nx * width / 2, yOffset, cz + nz * width / 2);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================
// Track & Game State
// ============================================================
let selectedTrack = TRACKS[14]; // Monza default
let trackSamples = [];
let pitBox = { x: 0, z: 0, angle: 0 };
let mode = 'menu'; // 'menu' | 'race' | 'pit'
let cameraMode = 'chase'; // 'chase' | 'driver' | 'top'
let autoDrive = true;
let lap = 1;
let lastProgress = 0;
let passedHalfway = false;
let pitCooldown = 0;
let hitCooldown = 0;
let screenShake = 0;

const car = {
  x: 0, z: 0, angle: 0, speed: 0,
  tire: 100, health: 100, compound: 'soft',
  turboTimer: 0, steerVisual: 0
};

const playerMesh = createF1Car3D(LIVERIES.ferrari, 'soft', true);
scene.add(playerMesh);

// 3D Ferrari Pit Crew (4 tire gunners + front/rear jack mechanics)
// ============================================================
// Authentic LEGO Minifigure Builder (used for Podium & Pit Crew!)
// ============================================================
let _legoFaceTex = null;
function getLegoFaceTexture() {
  if (_legoFaceTex) return _legoFaceTex;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 192;
  const ctx = c.getContext('2d');
  // Classic LEGO bright yellow background
  ctx.fillStyle = '#fed201';
  ctx.fillRect(0, 0, 256, 192);
  // Happy curved eyebrows
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(88, 66, 22, Math.PI * 1.2, Math.PI * 1.82); ctx.stroke();
  ctx.beginPath(); ctx.arc(168, 66, 22, Math.PI * 1.18, Math.PI * 1.8); ctx.stroke();
  // Glossy round black dot eyes with white glint
  [[88, 86], [168, 86]].forEach(([ex, ey]) => {
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(ex, ey, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex + 5, ey - 5, 5, 0, Math.PI * 2); ctx.fill();
  });
  // Classic wide cheerful LEGO smile
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 108, 48, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  // Rosy cheek dots
  ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
  ctx.beginPath(); ctx.ellipse(58, 118, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(198, 118, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _legoFaceTex = tex;
  return tex;
}

function makeLegoSuitTexture(suitCss, accentCss, code, number) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  // Base racing suit
  ctx.fillStyle = suitCss;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle ABS plastic bevel sheen
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.12)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.75, 'rgba(255,255,255,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Vertical racing stripe
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(108, 0, 40, 256);
  ctx.fillStyle = accentCss || '#facc15';
  ctx.fillRect(100, 0, 10, 256);
  ctx.fillRect(146, 0, 10, 256);
  // Collar & zipper V-neck
  ctx.fillStyle = '#111827';
  ctx.fillRect(125, 0, 6, 230);
  ctx.beginPath();
  ctx.moveTo(76, 0); ctx.lineTo(180, 0); ctx.lineTo(128, 42); ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.fillStyle = '#fed201';
  ctx.beginPath();
  ctx.moveTo(96, 0); ctx.lineTo(160, 0); ctx.lineTo(128, 24); ctx.closePath();
  ctx.fill();
  // Team logo / chest badge
  if (code) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(54, 62, 148, 52);
    ctx.strokeStyle = accentCss || '#facc15';
    ctx.lineWidth = 4;
    ctx.strokeRect(54, 62, 148, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, 128, 89);
  }
  // Driver number badge on torso
  if (number) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(128, 162, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), 128, 164);
  }
  // Racing belt across waist
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 214, 256, 42);
  ctx.fillStyle = accentCss || '#facc15';
  ctx.fillRect(98, 220, 60, 28);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLegoMinifig({
  suitColor = 0xdc0000,
  suitCss = '#dc0000',
  accentColor = 0xfacc15,
  accentCss = '#facc15',
  helmetColor = 0xffffff,
  code = 'FER',
  number = '16',
  pose = 'idle',
  withHelmet = true,
  withTrophy = false,
  scale = 1
} = {}) {
  const root = new THREE.Group();
  // Glossy ABS plastic materials (real LEGO finish!)
  const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.18, metalness: 0.04 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.2, metalness: 0.06 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfed201, roughness: 0.18, metalness: 0.03 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.24, metalness: 0.05 });
  const helmMat = new THREE.MeshStandardMaterial({ color: helmetColor, roughness: 0.14, metalness: 0.12 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a, roughness: 0.06, metalness: 0.85, transparent: true, opacity: 0.44, side: THREE.DoubleSide
  });

  // 1. Classic LEGO Legs (square top, curved hip joint, block feet projecting forward)
  [-0.215, 0.215].forEach(lx => {
    const legGroup = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.56, 0.34), suitMat);
    leg.position.set(0, 0.38, -0.01);
    leg.castShadow = true;
    legGroup.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.16, 0.44), darkMat);
    foot.position.set(0, 0.08, 0.04);
    foot.castShadow = true;
    legGroup.add(foot);
    const knee = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.35), darkMat);
    knee.position.set(0, 0.28, -0.01);
    legGroup.add(knee);
    const hipRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.37, 16), suitMat);
    hipRoll.rotation.z = Math.PI / 2;
    hipRoll.position.set(0, 0.66, -0.01);
    legGroup.add(hipRoll);
    legGroup.position.x = lx;
    root.add(legGroup);
  });

  // Center T-bar pelvis/waist piece
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.15, 0.36), darkMat);
  pelvis.position.set(0, 0.78, -0.01);
  pelvis.castShadow = true;
  root.add(pelvis);
  const crotch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.35), darkMat);
  crotch.position.set(0, 0.64, -0.01);
  root.add(crotch);

  // 2. Iconic LEGO Trapezoid Torso (extruded with slight bevel)
  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-0.42, 0);
  torsoShape.lineTo(0.42, 0);
  torsoShape.lineTo(0.34, 0.68);
  torsoShape.quadraticCurveTo(0.32, 0.74, 0.25, 0.74);
  torsoShape.lineTo(-0.25, 0.74);
  torsoShape.quadraticCurveTo(-0.32, 0.74, -0.34, 0.68);
  torsoShape.closePath();
  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape, {
    depth: 0.36, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.025, bevelSegments: 2
  });
  torsoGeo.translate(0, 0, -0.18);
  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.position.set(0, 0.85, -0.01);
  torso.castShadow = true;
  root.add(torso);

  // Printed racing suit front & back decals
  const suitTex = makeLegoSuitTexture(suitCss, accentCss, code, number);
  const suitDecalMat = new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.2, metalness: 0.03 });
  const frontPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), suitDecalMat);
  frontPrint.position.set(0, 1.22, 0.215);
  root.add(frontPrint);
  const backPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), suitDecalMat);
  backPrint.position.set(0, 1.22, -0.235);
  backPrint.rotation.y = Math.PI;
  root.add(backPrint);

  // 3. LEGO Arms (pivoting at shoulder) with iconic C-Shaped Claw Hands!
  function buildArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.40, 1.46, -0.01);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), suitMat);
    pivot.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.36, 14), suitMat);
    upper.position.set(side * 0.06, -0.19, 0.0);
    upper.rotation.z = side * 0.18;
    upper.castShadow = true;
    pivot.add(upper);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), suitMat);
    elbow.position.set(side * 0.095, -0.36, 0.01);
    pivot.add(elbow);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.115, 0.30, 14), suitMat);
    forearm.position.set(side * 0.095, -0.46, 0.09);
    forearm.rotation.x = -0.52;
    forearm.castShadow = true;
    pivot.add(forearm);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 10), yellowMat);
    wrist.position.set(side * 0.095, -0.56, 0.16);
    wrist.rotation.x = -0.52;
    pivot.add(wrist);
    const claw = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.044, 10, 18, Math.PI * 1.42), yellowMat);
    claw.position.set(side * 0.095, -0.66, 0.22);
    claw.rotation.y = Math.PI / 2;
    claw.rotation.z = Math.PI * 0.80;
    pivot.add(claw);
    return pivot;
  }
  const armL = buildArm(-1);
  const armR = buildArm(1);
  if (pose === 'champion') {
    armL.rotation.set(-0.32, 0, -2.58);
    armR.rotation.set(-0.32, 0, 2.58);
  } else if (pose === 'wave') {
    armL.rotation.set(-0.18, 0, -0.22);
    armR.rotation.set(-0.28, 0, 2.42);
  } else if (pose === 'pit_gun' || pose === 'pit_jack') {
    armL.rotation.set(-1.05, 0.18, 0);
    armR.rotation.set(-1.05, -0.18, 0);
  } else {
    armL.rotation.set(-0.12, 0, -0.14);
    armR.rotation.set(-0.12, 0, 0.14);
  }
  root.add(armL, armR);

  // 4. Classic LEGO Neck + Glossy Yellow Cylindrical Head + Smiling Face
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.11, 16), yellowMat);
  neck.position.set(0, 1.64, -0.01);
  root.add(neck);

  const headCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.44, 24), yellowMat);
  headCyl.position.set(0, 1.91, -0.01);
  headCyl.castShadow = true;
  root.add(headCyl);
  const headRimTop = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.04, 10, 24), yellowMat);
  headRimTop.rotation.x = Math.PI / 2;
  headRimTop.position.set(0, 2.13, -0.01);
  root.add(headRimTop);
  const headRimBot = headRimTop.clone();
  headRimBot.position.y = 1.69;
  root.add(headRimBot);

  // Printed smiling LEGO face wrapped squarely onto the front (+Z)
  const faceArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.298, 0.298, 0.36, 20, 1, true, -0.78, 1.56),
    new THREE.MeshBasicMaterial({ map: getLegoFaceTexture() })
  );
  faceArc.position.set(0, 1.91, -0.01);
  root.add(faceArc);

  // Iconic LEGO top stud (hollow ring silhouette)
  const studOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.13, 18), yellowMat);
  studOuter.position.set(0, 2.20, -0.01);
  root.add(studOuter);
  const studHole = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.135, 16),
    new THREE.MeshStandardMaterial({ color: 0xb88f00, roughness: 0.45 }));
  studHole.position.set(0, 2.205, -0.01);
  root.add(studHole);

  // 5. Real LEGO F1 Racing Helmet (smiling face clearly visible behind tinted visor!)
  if (withHelmet) {
    const hGroup = new THREE.Group();
    hGroup.position.set(0, 1.93, -0.01);
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.365, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      helmMat
    );
    shell.position.y = 0.03;
    shell.castShadow = true;
    hGroup.add(shell);
    const backShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.355, 0.34, 0.36, 22, 1, false, 0.85, Math.PI * 2 - 1.7),
      helmMat
    );
    backShell.position.y = -0.02;
    hGroup.add(backShell);
    const chin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.32, 0.12, 18, 1, true, -0.95, 1.9),
      helmMat
    );
    chin.position.y = -0.17;
    hGroup.add(chin);
    const hStripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.68), accentMat);
    hStripe.position.set(0, 0.34, -0.03);
    hGroup.add(hStripe);
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.368, 0.368, 0.22, 20, 1, true, -0.92, 1.84),
      visorMat
    );
    visor.position.y = 0.0;
    hGroup.add(visor);
    const vRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.372, 0.372, 0.045, 20, 1, true, -0.96, 1.92),
      darkMat
    );
    vRim.position.y = 0.11;
    hGroup.add(vRim);
    root.add(hGroup);
  }

  // 6. Optional Golden LEGO Trophy held high between champion's raised C-hands!
  if (withTrophy) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.12 });
    const tGroup = new THREE.Group();
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.18, 18), darkMat);
    tBase.position.y = 0.09;
    tGroup.add(tBase);
    const tBand = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.05, 18), goldMat);
    tBand.position.y = 0.12;
    tGroup.add(tBand);
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.10, 0.30, 14), goldMat);
    tStem.position.y = 0.32;
    tGroup.add(tStem);
    const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.15, 0.44, 20), goldMat);
    tCup.position.y = 0.64;
    tCup.castShadow = true;
    tGroup.add(tCup);
    [-1, 1].forEach(side => {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 8, 14, Math.PI * 1.15), goldMat);
      handle.position.set(side * 0.26, 0.66, 0);
      handle.rotation.z = side > 0 ? -Math.PI * 0.55 : Math.PI * 0.45;
      tGroup.add(handle);
    });
    tGroup.position.set(0, 2.38, 0.18);
    root.add(tGroup);
  }

  root.scale.setScalar(scale);
  root.userData = { armL, armR, pose };
  return root;
}

const pitCrewGroup = new THREE.Group();
pitCrewGroup.visible = false;
const crewMechanics = [];
function buildPitCrew() {
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });

  const slots = [
    { x: -2.15, z: 1.98,  startX: -4.4, startZ: 2.2 },  // front-left tire
    { x:  2.15, z: 1.98,  startX:  4.4, startZ: 2.2 },  // front-right tire
    { x: -2.15, z: -1.85, startX: -4.4, startZ: -2.1 }, // rear-left tire
    { x:  2.15, z: -1.85, startX:  4.4, startZ: -2.1 }, // rear-right tire
    { x:  0,    z: 4.1,   startX:  0,   startZ: 6.2 },  // front jack
    { x:  0,    z: -3.6,  startX:  0,   startZ: -5.6 }  // rear jack
  ];

  slots.forEach((s, i) => {
    const m = createLegoMinifig({
      suitColor: 0xdc0000,
      suitCss: '#dc0000',
      accentColor: 0xfacc15,
      accentCss: '#facc15',
      helmetColor: 0xffffff,
      code: 'FER',
      number: '16',
      pose: i < 4 ? 'pit_gun' : 'pit_jack',
      scale: 0.76
    });

    if (i < 4) {
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.56), gunMat);
      gun.position.set(0, 1.02, 0.56);
      m.add(gun);
    } else {
      const jack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.10, 0.90), gunMat);
      jack.position.set(0, 0.22, 0.65);
      m.add(jack);
    }

    m.position.set(s.startX, 0, s.startZ);
    m.lookAt(0, 0, 0);
    m.userData = { targetX: s.x, targetZ: s.z, startX: s.startX, startZ: s.startZ, isJack: i >= 4 };
    pitCrewGroup.add(m);
    crewMechanics.push(m);
  });
  scene.add(pitCrewGroup);
}
buildPitCrew();
let pitAnimTimer = 0;
let tireChangeAnim = 0;

let rivals = [];
const keys = { left: false, right: false, up: false, down: false, turbo: false };

function getNearestTrackInfo(x, z) {
  let minDist = Infinity, nearestIdx = 0;
  for (let i = 0; i < trackSamples.length; i++) {
    const p = trackSamples[i];
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < minDist) { minDist = d; nearestIdx = i; }
  }
  return { dist: minDist, idx: nearestIdx, point: trackSamples[nearestIdx] };
}

function loadTrack(track) {
  selectedTrack = track;

  // Build silky smooth closed Catmull-Rom curve
  const curvePts = track.points.map(pt => new THREE.Vector3(pt[0], 0, pt[1]));
  const curve = new THREE.CatmullRomCurve3(curvePts, true, 'centripetal', 0.5);
  const smoothPts = curve.getSpacedPoints(260);
  trackSamples = smoothPts.slice(0, -1).map(v => ({ x: v.x, z: v.z }));

  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  rivals.forEach(r => scene.remove(r.mesh));
  rivals = [];

  const isNight = track.decorType === 'night_city';
  scene.background = new THREE.Color(track.sky);
  scene.fog = new THREE.Fog(track.sky, isNight ? 90 : 120, isNight ? 280 : 340);
  hemiLight.intensity = isNight ? 0.55 : 1.05;
  sunLight.intensity = isNight ? 0.55 : 1.35;

  // Ground plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(920, 920),
    new THREE.MeshStandardMaterial({ color: track.grass, roughness: 0.94 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  const w = track.roadWidth;

  // Smooth continuous road ribbon + curb ribbons + center dashed visual feel
  worldGroup.add(createSmoothRibbon(trackSamples, w, 0.02, new THREE.MeshStandardMaterial({ color: track.road, roughness: 0.85 })));
  worldGroup.add(createSmoothRibbon(trackSamples, 1.5, 0.06, new THREE.MeshStandardMaterial({ color: track.curbA, roughness: 0.6 }), -w / 2 - 0.6));
  worldGroup.add(createSmoothRibbon(trackSamples, 1.5, 0.06, new THREE.MeshStandardMaterial({ color: track.curbB, roughness: 0.6 }), w / 2 + 0.6));

  // Start / Finish Gantry Arch
  const s0 = trackSamples[0];
  const s1 = trackSamples[1];
  const startAng = Math.atan2(s1.x - s0.x, s1.z - s0.z);
  const archGroup = new THREE.Group();
  archGroup.position.set(s0.x, 0, s0.z);
  archGroup.rotation.y = startAng;
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  [-w / 2 - 1, w / 2 + 1].forEach(px => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.6, 11, 1.6), pillarMat);
    pil.position.set(px, 5.5, 0);
    archGroup.add(pil);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 4, 2.2, 1.8), new THREE.MeshStandardMaterial({ color: 0xdc0000 }));
  beam.position.set(0, 10.5, 0);
  archGroup.add(beam);
  worldGroup.add(archGroup);

  // Glowing Pit Box beside the top straight
  const pitIdx = 10;
  const pp = trackSamples[pitIdx];
  const pn = trackSamples[pitIdx + 1];
  const pAng = Math.atan2(pn.x - pp.x, pn.z - pp.z);
  const pnx = Math.cos(pAng), pnz = -Math.sin(pAng);
  pitBox = { x: pp.x + pnx * (w * 0.62), z: pp.z + pnz * (w * 0.62), angle: pAng };
  const pitPad = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.22, 14),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72 })
  );
  pitPad.position.set(pitBox.x, 0.1, pitBox.z);
  pitPad.rotation.y = pAng;
  worldGroup.add(pitPad);

  const garage = new THREE.Mesh(
    new THREE.BoxGeometry(5, 5.5, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc0000 })
  );
  garage.position.set(pitBox.x + pnx * 7.2, 2.75, pitBox.z + pnz * 7.2);
  garage.rotation.y = pAng;
  garage.castShadow = true;
  worldGroup.add(garage);

  // Scenery: City / Night City / Sea City / Sakura / Desert / Trees
  const isCity = track.decorType === 'city' || track.decorType === 'night_city' || track.decorType === 'sea_city';
  const count = isCity ? 85 : 65;
  for (let i = 0; i < count; i++) {
    const dx = (Math.random() - 0.5) * 440;
    const dz = (Math.random() - 0.5) * 260;
    if (getNearestTrackInfo(dx, dz).dist > w * 1.12) {
      if (isCity) {
        const h = 14 + Math.random() * 38;
        const bw = 9 + Math.random() * 9;
        const bCol = isNight ? (Math.random() > 0.5 ? 0x1e293b : 0x0f172a) : (Math.random() > 0.5 ? 0x475569 : 0x94a3b8);
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(bw, h, bw),
          new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.5, metalness: 0.35 })
        );
        b.position.set(dx, h / 2, dz);
        b.castShadow = !isNight;
        worldGroup.add(b);
        // Glowing city window strip
        if (Math.random() > 0.25) {
          const glowCol = isNight ? (Math.random() > 0.5 ? 0xfacc15 : 0x38bdf8) : 0xe0f2fe;
          const win = new THREE.Mesh(
            new THREE.BoxGeometry(bw + 0.15, h * 0.18, bw + 0.15),
            new THREE.MeshBasicMaterial({ color: glowCol })
          );
          win.position.set(dx, h * 0.65, dz);
          worldGroup.add(win);
        }
      } else if (track.decorType === 'sakura') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 4, 6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
        trunk.position.set(dx, 2, dz);
        const top = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
        top.position.set(dx, 5.5, dz);
        worldGroup.add(trunk, top);
      } else if (track.decorType === 'desert') {
        const dune = new THREE.Mesh(new THREE.ConeGeometry(8 + Math.random() * 6, 5 + Math.random() * 5, 8), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
        dune.position.set(dx, 2.5, dz);
        worldGroup.add(dune);
      } else if (track.decorType === 'sea') {
        const buoy = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), new THREE.MeshStandardMaterial({ color: 0xe0f2fe }));
        buoy.position.set(dx, 0.5, dz);
        worldGroup.add(buoy);
      } else {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 4, 6), new THREE.MeshStandardMaterial({ color: 0x5c3a21 }));
        trunk.position.set(dx, 2, dz);
        const top = new THREE.Mesh(new THREE.ConeGeometry(3.6, 7.5, 8), new THREE.MeshStandardMaterial({ color: 0x1b4332 }));
        top.position.set(dx, 7.2, dz);
        worldGroup.add(trunk, top);
      }
    }
  }

  // Place Player Ferrari #16
  car.x = s0.x;
  car.z = s0.z;
  car.angle = startAng;
  car.speed = 0;
  car.tire = 100;
  car.health = 100;
  car.turboTimer = 0;
  lap = 1;
  lastProgress = 0;
  passedHalfway = false;
  pitCooldown = 0;

  // Spawn all 10 real 2026 F1 Rival Teams!
  const rivalDefs = [
    { key: 'redbull',  offsetIdx: 24, laneOffset: -6, baseSpeed: 39, compound: 'soft' },
    { key: 'mclaren',  offsetIdx: 20, laneOffset:  6, baseSpeed: 38, compound: 'soft' },
    { key: 'mercedes', offsetIdx: 16, laneOffset: -6, baseSpeed: 37, compound: 'medium' },
    { key: 'aston',    offsetIdx: 13, laneOffset:  6, baseSpeed: 35, compound: 'medium' },
    { key: 'alpine',   offsetIdx: 10, laneOffset: -6, baseSpeed: 34, compound: 'medium' },
    { key: 'williams', offsetIdx: 8,  laneOffset:  6, baseSpeed: 33, compound: 'hard' },
    { key: 'rb',       offsetIdx: 6,  laneOffset: -6, baseSpeed: 32, compound: 'soft' },
    { key: 'haas',     offsetIdx: 4,  laneOffset:  6, baseSpeed: 31, compound: 'hard' },
    { key: 'audi',     offsetIdx: 2,  laneOffset: -6, baseSpeed: 30, compound: 'medium' },
    { key: 'cadillac', offsetIdx: 1,  laneOffset:  6, baseSpeed: 29, compound: 'hard' }
  ];
  rivals = rivalDefs.map(def => {
    const liv = LIVERIES[def.key];
    const mesh = createF1Car3D(liv, def.compound, false);
    scene.add(mesh);
    return {
      mesh,
      livery: liv,
      progressIdx: def.offsetIdx,
      lap: 1,
      laneOffset: def.laneOffset,
      baseSpeed: def.baseSpeed,
      x: 0, z: 0, angle: startAng
    };
  });

  syncPlayerMesh();
  updateHUD();
}

function syncPlayerMesh() {
  playerMesh.position.set(car.x, 0, car.z);
  playerMesh.rotation.y = car.angle;
  playerMesh.userData.frontPivots.forEach(p => { p.rotation.y = -car.steerVisual * 0.35; });
  playerMesh.userData.wheelPivot.rotation.z = -car.steerVisual * 0.55;
  playerMesh.userData.helmetGroup.visible = !(cameraMode === 'driver' && mode === 'race');
  playerMesh.userData.ringMat.color.setHex(COMPOUNDS[car.compound].color);
  const blink = Math.floor(performance.now() / 220) % 2 === 0;
  playerMesh.userData.rainLight.material.color.setHex(blink ? 0xff2222 : 0x660000);
}

// ============================================================
// UI & Input Bindings
// ============================================================
function renderTrackMenu() {
  trackGrid.innerHTML = '';
  TRACKS.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'track-btn' + (t.id === selectedTrack.id ? ' selected' : '');
    btn.innerHTML = `<div class="track-flag">${t.flag}</div><div class="track-name">${t.name}</div><div class="track-desc">${t.desc}</div>`;
    btn.addEventListener('click', () => {
      selectedTrack = t;
      loadTrack(t);
      renderTrackMenu();
      playTone(540, 0.08, 'triangle', 0.06);
    });
    trackGrid.appendChild(btn);
  });
}

function openPitStop() {
  mode = 'pit';
  car.speed = 0;
  pitAnimTimer = 0;
  pitCrewGroup.position.set(car.x, 0, car.z);
  pitCrewGroup.rotation.y = car.angle;
  pitCrewGroup.visible = true;
  pitMessage.textContent = '';
  updatePitStatus();
  pitOverlay.classList.remove('hidden');
  pitAlert.classList.add('hidden');
  playTone(600, 0.12, 'triangle', 0.08, 420);
}

function updatePitStatus() {
  pitTireStatus.textContent = `${Math.round(car.tire)}% (${COMPOUNDS[car.compound].name})`;
  pitHealthStatus.textContent = `${Math.round(car.health)}%`;
}

btnExitPit.addEventListener('click', () => {
  pitOverlay.classList.add('hidden');
  pitCrewGroup.visible = false;
  mode = 'race';
  pitCooldown = 3.5;
  car.angle = pitBox.angle;
  car.speed = 110;
  playLapSound();
});

document.querySelectorAll('.tire-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    car.compound = btn.dataset.compound;
    car.tire = 100;
    tireChangeAnim = 1.1; // trigger active tire-change animation & car lift!
    pitMessage.textContent = `เปลี่ยนยาง ${COMPOUNDS[car.compound].name} เรียบร้อย! 100% ✨`;
    syncPlayerMesh();
    updatePitStatus();
    updateHUD();
    playTireGunSound();
  });
});

btnRepair.addEventListener('click', () => {
  car.health = 100;
  pitMessage.textContent = 'ซ่อมรถ Ferrari #16 ใหม่เอี่ยมแล้ว! 🛠️✨';
  updatePitStatus();
  updateHUD();
  playRepairSound();
});

btnStart.addEventListener('click', () => {
  ensureAudio();
  if (gameMode !== 'single') {
    resetChampionship(gameMode);
  }
  updateChampBadge();
  playerMesh.visible = true;
  rivals.forEach(r => { if (r.mesh) r.mesh.visible = true; });
  podium3D.visible = false;
  loadTrack(selectedTrack);
  startScreen.classList.add('hidden');
  podiumOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  touchControls.classList.remove('hidden');
  minimap.classList.remove('hidden');
  leaderboard.classList.remove('hidden');
  startLightsSequence();
});

// 3D Podium Ceremony Group (P1 / P2 / P3 stepped stage + trophy!)
const podium3D = new THREE.Group();
podium3D.visible = false;
scene.add(podium3D);

function makePodiumLabelTexture(numText, bgHex, fgHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 232, 232);
  ctx.fillStyle = fgHex;
  ctx.font = 'bold 150px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numText, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function build3DPodium(top3) {
  while (podium3D.children.length > 0) podium3D.remove(podium3D.children[0]);
  podium3D.position.set(car.x, 0, car.z);
  podium3D.rotation.y = car.angle;
  podium3D.userData.drivers = [];

  // Podium floor platform
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.25, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  floor.position.set(0, 0.12, 0);
  floor.receiveShadow = true;
  podium3D.add(floor);

  const stageDefs = [
    { rank: 0, x: 0,    h: 2.3, color: 0xfacc15, bg: '#eab308', fg: '#111827', num: '1' }, // P1 Center (Gold)
    { rank: 1, x: -3.2, h: 1.55, color: 0xcbd5e1, bg: '#94a3b8', fg: '#0f172a', num: '2' }, // P2 Left (Silver)
    { rank: 2, x: 3.2,  h: 1.05, color: 0xd97706, bg: '#b45309', fg: '#ffffff', num: '3' }  // P3 Right (Bronze)
  ];

  stageDefs.forEach(s => {
    const entry = top3[s.rank];
    if (!entry) return;

    // Pedestal block with bold P1 / P2 / P3 number on front & back
    const sideMat = new THREE.MeshStandardMaterial({ color: s.color, metalness: 0.35, roughness: 0.35 });
    const faceMat = new THREE.MeshStandardMaterial({
      map: makePodiumLabelTexture(s.num, s.bg, s.fg),
      metalness: 0.25,
      roughness: 0.4
    });
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, s.h, 2.5),
      [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
    );
    block.position.set(s.x, 0.25 + s.h / 2, 0);
    block.castShadow = true;
    block.receiveShadow = true;
    podium3D.add(block);

    // Raised LEGO brick studs on top of each podium block!
    const studMat = new THREE.MeshStandardMaterial({ color: s.color, metalness: 0.25, roughness: 0.22 });
    [-0.9, -0.3, 0.3, 0.9].forEach(sx => {
      [-0.75, 0, 0.75].forEach(sz => {
        const pStud = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.10, 14), studMat);
        pStud.position.set(s.x + sx, 0.25 + s.h + 0.05, sz);
        podium3D.add(pStud);
      });
    });

    // Authentic LEGO Minifigure driver standing on the podium!
    const liv = entry.livery || LIVERIES.ferrari;
    const accentCss = '#' + liv.accent.toString(16).padStart(6, '0');
    const dGroup = createLegoMinifig({
      suitColor: entry.colorHex,
      suitCss: entry.color,
      accentColor: liv.accent,
      accentCss,
      helmetColor: liv.helmet,
      code: liv.code,
      number: liv.number,
      pose: s.rank === 0 ? 'champion' : 'wave',
      withHelmet: true,
      withTrophy: s.rank === 0,
      scale: 1.05
    });
    dGroup.position.set(s.x, 0.25 + s.h + 0.08, 0);
    dGroup.userData.baseY = 0.25 + s.h + 0.08;
    dGroup.userData.rank = s.rank;
    podium3D.add(dGroup);
    podium3D.userData.drivers.push(dGroup);

    // Park the top 3 F1 cars right in front of the podium (Parc Fermé style!)
    if (entry.livery) {
      const parkedCar = createF1Car3D(entry.livery, 'soft', false);
      parkedCar.scale.setScalar(0.82);
      const carZ = s.rank === 0 ? 4.1 : 3.6;
      const carX = s.rank === 0 ? 0 : (s.rank === 1 ? -3.5 : 3.5);
      parkedCar.position.set(carX, 0.05, carZ);
      parkedCar.rotation.y = s.rank === 0 ? 0 : (s.rank === 1 ? 0.25 : -0.25);
      podium3D.add(parkedCar);
    }
  });
  podium3D.visible = true;
}

btnRaceAgain.addEventListener('click', () => {
  podiumOverlay.classList.add('hidden');
  podium3D.visible = false;
  playerMesh.visible = true;
  rivals.forEach(r => { if (r.mesh) r.mesh.visible = true; });
  if (gameMode !== 'single') {
    if (champFinished) {
      resetChampionship(gameMode);
    } else if (champRoundIdx < champQueue.length - 1) {
      champRoundIdx += 1;
      selectedTrack = champQueue[champRoundIdx];
    }
    updateChampBadge();
  }
  loadTrack(selectedTrack);
  startLightsSequence();
});

btnPodiumMenu.addEventListener('click', () => {
  podiumOverlay.classList.add('hidden');
  podium3D.visible = false;
  playerMesh.visible = true;
  rivals.forEach(r => { if (r.mesh) r.mesh.visible = true; });
  btnMenu.click();
});

function showPodium() {
  mode = 'podium';
  car.speed = 0;
  playerMesh.visible = false;
  rivals.forEach(r => { if (r.mesh) r.mesh.visible = false; });
  pitCrewGroup.visible = false;
  pitAlert.classList.add('hidden');
  podiumOverlay.classList.remove('hidden');
  playLapSound();
  setTimeout(playLapSound, 450);

  const standings = [
    { name: 'Ferrari #16 (คุณ!)', color: '#dc0000', colorHex: 0xdc0000, livery: LIVERIES.ferrari, score: lap + lastProgress },
    ...rivals.map(r => ({
      name: `${r.livery.name} #${r.livery.number}`,
      color: r.livery.css,
      colorHex: r.livery.body,
      livery: r.livery,
      score: r.lap + r.progressIdx / trackSamples.length
    }))
  ].sort((a, b) => b.score - a.score);

  build3DPodium(standings.slice(0, 3));

  const medals = ['🥇', '🥈', '🥉'];
  const playerRank = standings.findIndex(s => s.name.includes('คุณ')) + 1;

  if (gameMode !== 'single' && champQueue.length > 0) {
    // Award official F1 points to all finishers
    standings.forEach((s, idx) => {
      const code = s.livery ? s.livery.code : 'FER';
      const pts = F1_POINTS[idx] || 0;
      s.ptsEarned = pts;
      champPoints[code] = (champPoints[code] || 0) + pts;
    });
    updateChampBadge();

    const champTable = Object.values(LIVERIES)
      .map(liv => ({ liv, pts: champPoints[liv.code] || 0 }))
      .sort((a, b) => b.pts - a.pts);
    const ferPos = champTable.findIndex(e => e.liv.code === 'FER') + 1;
    const isFinal = champRoundIdx >= champQueue.length - 1;
    champFinished = isFinal;

    if (isFinal) {
      const winner = champTable[0];
      podiumResultText.textContent = ferPos === 1
        ? `🏆 แชมป์โลก F1 2026! Ferrari #16 รวม ${champPoints['FER']} แต้ม! 🎉`
        : `จบฤดูกาล! แชมป์โลกคือ ${winner.liv.name} #${winner.liv.number} • คุณได้อันดับที่ ${ferPos} (${champPoints['FER']} แต้ม)`;
      btnRaceAgain.textContent = '🏆 เริ่มฤดูกาลใหม่';
    } else {
      const nextTrack = champQueue[champRoundIdx + 1];
      podiumResultText.textContent = `สนาม ${champRoundIdx + 1}/${champQueue.length}: คุณเข้าอันดับ ${playerRank} (+${standings[playerRank - 1].ptsEarned} แต้ม)!`;
      btnRaceAgain.textContent = `🏁 สนามถัดไป: ${nextTrack.flag} ${nextTrack.name.split(' ')[0]}`;
    }

    podiumStandings.innerHTML = standings.slice(0, 3).map((s, idx) =>
      `<div class="podium-row ${idx === 0 ? 'first' : ''}"><span>${medals[idx]} ${s.name}</span><span class="podium-pts">+${s.ptsEarned}</span></div>`
    ).join('');

    champStandings.innerHTML =
      `<div class="champ-stand-title">🏆 ตารางคะแนนสะสมแชมป์โลก (Top 5)</div>` +
      champTable.slice(0, 5).map((e, idx) =>
        `<span class="champ-chip ${e.liv.code === 'FER' ? 'player' : ''}">${idx + 1}. ${e.liv.code} #${e.liv.number} <strong>${e.pts}</strong></span>`
      ).join('');
    champStandings.classList.remove('hidden');
  } else {
    champStandings.classList.add('hidden');
    btnRaceAgain.textContent = '🏁 แข่งใหม่อีกครั้ง!';
    podiumResultText.textContent = playerRank === 1
      ? 'สุดยอด! Ferrari #16 คว้าแชมป์อันดับ 1! 🎉'
      : `เยี่ยมมาก! Ferrari #16 เข้าเส้นชัยอันดับที่ ${playerRank}!`;

    podiumStandings.innerHTML = standings.slice(0, 3).map((s, idx) =>
      `<div class="podium-row ${idx === 0 ? 'first' : ''}"><span>${medals[idx]} ${s.name}</span><span style="color:${s.color}">●</span></div>`
    ).join('');
  }
}

function updateLeaderboard() {
  if (leaderboard.classList.contains('hidden') || trackSamples.length === 0) return;
  const n = trackSamples.length;
  const entries = [
    { isPlayer: true, code: 'FER', number: '16', css: '#dc0000', score: lap + lastProgress },
    ...rivals.map(r => ({
      isPlayer: false,
      code: r.livery.code,
      number: r.livery.number,
      css: r.livery.css,
      score: r.lap + r.progressIdx / n
    }))
  ].sort((a, b) => b.score - a.score);

  const FERRARI_SHIELD_SVG = `<svg viewBox="0 0 64 78" width="16" height="20" aria-label="Ferrari"><path d="M8 6 H56 V44 Q56 64 32 74 Q8 64 8 44 Z" fill="#ffd500" stroke="#111827" stroke-width="4"/><rect x="10" y="8" width="14.7" height="7" fill="#009246"/><rect x="24.7" y="8" width="14.6" height="7" fill="#ffffff"/><rect x="39.3" y="8" width="14.7" height="7" fill="#ce2b37"/><path fill="#111827" d="M39 64 C41 60 42 54 41 48 C43 45 43 42 42 40 C47 38 50 32 48 25 C47 22 45 20 43 20 C45 25 45 31 42 36 C41 37 40 37 39 36 C36 33 34 31 32 29 C32 25 32 21 30 18 L28 16 L26 19 C24 19 22 20 20 22 L17 24 L19 26 C21 26 23 26 24 25 C25 27 25 29 25 31 C22 29 19 26 19 22 L16 23 C15 28 18 32 22 35 C20 35 17 34 15 32 L13 35 C15 38 19 39 23 39 C24 42 26 45 29 47 C29 51 28 55 27 59 L31 61 C32 57 34 53 35 49 C36 49 36 50 37 50 C37 55 36 60 34 64 Z"/></svg>`;
  leaderboard.innerHTML = entries.map((e, idx) => {
    if (e.isPlayer) {
      return `<div class="lb-row player"><span class="lb-pos">${idx + 1}</span><span class="lb-ferrari-badge">${FERRARI_SHIELD_SVG}</span><span>${e.code} #${e.number}</span></div>`;
    }
    return `<div class="lb-row" style="border-left-color:${e.css}"><span class="lb-pos">${idx + 1}</span><span>${e.code} #${e.number}</span></div>`;
  }).join('');
}

function drawMinimap() {
  if (minimap.classList.contains('hidden') || trackSamples.length === 0) return;
  const w = minimap.width, h = minimap.height;
  mctx.clearRect(0, 0, w, h);

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  trackSamples.forEach(p => {
    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
  });
  const pad = 16;
  const scale = Math.min((w - pad * 2) / (maxX - minX || 1), (h - pad * 2) / (maxZ - minZ || 1));
  const ox = (w - (maxX - minX) * scale) / 2 - minX * scale;
  const oz = (h - (maxZ - minZ) * scale) / 2 - minZ * scale;

  mctx.strokeStyle = '#94a3b8';
  mctx.lineWidth = 5;
  mctx.beginPath();
  trackSamples.forEach((p, i) => {
    const px = p.x * scale + ox, py = p.z * scale + oz;
    if (i === 0) mctx.moveTo(px, py); else mctx.lineTo(px, py);
  });
  mctx.closePath();
  mctx.stroke();

  // Rival dots
  const rCols = ['#3b82f6', '#f97316', '#14b8a6'];
  rivals.forEach((r, idx) => {
    mctx.fillStyle = rCols[idx % rCols.length];
    mctx.beginPath();
    mctx.arc(r.x * scale + ox, r.z * scale + oz, 4, 0, Math.PI * 2);
    mctx.fill();
  });

  // Player Ferrari #16 dot
  mctx.fillStyle = '#ef4444';
  mctx.strokeStyle = '#ffffff';
  mctx.lineWidth = 1.5;
  mctx.beginPath();
  mctx.arc(car.x * scale + ox, car.z * scale + oz, 5.5, 0, Math.PI * 2);
  mctx.fill();
  mctx.stroke();
}

let countdownTimers = [];
function clearCountdown() {
  countdownTimers.forEach(t => clearTimeout(t));
  countdownTimers = [];
  startLights.classList.add('hidden');
  f1LightEls.forEach(el => el.classList.remove('red', 'go'));
}

function startLightsSequence() {
  clearCountdown();
  mode = 'countdown';
  startLights.classList.remove('hidden');
  startLightText.textContent = 'เตรียมพร้อม...';
  f1LightEls.forEach((el, idx) => {
    countdownTimers.push(setTimeout(() => {
      el.classList.add('red');
      playTone(440, 0.14, 'square', 0.06);
    }, 450 + idx * 600));
  });
  // Lights out & GO!
  countdownTimers.push(setTimeout(() => {
    f1LightEls.forEach(el => { el.classList.remove('red'); el.classList.add('go'); });
    startLightText.textContent = 'ไฟดับ! ไปเลย! 🏁';
    mode = 'race';
    playTone(880, 0.35, 'triangle', 0.1, 1175);
  }, 450 + 5 * 600 + 550));
  countdownTimers.push(setTimeout(() => {
    startLights.classList.add('hidden');
  }, 450 + 5 * 600 + 1650));
}

// Pre-race game mode selector pills
document.querySelectorAll('.mode-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    gameMode = pill.dataset.mode || 'single';
    updateModeUI();
    playTone(680, 0.08, 'triangle', 0.06);
  });
});

// Pre-race difficulty selector pills
function updateDiffHint() {
  if (!diffHintEl) return;
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
  diffHintEl.textContent = diff.hint || '';
}
document.querySelectorAll('.diff-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    difficulty = pill.dataset.diff || 'medium';
    const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
    document.querySelectorAll('.diff-pill').forEach(p => p.classList.toggle('selected', p === pill));
    updateDiffHint();
    playTone(diff.tone || 600, 0.08, 'triangle', 0.06);
  });
});
updateDiffHint();

// Pre-race lap count selector pills
document.querySelectorAll('.lap-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    totalLaps = parseInt(pill.dataset.laps, 10) || 3;
    document.querySelectorAll('.lap-pill').forEach(p => p.classList.toggle('selected', p === pill));
    playTone(540, 0.08, 'triangle', 0.06);
  });
});

// Pre-race camera selector pills (scoped to [data-cam] so lap pills don't override cameraMode)
document.querySelectorAll('.cam-pill[data-cam]').forEach(pill => {
  pill.addEventListener('click', () => {
    cameraMode = pill.dataset.cam;
    document.querySelectorAll('.cam-pill[data-cam]').forEach(p => p.classList.toggle('selected', p === pill));
    btnCamera.textContent = camLabels[cameraMode];
    playTone(620, 0.08, 'triangle', 0.06);
  });
});

btnMenu.addEventListener('click', () => {
  clearCountdown();
  mode = 'menu';
  playerMesh.visible = true;
  rivals.forEach(r => { if (r.mesh) r.mesh.visible = true; });
  podium3D.visible = false;
  hud.classList.add('hidden');
  pitAlert.classList.add('hidden');
  pitOverlay.classList.add('hidden');
  podiumOverlay.classList.add('hidden');
  champBadge.classList.add('hidden');
  minimap.classList.add('hidden');
  leaderboard.classList.add('hidden');
  touchControls.classList.add('hidden');
  updateModeUI();
  startScreen.classList.remove('hidden');
  renderTrackMenu();
});

const camLabels = { chase: '🎥 ตามรถ 3D', driver: '🏎️ นักขับ 3D', tcam: '📺 มุม T-Cam', top: '🗺️ มุมสูง' };
btnCamera.addEventListener('click', () => {
  cameraMode = cameraMode === 'chase' ? 'driver' : cameraMode === 'driver' ? 'tcam' : cameraMode === 'tcam' ? 'top' : 'chase';
  btnCamera.textContent = camLabels[cameraMode];
  playTone(620, 0.08, 'triangle', 0.06);
});

btnAutoDrive.addEventListener('click', () => {
  autoDrive = !autoDrive;
  btnAutoDrive.classList.toggle('active', autoDrive);
  btnAutoDrive.textContent = autoDrive ? '🚗 ออโต้' : '🚗 ขับเอง';
});

btnSound.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  btnSound.classList.toggle('active', soundEnabled);
  btnSound.textContent = soundEnabled ? '🔊' : '🔇';
});

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.key === 'c' || e.key === 'C') btnCamera.click();
  if (e.code === 'Space') {
    keys.turbo = true;
    if (mode === 'race' && car.turboTimer <= 0) { car.turboTimer = 1.6; playTurboSound(); }
  }
});

window.addEventListener('keyup', e => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.code === 'Space') keys.turbo = false;
});

function bindControlButton(id, keyName, onPress = null) {
  const el = document.getElementById(id);
  const start = e => { e.preventDefault(); keys[keyName] = true; el.classList.add('pressed'); if (onPress) onPress(); };
  const end = e => { e.preventDefault(); keys[keyName] = false; el.classList.remove('pressed'); };
  el.addEventListener('mousedown', start);
  el.addEventListener('touchstart', start, { passive: false });
  el.addEventListener('mouseup', end);
  el.addEventListener('mouseleave', end);
  el.addEventListener('touchend', end);
  el.addEventListener('touchcancel', end);
}

bindControlButton('btnLeft', 'left');
bindControlButton('btnRight', 'right');
bindControlButton('btnGas', 'up');
bindControlButton('btnTurbo', 'turbo', () => {
  if (mode === 'race' && car.turboTimer <= 0) { car.turboTimer = 1.6; playTurboSound(); }
});

function setMeterColor(el, val) {
  el.classList.remove('good', 'warn', 'bad');
  el.classList.add(val > 55 ? 'good' : val > 28 ? 'warn' : 'bad');
}

function updateHUD() {
  const comp = COMPOUNDS[car.compound];
  lapText.textContent = `รอบ ${lap}`;
  speedText.textContent = Math.round(car.speed * 0.92);
  tireIcon.textContent = comp.icon;
  tireName.textContent = comp.name;
  tireBar.style.width = `${Math.max(0, car.tire)}%`;
  healthBar.style.width = `${Math.max(0, car.health)}%`;
  setMeterColor(tireBar, car.tire);
  setMeterColor(healthBar, car.health);
  pitAlert.classList.toggle('hidden', !(mode === 'race' && (car.tire < 38 || car.health < 50)));
}

// ============================================================
// Simulation & Render Loop
// ============================================================
function updateRivals(dt) {
  const n = trackSamples.length;
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
  rivals.forEach(r => {
    const prev = r.progressIdx;
    r.progressIdx = (r.progressIdx + ((r.baseSpeed * diff.aiSpeedMult) / 4.2) * dt) % n;
    if (r.progressIdx < prev) r.lap += 1;
    const i0 = Math.floor(r.progressIdx);
    const i1 = (i0 + 1) % n;
    const ia = (i0 + 3) % n;
    const t = r.progressIdx - i0;
    const p0 = trackSamples[i0], p1 = trackSamples[i1], pa = trackSamples[ia];
    const cx = p0.x + (p1.x - p0.x) * t;
    const cz = p0.z + (p1.z - p0.z) * t;
    const tAng = Math.atan2(pa.x - cx, pa.z - cz);
    const nx = Math.cos(tAng), nz = -Math.sin(tAng);
    r.x = cx + nx * r.laneOffset;
    r.z = cz + nz * r.laneOffset;
    r.angle = tAng;
    r.mesh.position.set(r.x, 0, r.z);
    r.mesh.rotation.y = r.angle;
  });
}

function update(dt) {
  if (mode === 'pit') {
    pitAnimTimer += dt;
    if (tireChangeAnim > 0) tireChangeAnim = Math.max(0, tireChangeAnim - dt);
    const t = Math.min(1, pitAnimTimer * 2.2);
    const lift = tireChangeAnim > 0 ? Math.sin((tireChangeAnim / 1.1) * Math.PI) * 0.42 : 0;
    playerMesh.position.y = lift;
    crewMechanics.forEach((m, idx) => {
      const mx = m.userData.startX + (m.userData.targetX - m.userData.startX) * t;
      const mz = m.userData.startZ + (m.userData.targetZ - m.userData.startZ) * t;
      const bob = t >= 1
        ? (tireChangeAnim > 0 ? Math.abs(Math.sin(pitAnimTimer * 22 + idx)) * 0.12 : Math.abs(Math.sin(pitAnimTimer * 5 + idx)) * 0.04)
        : Math.abs(Math.sin(pitAnimTimer * 14 + idx)) * 0.18;
      const lean = (tireChangeAnim > 0 && !m.userData.isJack) ? 0.22 + Math.sin(pitAnimTimer * 28 + idx) * 0.12 : 0;
      m.position.set(mx, bob, mz);
      m.rotation.x = lean;
      m.lookAt(0, 0, m.userData.isJack ? 0 : mz);
    });
    // Rivals keep racing and can overtake you while you're in the Pit!
    updateRivals(dt);
    drawMinimap();
    updateLeaderboard();
    updateEngineSound();
    return;
  }
  playerMesh.position.y = 0;
  if (mode !== 'race') {
    pitCrewGroup.visible = false;
    updateEngineSound();
    return;
  }

  if (pitCooldown > 0) pitCooldown -= dt;
  if (hitCooldown > 0) hitCooldown -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 16);

  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;
  const comp = COMPOUNDS[car.compound];
  const tireGrip = 0.55 + 0.45 * (car.tire / 100);
  const maxSpd = comp.maxSpeed * tireGrip * diff.playerSpeedMult + (car.turboTimer > 0 ? diff.turboBoost : 0);
  if (car.turboTimer > 0) car.turboTimer -= dt;

  const steerInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  car.steerVisual += (steerInput - car.steerVisual) * Math.min(1, dt * 10);
  car.angle -= steerInput * diff.steerRate * dt * (car.speed >= 0 ? 1 : -1);

  if (keys.down) car.speed = Math.max(-65 * diff.playerSpeedMult, car.speed - 240 * dt);
  else if (autoDrive || keys.up) car.speed += (maxSpd - car.speed) * Math.min(1, dt * diff.accelRate);
  else car.speed *= Math.pow(0.3, dt);

  const worldScale = 0.19;
  car.x += Math.sin(car.angle) * car.speed * worldScale * dt;
  car.z += Math.cos(car.angle) * car.speed * worldScale * dt;

  if (Math.abs(car.speed) > 40) car.tire = Math.max(5, car.tire - comp.wearRate * diff.wearMult * dt * (1 + Math.abs(steerInput) * 0.3));

  const info = getNearestTrackInfo(car.x, car.z);
  const maxOff = selectedTrack.roadWidth * 0.58;
  const distToPit = Math.hypot(car.x - pitBox.x, car.z - pitBox.z);
  if (info.dist > maxOff && distToPit > 16) {
    const px = info.point.x - car.x, pz = info.point.z - car.z;
    const len = Math.hypot(px, pz) || 1;
    car.x += (px / len) * (info.dist - maxOff) * 0.9;
    car.z += (pz / len) * (info.dist - maxOff) * 0.9;
    car.speed *= 0.78;
    if (car.health > 15 && hitCooldown <= 0) {
      hitCooldown = 0.45;
      car.health = Math.max(15, car.health - 4 * diff.dmgMult);
      screenShake = 0.6;
      playBumpSound();
    }
  }

  updateRivals(dt);
  rivals.forEach(r => {
    const dx = car.x - r.x, dz = car.z - r.z;
    const d = Math.hypot(dx, dz);
    if (d > 0 && d < 3.6) {
      const ov = 3.6 - d;
      car.x += (dx / d) * ov * 0.8;
      car.z += (dz / d) * ov * 0.8;
      car.speed *= 0.86;
      if (hitCooldown <= 0) {
        hitCooldown = 0.55;
        car.health = Math.max(15, car.health - 5 * diff.dmgMult);
        screenShake = 0.85;
        playBumpSound();
      }
    }
  });

  const progress = info.idx / trackSamples.length;
  if (progress > 0.4 && progress < 0.6) passedHalfway = true;
  if (passedHalfway && lastProgress > 0.8 && progress < 0.2) {
    lap += 1;
    passedHalfway = false;
    if (lap > totalLaps) {
      lap = totalLaps;
      showPodium();
      return;
    }
    playLapSound();
  }
  lastProgress = progress;

  if (pitCooldown <= 0 && distToPit < 7.5) openPitStop();

  syncPlayerMesh();
  drawMinimap();
  updateLeaderboard();
  updateEngineSound();
  updateHUD();
}

function updateCamera() {
  const sinA = Math.sin(car.angle), cosA = Math.cos(car.angle);
  const shx = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
  const shy = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;

  if (mode === 'menu') {
    const t = performance.now() * 0.00025;
    camera.position.set(Math.sin(t) * 150, 72, Math.cos(t) * 150);
    camera.lookAt(0, 0, 0);
  } else if (mode === 'podium') {
    const now = performance.now();
    const t = Math.sin(now * 0.0005) * 0.35;
    const frontAng = car.angle + t;
    const lookX = car.x + Math.sin(car.angle) * 1.4;
    const lookZ = car.z + Math.cos(car.angle) * 1.4;
    camera.position.set(car.x + Math.sin(frontAng) * 15.2, 6.2, car.z + Math.cos(frontAng) * 15.2);
    camera.lookAt(lookX, 1.8, lookZ);
    // Joyful LEGO celebration bounce & waving animation!
    if (podium3D.userData.drivers) {
      podium3D.userData.drivers.forEach((d, idx) => {
        const bounce = d.userData.rank === 0 ? Math.abs(Math.sin(now * 0.0055)) * 0.22 : Math.abs(Math.sin(now * 0.004 + idx)) * 0.09;
        d.position.y = d.userData.baseY + bounce;
        if (d.userData.pose === 'wave' && d.userData.armR) {
          d.userData.armR.rotation.z = 2.42 + Math.sin(now * 0.008 + idx) * 0.28;
        } else if (d.userData.pose === 'champion' && d.userData.armL && d.userData.armR) {
          const sway = Math.sin(now * 0.006) * 0.1;
          d.userData.armL.rotation.z = -2.58 + sway;
          d.userData.armR.rotation.z = 2.58 - sway;
        }
      });
    }
  } else if (mode === 'pit') {
    // Frame the LEGO Pit Crew nicely in the upper center above the bottom popup strip
    const sideAng = car.angle + 0.95 + Math.sin(performance.now() * 0.0006) * 0.22;
    camera.position.lerp(new THREE.Vector3(car.x + Math.sin(sideAng) * 8.6, 3.8, car.z + Math.cos(sideAng) * 8.6), 0.1);
    camera.lookAt(car.x, -0.35, car.z);
  } else if (cameraMode === 'driver') {
    // Pulled back slightly inside the cockpit so the 3D steering wheel, Halo & front tires are clearly visible!
    camera.position.set(car.x - sinA * 0.65 + shx, 1.56 + shy, car.z - cosA * 0.65);
    camera.lookAt(car.x + sinA * 26, 0.88, car.z + cosA * 26);
  } else if (cameraMode === 'tcam') {
    // Higher & slightly further back F1 TV T-Cam view to see far ahead down the track!
    camera.position.set(car.x - sinA * 2.1 + shx, 2.55 + shy, car.z - cosA * 2.1);
    camera.lookAt(car.x + sinA * 42, 0.8, car.z + cosA * 42);
  } else if (cameraMode === 'top') {
    camera.position.set(car.x, 78, car.z + 18);
    camera.lookAt(car.x, 0, car.z);
  } else {
    const targetX = car.x - sinA * 11.5 + shx;
    const targetZ = car.z - cosA * 11.5;
    camera.position.lerp(new THREE.Vector3(targetX, 5.2 + shy, targetZ), 0.14);
    camera.lookAt(car.x + sinA * 10, 1.1, car.z + cosA * 10);
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  updateCamera();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// Init
renderTrackMenu();
loadTrack(selectedTrack);
requestAnimationFrame(loop);

// Display live deployed version from version.json
(function loadVersionBadge() {
  const el = document.getElementById('versionBadge');
  if (!el) return;
  fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data && data.version) {
        el.textContent = `v${data.version}`;
      }
    })
    .catch(() => {
      // Fallback to static version text in index.html (e.g. file://)
    });
})();
