const http = require('http');
const path = require('path');

const PORT = 3475;

const HTML = `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AI Skatteoptimeraren</title>
<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg: #0f172a; --bg2: #1e293b; --bg3: #334155;
  --accent: #3b82f6; --accent2: #60a5fa; --accent-dim: #1e40af;
  --text: #e2e8f0; --text2: #94a3b8; --text3: #64748b;
  --green: #22c55e; --yellow: #eab308; --red: #ef4444;
  --border: #475569; --radius: 10px;
}
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; min-height: 100vh; }
.container { max-width: 900px; margin: 0 auto; padding: 20px; }
header { text-align: center; padding: 30px 0 20px; }
header h1 { font-size: 2rem; color: var(--accent2); margin-bottom: 4px; }
header p { color: var(--text2); font-size: 0.95rem; }
.tabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 24px 0 20px; border-bottom: 2px solid var(--bg3); padding-bottom: 0; }
.tab { padding: 10px 16px; background: transparent; color: var(--text2); border: none; cursor: pointer; font-size: 0.85rem; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all .2s; white-space: nowrap; }
.tab:hover { color: var(--text); background: var(--bg2); }
.tab.active { color: var(--accent2); border-bottom-color: var(--accent); font-weight: 600; }
.panel { display: none; }
.panel.active { display: block; }
.card { background: var(--bg2); border-radius: var(--radius); padding: 24px; margin-bottom: 20px; border: 1px solid var(--bg3); }
.card h2 { font-size: 1.2rem; color: var(--accent2); margin-bottom: 16px; }
.card h3 { font-size: 1rem; color: var(--text); margin: 16px 0 10px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 0.8rem; color: var(--text2); font-weight: 500; }
.field input, .field select { background: var(--bg); border: 1px solid var(--bg3); color: var(--text); padding: 10px 12px; border-radius: 6px; font-size: 1rem; outline: none; transition: border .2s; }
.field input:focus, .field select:focus { border-color: var(--accent); }
.field small { color: var(--text3); font-size: 0.75rem; }
.btn { background: var(--accent); color: #fff; border: none; padding: 12px 28px; border-radius: 6px; font-size: 1rem; cursor: pointer; font-weight: 600; transition: background .2s; margin-top: 8px; }
.btn:hover { background: var(--accent-dim); }
.result { margin-top: 20px; }
table { width: 100%; border-collapse: collapse; margin-top: 12px; }
th, td { padding: 10px 12px; text-align: right; border-bottom: 1px solid var(--bg3); font-size: 0.9rem; }
th { color: var(--text2); font-weight: 600; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; }
td:first-child, th:first-child { text-align: left; }
tr:hover td { background: rgba(59,130,246,0.05); }
.highlight { background: rgba(34,197,94,0.1); }
.highlight td { font-weight: 600; color: var(--green); }
.summary-box { background: var(--bg); border: 1px solid var(--accent-dim); border-radius: var(--radius); padding: 20px; margin-top: 16px; }
.summary-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--bg3); }
.summary-row:last-child { border-bottom: none; }
.summary-row .label { color: var(--text2); }
.summary-row .value { font-weight: 600; }
.big-number { font-size: 2rem; font-weight: 700; color: var(--green); text-align: center; margin: 16px 0; }
.big-number small { font-size: 0.9rem; color: var(--text2); display: block; font-weight: 400; }
.traffic { display: inline-block; width: 14px; height: 14px; border-radius: 50%; margin-right: 8px; vertical-align: middle; }
.traffic.green { background: var(--green); box-shadow: 0 0 8px rgba(34,197,94,0.4); }
.traffic.yellow { background: var(--yellow); box-shadow: 0 0 8px rgba(234,179,8,0.4); }
.traffic.red { background: var(--red); box-shadow: 0 0 8px rgba(239,68,68,0.4); }
.rec { padding: 14px 16px; border-radius: 6px; margin-top: 12px; font-size: 0.95rem; }
.rec.good { background: rgba(34,197,94,0.1); border-left: 4px solid var(--green); }
.rec.warn { background: rgba(234,179,8,0.1); border-left: 4px solid var(--yellow); }
.rec.bad { background: rgba(239,68,68,0.1); border-left: 4px solid var(--red); }
.timeline { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.timeline-item { flex: 1; min-width: 100px; text-align: center; padding: 12px 8px; background: var(--bg); border-radius: 6px; border: 1px solid var(--bg3); }
.timeline-item .year { font-size: 0.8rem; color: var(--text2); }
.timeline-item .amount { font-weight: 600; font-size: 0.95rem; color: var(--accent2); }
.compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
.compare-card { background: var(--bg); border-radius: var(--radius); padding: 20px; border: 1px solid var(--bg3); }
.compare-card h4 { text-align: center; font-size: 1.1rem; margin-bottom: 12px; color: var(--accent2); }
.compare-card.winner { border-color: var(--green); box-shadow: 0 0 16px rgba(34,197,94,0.15); }
.compare-card.winner h4 { color: var(--green); }
footer { text-align: center; padding: 30px 0; color: var(--text3); font-size: 0.8rem; }
@media (max-width: 640px) {
  .tabs { gap: 0; }
  .tab { padding: 8px 10px; font-size: 0.75rem; }
  .grid { grid-template-columns: 1fr; }
  .compare-grid { grid-template-columns: 1fr; }
  header h1 { font-size: 1.5rem; }
  .card { padding: 16px; }
}
@media print {
  body { background: #fff; color: #000; }
  .tabs { display: none; }
  .panel { display: block !important; page-break-inside: avoid; margin-bottom: 20px; }
  .card { border: 1px solid #ccc; background: #fff; }
  .btn { display: none; }
  th, td { border-bottom: 1px solid #ccc; }
  .summary-box { border: 1px solid #ccc; background: #f9f9f9; }
}
</style>
</head>
<body>
<div class="container">
<header>
  <h1>AI Skatteoptimeraren</h1>
  <p>Skatteoptimering for svenska smaforetagare &mdash; AB &amp; EF</p>
</header>

<div class="tabs">
  <button class="tab active" onclick="showTab(0)">Lon/Utdelning</button>
  <button class="tab" onclick="showTab(1)">EF vs AB</button>
  <button class="tab" onclick="showTab(2)">Periodiseringsfond</button>
  <button class="tab" onclick="showTab(3)">Pensionsavdrag</button>
  <button class="tab" onclick="showTab(4)">Total besparing</button>
</div>

<!-- TAB 0: Lon/Utdelning -->
<div class="panel active" id="panel0">
<div class="card">
  <h2>Lon/Utdelning-optimering (AB)</h2>
  <p style="color:var(--text2);font-size:0.9rem;margin-bottom:16px">Hitta den optimala fordelningen mellan lon och utdelning enligt 3:12-reglerna.</p>
  <div class="grid">
    <div class="field">
      <label>Omsattning (kr)</label>
      <input type="text" id="lu_oms" value="2 000 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Vinst fore lon (kr)</label>
      <input type="text" id="lu_vinst" value="1 000 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Onskad lon (kr/ar)</label>
      <input type="text" id="lu_lon" value="600 000" oninput="fmtInput(this)">
      <small>For berakning av alternativ</small>
    </div>
    <div class="field">
      <label>Kommunalskatt (%)</label>
      <input type="number" id="lu_komm" value="32" step="0.1" min="28" max="36">
    </div>
  </div>
  <button class="btn" onclick="calcLU()">Berakna optimering</button>
  <div class="result" id="lu_result"></div>
</div>
</div>

<!-- TAB 1: EF vs AB -->
<div class="panel" id="panel1">
<div class="card">
  <h2>EF vs AB &mdash; Jamforelse</h2>
  <p style="color:var(--text2);font-size:0.9rem;margin-bottom:16px">Jamfor total skatteborda for enskild firma och aktiebolag vid samma vinst.</p>
  <div class="grid">
    <div class="field">
      <label>Omsattning (kr)</label>
      <input type="text" id="ef_oms" value="1 500 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Vinst fore lon/egenavgifter (kr)</label>
      <input type="text" id="ef_vinst" value="800 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Kommunalskatt (%)</label>
      <input type="number" id="ef_komm" value="32" step="0.1" min="28" max="36">
    </div>
  </div>
  <button class="btn" onclick="calcEFAB()">Jamfor</button>
  <div class="result" id="ef_result"></div>
</div>
</div>

<!-- TAB 2: Periodiseringsfond -->
<div class="panel" id="panel2">
<div class="card">
  <h2>Periodiseringsfond</h2>
  <p style="color:var(--text2);font-size:0.9rem;margin-bottom:16px">Berakna optimal avsattning och skatteeffekt av periodiseringsfonder.</p>
  <div class="grid">
    <div class="field">
      <label>Vinst fore avsattning (kr)</label>
      <input type="text" id="pf_vinst" value="600 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Foretagsform</label>
      <select id="pf_form">
        <option value="ef">Enskild firma (EF)</option>
        <option value="ab">Aktiebolag (AB)</option>
      </select>
    </div>
    <div class="field">
      <label>Kommunalskatt (%)</label>
      <input type="number" id="pf_komm" value="32" step="0.1" min="28" max="36">
    </div>
  </div>
  <h3 style="margin-top:20px">Befintliga fonder (valfritt)</h3>
  <p style="color:var(--text3);font-size:0.8rem;margin-bottom:12px">Ange belopp for befintliga periodiseringsfonder per ar.</p>
  <div class="grid">
    <div class="field"><label>2020 (aterfor 2026)</label><input type="text" id="pf_f0" value="0" oninput="fmtInput(this)"></div>
    <div class="field"><label>2021 (aterfor 2027)</label><input type="text" id="pf_f1" value="0" oninput="fmtInput(this)"></div>
    <div class="field"><label>2022 (aterfor 2028)</label><input type="text" id="pf_f2" value="0" oninput="fmtInput(this)"></div>
    <div class="field"><label>2023 (aterfor 2029)</label><input type="text" id="pf_f3" value="0" oninput="fmtInput(this)"></div>
    <div class="field"><label>2024 (aterfor 2030)</label><input type="text" id="pf_f4" value="0" oninput="fmtInput(this)"></div>
    <div class="field"><label>2025 (aterfor 2031)</label><input type="text" id="pf_f5" value="0" oninput="fmtInput(this)"></div>
  </div>
  <button class="btn" onclick="calcPF()">Berakna</button>
  <div class="result" id="pf_result"></div>
</div>
</div>

<!-- TAB 3: Pensionsavdrag -->
<div class="panel" id="panel3">
<div class="card">
  <h2>Pensionsavdrag</h2>
  <p style="color:var(--text2);font-size:0.9rem;margin-bottom:16px">Berakna skattereduktion vid pensionsavsattningar.</p>
  <div class="grid">
    <div class="field">
      <label>Inkomst av naringsverksamhet/tjanst (kr)</label>
      <input type="text" id="pe_ink" value="600 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Befintliga pensionsavsattningar (kr/ar)</label>
      <input type="text" id="pe_bef" value="0" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Kommunalskatt (%)</label>
      <input type="number" id="pe_komm" value="32" step="0.1" min="28" max="36">
    </div>
  </div>
  <button class="btn" onclick="calcPension()">Berakna</button>
  <div class="result" id="pe_result"></div>
</div>
</div>

<!-- TAB 4: Total besparing -->
<div class="panel" id="panel4">
<div class="card">
  <h2>Total skattebesparingspotential</h2>
  <p style="color:var(--text2);font-size:0.9rem;margin-bottom:16px">Kombinerad oversikt av alla optimeringsmojligheter.</p>
  <div class="grid">
    <div class="field">
      <label>Foretagsform</label>
      <select id="tot_form">
        <option value="ab">Aktiebolag (AB)</option>
        <option value="ef">Enskild firma (EF)</option>
      </select>
    </div>
    <div class="field">
      <label>Omsattning (kr)</label>
      <input type="text" id="tot_oms" value="2 000 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Vinst (kr)</label>
      <input type="text" id="tot_vinst" value="800 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Nuvarande lon (kr, AB)</label>
      <input type="text" id="tot_lon" value="500 000" oninput="fmtInput(this)">
    </div>
    <div class="field">
      <label>Kommunalskatt (%)</label>
      <input type="number" id="tot_komm" value="32" step="0.1" min="28" max="36">
    </div>
  </div>
  <button class="btn" onclick="calcTotal()">Berakna total besparing</button>
  <div class="result" id="tot_result"></div>
</div>
</div>

<footer>
  AI Skatteoptimeraren &mdash; Verktyget ersatter inte professionell skatteradgivning.<br>
  Skattesatser baserade pa 2025/2026 ars regler.
</footer>
</div>

<script>
// Constants
const ARBETSGIVARAVGIFT = 0.3142;
const EGENAVGIFTER = 0.2897;
const BOLAGSSKATT = 0.206;
const UTDELNING_SKATT = 0.20;
const STATLIG_SKATT = 0.20;
const STATLIG_GRANS = 598500;
const SCHABLONBELOPP = 204325;
const PENSION_MAX_PCT = 0.35;
const PENSION_MAX_KR = 600000;
const PF_EF_PCT = 0.30;
const PF_AB_PCT = 0.25;

function parseNum(el) {
  if (typeof el === 'string') return parseInt(el.replace(/\\s/g,''),10)||0;
  return parseInt(el.value.replace(/\\s/g,''),10)||0;
}
function fmt(n) {
  return Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');
}
function fmtInput(el) {
  let v = el.value.replace(/\\D/g,'');
  if (!v) { el.value=''; return; }
  el.value = parseInt(v,10).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');
}
function pct(n) { return (n*100).toFixed(1)+'%'; }

function showTab(i) {
  document.querySelectorAll('.tab').forEach((t,idx)=>t.classList.toggle('active',idx===i));
  document.querySelectorAll('.panel').forEach((p,idx)=>p.classList.toggle('active',idx===i));
}

// ---- TAB 0: Lon/Utdelning ----
function calcLU() {
  const vinst = parseNum(document.getElementById('lu_vinst'));
  const komm = parseFloat(document.getElementById('lu_komm').value)/100;
  if (vinst <= 0) return;

  const scenarios = [];
  const steps = [0, 200000, 300000, 400000, 500000, 600000, 700000, 800000];
  for (let lon of steps) {
    if (lon > vinst) continue;
    const s = calcABScenario(vinst, lon, komm);
    scenarios.push(s);
  }

  // Find optimal
  let best = scenarios[0];
  for (let s of scenarios) {
    if (s.totalSkatt < best.totalSkatt) best = s;
  }

  let html = '<h3>Jamforelse av lon/utdelning-scenarion</h3>';
  html += '<div style="overflow-x:auto"><table><tr><th>Lon (kr)</th><th>Arbetsgivaravg.</th><th>Skatt pa lon</th><th>Utdelning</th><th>Skatt pa utd.</th><th>Total skatt</th><th>Kvar efter skatt</th></tr>';
  for (let s of scenarios) {
    const cls = s === best ? ' class="highlight"' : '';
    html += '<tr'+cls+'><td>'+fmt(s.lon)+'</td><td>'+fmt(s.agAvg)+'</td><td>'+fmt(s.lonSkatt)+'</td><td>'+fmt(s.utdelning)+'</td><td>'+fmt(s.utdSkatt)+'</td><td>'+fmt(s.totalSkatt)+'</td><td>'+fmt(s.kvar)+'</td></tr>';
  }
  html += '</table></div>';

  html += '<div class="summary-box"><div class="summary-row"><span class="label">Optimal lon</span><span class="value">'+fmt(best.lon)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Optimal utdelning</span><span class="value">'+fmt(best.utdelning)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Total skatt (optimal)</span><span class="value">'+fmt(best.totalSkatt)+' kr ('+pct(best.totalSkatt/vinst)+')</span></div>';
  html += '<div class="summary-row"><span class="label">Kvar efter alla skatter</span><span class="value" style="color:var(--green)">'+fmt(best.kvar)+' kr</span></div></div>';

  const worst = scenarios[scenarios.length-1] || scenarios[0];
  if (best !== worst) {
    const saving = worst.totalSkatt - best.totalSkatt;
    if (saving > 0) {
      html += '<div class="rec good">Genom att valja optimal lon pa '+fmt(best.lon)+' kr istallet for '+fmt(worst.lon)+' kr sparar du <strong>'+fmt(saving)+' kr</strong> per ar i skatt.</div>';
    }
  }

  document.getElementById('lu_result').innerHTML = html;
}

function calcABScenario(vinstForeLon, lon, komm) {
  const agAvg = lon * ARBETSGIVARAVGIFT;
  const totalLonKostnad = lon + agAvg;
  const vinstEfterLon = Math.max(0, vinstForeLon - totalLonKostnad);
  const bolagsskatt = vinstEfterLon * BOLAGSSKATT;
  const utdelning = vinstEfterLon - bolagsskatt;

  // Skatt pa lon
  let lonSkatt = lon * komm;
  if (lon > STATLIG_GRANS) lonSkatt += (lon - STATLIG_GRANS) * STATLIG_SKATT;

  // Skatt pa utdelning (3:12)
  let utdSkatt = 0;
  if (utdelning <= SCHABLONBELOPP) {
    utdSkatt = utdelning * UTDELNING_SKATT;
  } else {
    utdSkatt = SCHABLONBELOPP * UTDELNING_SKATT;
    const over = utdelning - SCHABLONBELOPP;
    // Over gransbeloppet beskattas som tjanst (~30% effektiv for forenkling, actually kommunalskatt + ev statlig)
    utdSkatt += over * (komm + (lon + over > STATLIG_GRANS ? STATLIG_SKATT : 0));
  }

  const totalSkatt = agAvg + lonSkatt + bolagsskatt + utdSkatt;
  const kvar = vinstForeLon - totalSkatt;
  return { lon, agAvg, lonSkatt, utdelning, utdSkatt, bolagsskatt, totalSkatt, kvar };
}

// ---- TAB 1: EF vs AB ----
function calcEFAB() {
  const vinst = parseNum(document.getElementById('ef_vinst'));
  const komm = parseFloat(document.getElementById('ef_komm').value)/100;
  if (vinst <= 0) return;

  // EF calculation
  const efEgenavg = vinst * EGENAVGIFTER / (1 + EGENAVGIFTER); // egenavgifter beraknas pa nettot
  const efNetto = vinst - efEgenavg;
  let efKommSkatt = efNetto * komm;
  let efStatlig = 0;
  if (efNetto > STATLIG_GRANS) efStatlig = (efNetto - STATLIG_GRANS) * STATLIG_SKATT;
  const efTotalSkatt = efEgenavg + efKommSkatt + efStatlig;
  const efKvar = vinst - efTotalSkatt;
  const efSkattPct = efTotalSkatt / vinst;

  // AB: optimal scenario - take salary up to statlig grans, rest as utdelning
  const optLon = Math.min(vinst / (1 + ARBETSGIVARAVGIFT), STATLIG_GRANS);
  const abScenario = calcABScenario(vinst, optLon, komm);

  const abBetter = abScenario.totalSkatt < efTotalSkatt;
  const diff = Math.abs(abScenario.totalSkatt - efTotalSkatt);

  let html = '<div class="compare-grid">';

  // EF card
  html += '<div class="compare-card'+(abBetter?'':' winner')+'"><h4>Enskild firma (EF)</h4>';
  html += '<div class="summary-row"><span class="label">Vinst</span><span class="value">'+fmt(vinst)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Egenavgifter</span><span class="value">'+fmt(efEgenavg)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Kommunalskatt</span><span class="value">'+fmt(efKommSkatt)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Statlig skatt</span><span class="value">'+fmt(efStatlig)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Total skatt</span><span class="value" style="color:var(--yellow)">'+fmt(efTotalSkatt)+' kr ('+pct(efSkattPct)+')</span></div>';
  html += '<div class="summary-row"><span class="label">Kvar</span><span class="value" style="color:var(--green)">'+fmt(efKvar)+' kr</span></div>';
  html += '</div>';

  // AB card
  html += '<div class="compare-card'+(abBetter?' winner':'')+'"><h4>Aktiebolag (AB)</h4>';
  html += '<div class="summary-row"><span class="label">Lon (optimal)</span><span class="value">'+fmt(abScenario.lon)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Arbetsgivaravgift</span><span class="value">'+fmt(abScenario.agAvg)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Loneskatt</span><span class="value">'+fmt(abScenario.lonSkatt)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Bolagsskatt</span><span class="value">'+fmt(abScenario.bolagsskatt)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Utdelningsskatt</span><span class="value">'+fmt(abScenario.utdSkatt)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Total skatt</span><span class="value" style="color:var(--yellow)">'+fmt(abScenario.totalSkatt)+' kr ('+pct(abScenario.totalSkatt/vinst)+')</span></div>';
  html += '<div class="summary-row"><span class="label">Kvar</span><span class="value" style="color:var(--green)">'+fmt(abScenario.kvar)+' kr</span></div>';
  html += '</div></div>';

  const winner = abBetter ? 'AB' : 'EF';
  html += '<div class="rec good"><strong>'+winner+'</strong> ger lagst skatt vid denna vinstniva. Skillnad: <strong>'+fmt(diff)+' kr</strong> per ar.</div>';

  // Break-even estimate
  html += '<h3 style="margin-top:20px">Break-even analys</h3>';
  html += '<p style="color:var(--text2);font-size:0.9rem">Vid lagre vinster ar EF oftast fordelaktigt (enklare/billigare). AB blir fordelaktigt nar vinsten overstiger ca 500 000 - 600 000 kr, tack vare lagre bolagsskatt och moj lighet till utdelning inom gransbeloppet.</p>';

  // Quick break-even table
  html += '<table><tr><th>Vinst</th><th>EF total skatt</th><th>AB total skatt</th><th>Billigast</th></tr>';
  for (let v of [300000,500000,700000,1000000,1500000,2000000]) {
    const efEa = v * EGENAVGIFTER / (1 + EGENAVGIFTER);
    const efN = v - efEa;
    let efS = efEa + efN * komm;
    if (efN > STATLIG_GRANS) efS += (efN - STATLIG_GRANS) * STATLIG_SKATT;
    const abL = Math.min(v / (1 + ARBETSGIVARAVGIFT), STATLIG_GRANS);
    const ab = calcABScenario(v, abL, komm);
    const w = ab.totalSkatt < efS ? 'AB' : 'EF';
    html += '<tr><td>'+fmt(v)+'</td><td>'+fmt(efS)+'</td><td>'+fmt(ab.totalSkatt)+'</td><td><strong>'+w+'</strong></td></tr>';
  }
  html += '</table>';

  document.getElementById('ef_result').innerHTML = html;
}

// ---- TAB 2: Periodiseringsfond ----
function calcPF() {
  const vinst = parseNum(document.getElementById('pf_vinst'));
  const form = document.getElementById('pf_form').value;
  const komm = parseFloat(document.getElementById('pf_komm').value)/100;
  if (vinst <= 0) return;

  const maxPct = form === 'ef' ? PF_EF_PCT : PF_AB_PCT;
  const maxAvsattning = Math.round(vinst * maxPct);

  // Tax saved
  let skattSats;
  if (form === 'ab') {
    skattSats = BOLAGSSKATT;
  } else {
    const efNetto = vinst * (1 / (1 + EGENAVGIFTER));
    skattSats = komm + (efNetto > STATLIG_GRANS ? STATLIG_SKATT : 0);
  }
  const skattBesparing = Math.round(maxAvsattning * skattSats);

  let html = '<div class="summary-box">';
  html += '<div class="summary-row"><span class="label">Vinst fore avsattning</span><span class="value">'+fmt(vinst)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Max avsattning ('+Math.round(maxPct*100)+'%)</span><span class="value">'+fmt(maxAvsattning)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Vinst efter avsattning</span><span class="value">'+fmt(vinst - maxAvsattning)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Skattebesparing i ar</span><span class="value" style="color:var(--green)">'+fmt(skattBesparing)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Aterforing senast</span><span class="value">ar '+(2026+6)+' (6 ar)</span></div>';
  html += '</div>';

  html += '<div class="rec good">Genom att satta av <strong>'+fmt(maxAvsattning)+' kr</strong> i periodiseringsfond minskar du arets skatt med <strong>'+fmt(skattBesparing)+' kr</strong>. Beloppet ska aterforas inom 6 ar.</div>';

  // Show different avsattning levels
  html += '<h3>Olika avsattningsniv&aring;er</h3>';
  html += '<table><tr><th>Avsattning</th><th>% av vinst</th><th>Vinst efter</th><th>Skattebesparing</th></tr>';
  for (let pctLvl of [0.05, 0.10, 0.15, 0.20, 0.25, 0.30]) {
    if (pctLvl > maxPct) continue;
    const avs = Math.round(vinst * pctLvl);
    const sav = Math.round(avs * skattSats);
    const cls = pctLvl === maxPct ? ' class="highlight"' : '';
    html += '<tr'+cls+'><td>'+fmt(avs)+' kr</td><td>'+Math.round(pctLvl*100)+'%</td><td>'+fmt(vinst-avs)+' kr</td><td>'+fmt(sav)+' kr</td></tr>';
  }
  html += '</table>';

  // Existing funds timeline
  const funds = [];
  for (let i = 0; i < 6; i++) {
    const val = parseNum(document.getElementById('pf_f'+i));
    if (val > 0) funds.push({ year: 2020+i, returnYear: 2026+i, amount: val });
  }
  if (funds.length > 0) {
    html += '<h3>Befintliga fonder &mdash; Tidslinje</h3>';
    html += '<div class="timeline">';
    for (let f of funds) {
      html += '<div class="timeline-item"><div class="year">Avsatt '+f.year+'</div><div class="amount">'+fmt(f.amount)+' kr</div><div class="year" style="color:var(--yellow)">Aterfor '+f.returnYear+'</div></div>';
    }
    html += '</div>';
    const totalFunds = funds.reduce((s,f)=>s+f.amount,0);
    html += '<p style="margin-top:12px;color:var(--text2)">Totalt i fonder: <strong>'+fmt(totalFunds)+' kr</strong></p>';
  }

  document.getElementById('pf_result').innerHTML = html;
}

// ---- TAB 3: Pension ----
function calcPension() {
  const inkomst = parseNum(document.getElementById('pe_ink'));
  const bef = parseNum(document.getElementById('pe_bef'));
  const komm = parseFloat(document.getElementById('pe_komm').value)/100;
  if (inkomst <= 0) return;

  const maxAvdrag = Math.min(Math.round(inkomst * PENSION_MAX_PCT), PENSION_MAX_KR);
  const kvarUtrymme = Math.max(0, maxAvdrag - bef);

  let marginalSkatt = komm;
  if (inkomst > STATLIG_GRANS) marginalSkatt += STATLIG_SKATT;

  let html = '<div class="summary-box">';
  html += '<div class="summary-row"><span class="label">Inkomst</span><span class="value">'+fmt(inkomst)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Max pensionsavdrag (35%)</span><span class="value">'+fmt(maxAvdrag)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Befintliga avsattningar</span><span class="value">'+fmt(bef)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Kvar att satta av</span><span class="value" style="color:var(--accent2)">'+fmt(kvarUtrymme)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Marginalskatt</span><span class="value">'+pct(marginalSkatt)+'</span></div>';
  html += '<div class="summary-row"><span class="label">Skattereduktion vid max</span><span class="value" style="color:var(--green)">'+fmt(Math.round(kvarUtrymme * marginalSkatt))+' kr</span></div>';
  html += '</div>';

  // Table with different levels
  html += '<h3>Skattereduktion vid olika niv&aring;er</h3>';
  html += '<table><tr><th>Avsattning</th><th>Skattereduktion</th><th>Kostnad efter skatt</th></tr>';
  const levels = [50000, 100000, 150000, 200000, 300000, 400000, 500000, 600000];
  for (let l of levels) {
    if (l > maxAvdrag) continue;
    if (l <= bef) continue;
    const extra = l - bef;
    const reduction = Math.round(extra * marginalSkatt);
    const netCost = extra - reduction;
    const cls = l === maxAvdrag ? ' class="highlight"' : '';
    html += '<tr'+cls+'><td>'+fmt(l)+' kr</td><td>'+fmt(reduction)+' kr</td><td>'+fmt(netCost)+' kr</td></tr>';
  }
  html += '</table>';

  // Recommendation
  if (kvarUtrymme > 0) {
    if (inkomst > STATLIG_GRANS) {
      html += '<div class="rec good">Med en inkomst over '+fmt(STATLIG_GRANS)+' kr har du hog marginalskatt ('+pct(marginalSkatt)+'). Pensionsavsattning ger <strong>stor skatteeffekt</strong> &mdash; varje insatt 1 000 kr kostar dig bara '+fmt(Math.round(1000*(1-marginalSkatt)))+' kr efter skatt.</div>';
    } else {
      html += '<div class="rec warn">Din marginalskatt ar '+pct(marginalSkatt)+'. Pensionsavsattning ger god effekt men inte lika stor som vid hogre inkomst. Overvaag att oka inkomsten forst.</div>';
    }
  } else {
    html += '<div class="rec warn">Du har redan natt maxgrans for pensionsavdrag.</div>';
  }

  document.getElementById('pe_result').innerHTML = html;
}

// ---- TAB 4: Total ----
function calcTotal() {
  const form = document.getElementById('tot_form').value;
  const vinst = parseNum(document.getElementById('tot_vinst'));
  const lon = parseNum(document.getElementById('tot_lon'));
  const komm = parseFloat(document.getElementById('tot_komm').value)/100;
  if (vinst <= 0) return;

  // Current tax (naive - all as salary for AB, or plain for EF)
  let currentSkatt, optimizedSkatt;
  const areas = [];

  if (form === 'ab') {
    // Current: take stated lon, rest sits in company
    const curScenario = calcABScenario(vinst, lon, komm);
    currentSkatt = curScenario.totalSkatt;

    // Optimized lon
    const optLon = findOptimalLon(vinst, komm);
    const optScenario = calcABScenario(vinst, optLon, komm);
    const lonSaving = currentSkatt - optScenario.totalSkatt;
    optimizedSkatt = optScenario.totalSkatt;

    areas.push({ name: 'Lon/Utdelning-optimering', saving: Math.max(0, lonSaving), status: lonSaving > 10000 ? 'green' : lonSaving > 0 ? 'yellow' : 'red', desc: 'Optimal lon: '+fmt(optLon)+' kr' });

    // Periodiseringsfond
    const pfVinst = Math.max(0, vinst - optLon * (1 + ARBETSGIVARAVGIFT));
    const pfMax = Math.round(pfVinst * PF_AB_PCT);
    const pfSaving = Math.round(pfMax * BOLAGSSKATT);
    areas.push({ name: 'Periodiseringsfond', saving: pfSaving, status: pfSaving > 10000 ? 'green' : pfSaving > 0 ? 'yellow' : 'red', desc: 'Avsattning: '+fmt(pfMax)+' kr' });
    optimizedSkatt -= pfSaving;

    // Pension
    const pensionMax = Math.min(Math.round(optLon * PENSION_MAX_PCT), PENSION_MAX_KR);
    const pMarginal = komm + (optLon > STATLIG_GRANS ? STATLIG_SKATT : 0);
    const pensionSaving = Math.round(pensionMax * pMarginal);
    areas.push({ name: 'Pensionsavdrag', saving: pensionSaving, status: pensionSaving > 20000 ? 'green' : pensionSaving > 5000 ? 'yellow' : 'red', desc: 'Max avsattning: '+fmt(pensionMax)+' kr' });
    optimizedSkatt -= pensionSaving;

  } else {
    // EF
    const efEgenavg = vinst * EGENAVGIFTER / (1 + EGENAVGIFTER);
    const efNetto = vinst - efEgenavg;
    let efS = efEgenavg + efNetto * komm;
    if (efNetto > STATLIG_GRANS) efS += (efNetto - STATLIG_GRANS) * STATLIG_SKATT;
    currentSkatt = efS;
    optimizedSkatt = efS;

    // Periodiseringsfond
    const pfMax = Math.round(vinst * PF_EF_PCT);
    const efSkattSats = komm + (efNetto > STATLIG_GRANS ? STATLIG_SKATT : 0);
    const pfSaving = Math.round(pfMax * efSkattSats);
    areas.push({ name: 'Periodiseringsfond', saving: pfSaving, status: pfSaving > 10000 ? 'green' : pfSaving > 0 ? 'yellow' : 'red', desc: 'Avsattning: '+fmt(pfMax)+' kr' });
    optimizedSkatt -= pfSaving;

    // Pension
    const pensionMax = Math.min(Math.round(efNetto * PENSION_MAX_PCT), PENSION_MAX_KR);
    const pMarginal = komm + (efNetto > STATLIG_GRANS ? STATLIG_SKATT : 0);
    const pensionSaving = Math.round(pensionMax * pMarginal);
    areas.push({ name: 'Pensionsavdrag', saving: pensionSaving, status: pensionSaving > 20000 ? 'green' : pensionSaving > 5000 ? 'yellow' : 'red', desc: 'Max avsattning: '+fmt(pensionMax)+' kr' });
    optimizedSkatt -= pensionSaving;

    // EF vs AB
    const optLon = Math.min(vinst / (1 + ARBETSGIVARAVGIFT), STATLIG_GRANS);
    const abSc = calcABScenario(vinst, optLon, komm);
    const abSaving = efS - abSc.totalSkatt;
    if (abSaving > 0) {
      areas.push({ name: 'Byta till AB', saving: Math.round(abSaving), status: abSaving > 30000 ? 'green' : abSaving > 10000 ? 'yellow' : 'red', desc: 'AB ger lagre skatt vid denna vinstniva' });
    }
  }

  const totalSaving = Math.max(0, currentSkatt - optimizedSkatt);

  let html = '<div class="big-number">'+fmt(totalSaving)+' kr/ar<small>i potentiell skattebesparing</small></div>';

  html += '<div class="summary-box">';
  html += '<div class="summary-row"><span class="label">Nuvarande uppskattad skatt</span><span class="value" style="color:var(--red)">'+fmt(currentSkatt)+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Optimerad skatt</span><span class="value" style="color:var(--green)">'+fmt(Math.max(0,optimizedSkatt))+' kr</span></div>';
  html += '<div class="summary-row"><span class="label">Total besparing</span><span class="value" style="color:var(--green);font-size:1.2rem">'+fmt(totalSaving)+' kr</span></div>';
  html += '</div>';

  html += '<h3 style="margin-top:20px">Optimeringsomraden</h3>';
  html += '<table><tr><th>Omrade</th><th>Status</th><th>Besparing</th><th>Detalj</th></tr>';
  for (let a of areas) {
    html += '<tr><td>'+a.name+'</td><td><span class="traffic '+a.status+'"></span>'+({green:'Stor potential',yellow:'Viss potential',red:'Liten potential'}[a.status])+'</td><td>'+fmt(a.saving)+' kr</td><td>'+a.desc+'</td></tr>';
  }
  html += '</table>';

  // Recommendations
  html += '<h3 style="margin-top:20px">Rekommendationer</h3>';
  const sorted = [...areas].sort((a,b)=>b.saving-a.saving);
  for (let a of sorted) {
    if (a.saving > 0) {
      html += '<div class="rec '+(a.status==='green'?'good':a.status==='yellow'?'warn':'bad')+'"><span class="traffic '+a.status+'"></span><strong>'+a.name+':</strong> '+a.desc+' &mdash; besparing <strong>'+fmt(a.saving)+' kr/ar</strong></div>';
    }
  }

  document.getElementById('tot_result').innerHTML = html;
}

function findOptimalLon(vinst, komm) {
  let bestLon = 0, bestSkatt = Infinity;
  for (let lon = 0; lon <= vinst; lon += 10000) {
    const s = calcABScenario(vinst, lon, komm);
    if (s.totalSkatt < bestSkatt) { bestSkatt = s.totalSkatt; bestLon = lon; }
  }
  // Refine
  for (let lon = Math.max(0,bestLon-10000); lon <= Math.min(vinst,bestLon+10000); lon += 1000) {
    const s = calcABScenario(vinst, lon, komm);
    if (s.totalSkatt < bestSkatt) { bestSkatt = s.totalSkatt; bestLon = lon; }
  }
  return bestLon;
}

// Auto-calculate on load
window.addEventListener('load', () => { calcLU(); });
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(HTML);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

server.listen(PORT, () => {
  console.log('AI Skatteoptimeraren running on http://localhost:' + PORT);
});
