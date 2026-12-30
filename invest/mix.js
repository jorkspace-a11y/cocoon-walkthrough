// Figures. Change them here only.
// Cocoon prices: K-Club launch and delivery schedule, as on the Cocoon site (landing/src/property.ts).
// Payment plan: same rules as the Cocoon site's simulator (landing/src/v28/Scheme28.tsx), keep the two in step.
const VILLAS = {
  kokoon: { name: 'Kokoon', price: 349000, delivery: 389000 },
  elegant: { name: 'Elegant Cocoon', price: 369000, delivery: 419000 },
};
const MINIMUM = 0.08; // guaranteed minimum a year on a Cocoon paid in full, first three years
const PLAN = { down: 250000, monthly: 1000, rate: 15 }; // start, paid to the owner each month, projected return %
const FR = { min: 50000, max: 100000, rate: 0.105 };
const WHATSAPP = '6287700151000';
const N = 72; // months on the chart
const TOP = 300000; // top of the chart
const MILESTONES = [[1, '1 month'], [2, '2 months'], [6, '6 months'], [12, '1 year'], [24, '2 years'], [36, '3 years'], [60, '5 years']];

const s = { villa: 'elegant', co: true, pay: 'plan', fr: FR.min, frOn: true, rate: PLAN.rate, at: null };

const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const eur = n => '€' + Math.round(n).toLocaleString('en-US');
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const long = m => [m >= 12 && plural(Math.floor(m / 12), 'year'), m % 12 && plural(m % 12, 'month')].filter(Boolean).join(' ');
const short = m => [m >= 12 && Math.floor(m / 12) + (m >= 24 ? ' yrs' : ' yr'), m % 12 && m % 12 + ' mo'].filter(Boolean).join(' ');

function plan(price, rate) {
  const balance = Math.max(0, price - PLAN.down);
  const monthly = price * rate / 100 / 12;
  const toward = monthly - PLAN.monthly;
  const months = toward > 0 ? Math.ceil(balance / toward) : Infinity;
  const paid = m => (m <= months ? PLAN.monthly * m : PLAN.monthly * months + monthly * (m - months));
  const left = m => Math.max(0, balance - toward * m);
  return { balance, monthly, toward, months, paid, left };
}

/* Option 2: the plan table, the curve and the milestones */
const PLAN_ROWS = [
  ['Early-bird price', v => eur(v.price)],
  ['You pay to start', () => eur(PLAN.down)],
  ['Balance at 0% interest<i>*</i>', (v, p) => eur(p.balance)],
  ['Paid to you from opening<i>*</i>', () => eur(PLAN.monthly) + '<small>a month</small>'],
  ['Villa paid off after', (v, p) => short(p.months) + `<small>at a projected ${s.rate}%</small>`],
  ['Then paid to you', (v, p) => eur(p.monthly) + '<small>a month, projected</small>'],
];

function drawPlan() {
  const keys = Object.keys(VILLAS);
  $('#pl').innerHTML = PLAN_ROWS.map(([label, cell]) => `<tr><th scope="row">${label}</th>` +
    keys.map(k => `<td${k === s.villa ? ' class="on"' : ''}>${cell(VILLAS[k], plan(VILLAS[k].price, s.rate))}</td>`).join('') + '</tr>').join('');
  $$('.pl thead button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.villa));
  const r = $('#rate');
  r.value = s.rate;
  r.style.setProperty('--v', (s.rate - r.min) / (r.max - r.min) * 100 + '%');
  r.setAttribute('aria-valuetext', s.rate + '% a year');
  $('#rate-o').textContent = s.rate + '%';
  const v = VILLAS[s.villa], p = plan(v.price, s.rate);
  $('#cv-n').textContent = v.name;
  $('#ms').innerHTML = MILESTONES.map(([m, label]) =>
    `<tr><th scope="row">${label}</th><td>${eur(p.paid(m))}</td>${p.left(m) ? `<td>${eur(p.left(m))}</td>` : '<td class="z">Paid off</td>'}</tr>`).join('');
  drawCurve();
}

function drawCurve() {
  const el = $('#curve'), v = VILLAS[s.villa], p = plan(v.price, s.rate);
  const W = Math.max(280, el.clientWidth || 640), H = W < 520 ? 300 : 390;
  const L = 54, R = 10, T = 16, B = 30, pw = W - L - R, ph = H - T - B;
  const x = m => L + m / N * pw, y = val => T + ph - val / TOP * ph;
  const f = n => n.toFixed(1);
  const done = Math.min(p.months, N), zero = Math.min(p.balance / p.toward, N);
  let g = '';
  for (let val = 0; val <= TOP; val += 50000) {
    g += `<line class="${val ? 'g' : 'ax'}" x1="${L}" x2="${W - R}" y1="${f(y(val))}" y2="${f(y(val))}"/>`;
    g += `<text x="${L - 8}" y="${f(y(val) + 4)}" text-anchor="end">${val ? '€' + val / 1000 + 'k' : '€0'}</text>`;
  }
  for (let yr = 0; yr <= N / 12; yr += W < 520 ? 2 : 1) {
    g += `<text x="${f(x(yr * 12))}" y="${H - 8}" text-anchor="${yr ? (yr === N / 12 ? 'end' : 'middle') : 'start'}">${yr ? yr + (yr > 1 ? ' yrs' : ' yr') : 'Opening'}</text>`;
  }
  const paid = `M${f(x(0))} ${f(y(0))}L${f(x(done))} ${f(y(p.paid(done)))}L${f(x(N))} ${f(y(p.paid(N)))}`;
  g += `<path class="ar" d="${paid}L${f(x(N))} ${f(y(0))}Z"/>`;
  const side = x(done) - 122 >= L + 4;
  g += `<line class="gd" x1="${f(x(done))}" x2="${f(x(done))}" y1="${f(y(0))}" y2="${T}"/>`;
  g += `<text class="lb" x="${f(x(done) + (side ? -8 : 8))}" y="${T + 12}" text-anchor="${side ? 'end' : 'start'}">Villa paid off</text>`;
  g += `<text x="${f(x(done) + (side ? -8 : 8))}" y="${T + 29}" text-anchor="${side ? 'end' : 'start'}">after ${short(p.months)}</text>`;
  g += `<path class="l" d="M${f(x(0))} ${f(y(p.balance))}L${f(x(zero))} ${f(y(0))}"/><path class="p" d="${paid}"/>`;
  g += `<rect x="${f(x(done) - 5)}" y="${f(y(0) - 5)}" width="10" height="10" fill="var(--cu)" class="dot"/>`;
  g += `<text class="lb" x="${L + 8}" y="${f(y(p.balance) - 10)}">Left to pay</text>`;
  g += `<text class="lb" x="${W - R}" y="${f(y(p.paid(N)) - 12)}" text-anchor="end">Paid to you</text>`;
  const m = s.at == null ? done : s.at;
  g += `<line class="x" x1="${f(x(m))}" x2="${f(x(m))}" y1="${f(y(0))}" y2="${T}"${s.at == null ? ' opacity="0"' : ''}/>`;
  g += `<circle class="dot" cx="${f(x(m))}" cy="${f(y(p.left(m)))}" r="5.5" fill="var(--cu)"/><circle class="dot" cx="${f(x(m))}" cy="${f(y(p.paid(m)))}" r="5.5" fill="var(--cr)"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
  el._geo = { L, pw };
  $('#cv-w').textContent = m ? 'Month ' + m : 'Opening';
  $('#cv-p').textContent = eur(p.paid(m));
  $('#cv-l').textContent = eur(p.left(m));
  el.setAttribute('aria-valuemax', N);
  el.setAttribute('aria-valuenow', m);
  el.setAttribute('aria-valuetext', `${m ? 'Month ' + m : 'Opening'}: paid to you ${eur(p.paid(m))}, left to pay ${eur(p.left(m))}`);
}

/* The options, smallest first */
const GROUPS = [
  { t: 'Fractional programme', d: '10.5% fixed a year, paid monthly', rows: [[null, 'full', FR.min], [null, 'full', FR.max]] },
  { t: 'Start with ' + eur(PLAN.down), d: `Kokoon or Elegant Cocoon. ${eur(PLAN.monthly)} a month from opening<i>*</i>, the rest pays the balance.`, rows: [['', 'plan', 0], ['', 'plan', FR.min], ['', 'plan', FR.max]] },
  ...Object.keys(VILLAS).map(k => ({ t: VILLAS[k].name + ', paid in full', d: '8% guaranteed minimum a year, first three years<i>*</i>', rows: [[k, 'full', 0], [k, 'full', FR.min], [k, 'full', FR.max]] })),
];
const SCALE = VILLAS.elegant.price + FR.max;

function buildOptions() {
  $('#ops').insertAdjacentHTML('beforeend', GROUPS.map(gr => `<div class="og"><div><h4>${gr.t}</h4><p>${gr.d}</p></div><div>` + gr.rows.map(([k, pay, fr]) => {
    const co = k === null ? 0 : pay === 'plan' ? PLAN.down : VILLAS[k].price;
    const month = (k === null ? 0 : pay === 'plan' ? PLAN.monthly : co * MINIMUM / 12) + fr * FR.rate / 12;
    const label = k === null ? (fr === FR.min ? 'The minimum' : 'The maximum') : fr ? `With ${eur(fr)} fractional` : 'On its own';
    const seg = (val, cls) => val ? `<span class="${cls}" style="width:calc((100% - 96px)*${(val / SCALE).toFixed(4)})"></span>` : '';
    return `<button type="button" class="op" data-k="${k === null ? 'none' : k}" data-pay="${pay}" data-fr="${fr}" aria-label="${gr.t.replace(', paid', ' paid')}, ${label.toLowerCase()}: you put in ${eur(co + fr)}, ${eur(month)} a month"><span>${label}</span>` +
      `<span class="br">${seg(co, 'c')}${seg(fr, 'f')}<b>${eur(co + fr)}</b></span><span class="mo">${eur(month)}</span></button>`;
  }).join('') + '</div></div>').join(''));
}

/* The mix table */
function drawMix() {
  const v = VILLAS[s.villa], p = plan(v.price, s.rate), onPlan = s.co && s.pay === 'plan';
  const coIn = !s.co ? 0 : onPlan ? PLAN.down : v.price;
  const coAt = m => (!s.co ? 0 : onPlan ? p.paid(m) : v.price * MINIMUM / 12 * m);
  const frIn = s.frOn ? s.fr : 0, frAt = m => frIn * FR.rate / 12 * m;
  const put = coIn + frIn, at = m => coAt(m) + frAt(m);
  const fill = (id, i, f) => {
    const r = $(id);
    $('.i', r).textContent = eur(i);
    $('.m', r).textContent = eur(f(1));
    $('.y', r).textContent = eur(f(12));
    $('.z', r).textContent = eur(f(36));
    r.classList.toggle('off', !i);
  };
  fill('#r-co', coIn, coAt);
  fill('#r-fr', frIn, frAt);
  fill('#r-to', put, at);
  $('#d-co').innerHTML = !s.co ? 'No Cocoon in this mix'
    : onPlan ? `${v.name}. Its rental income pays the balance of ${eur(p.balance)} in ${long(p.months)} at a projected ${s.rate}% a year, then about ${eur(p.monthly)} a month comes to you.`
    : `${v.name} at its early-bird price, 8% guaranteed minimum a year for three years<i>*</i>`;
  $('#d-to').textContent = !put ? 'Choose a Cocoon or the fractional programme'
    : onPlan ? `About ${eur(p.monthly + frAt(1))} a month once the villa is paid, after ${long(p.months)} (projected)`
    : (at(12) / put * 100).toFixed(1) + '% a year on what you put in';
  $$('#seg-v button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (s.co ? s.villa : '')));
  $$('#seg-p button').forEach(b => { b.setAttribute('aria-pressed', s.co && b.dataset.p === s.pay); b.disabled = !s.co; });
  $('#r-fr .sw').setAttribute('aria-checked', s.frOn);
  const range = $('#r-fr input');
  range.value = s.fr;
  range.disabled = !s.frOn;
  range.style.setProperty('--v', (s.fr - FR.min) / (FR.max - FR.min) * 100 + '%');
  range.setAttribute('aria-valuetext', eur(s.fr));
  $$('.op').forEach(b => {
    const k = b.dataset.k, fr = +b.dataset.fr;
    const hit = k === 'none' ? !s.co && s.frOn : s.co && s.pay === b.dataset.pay && (onPlan || k === s.villa);
    b.setAttribute('aria-pressed', hit && frIn === fr);
  });
  const parts = [[coIn, 'c', s.co ? (onPlan ? `${v.name}, paid by you to start` : `${v.name}, paid in full`) : ''],
    [onPlan ? p.balance : 0, 'h', 'Balance, paid by the villa\'s rental income'], [frIn, 'f', 'Fractional programme']];
  $$('#split div').forEach((d, i) => { d.style.flexGrow = parts[i][0]; d.style.display = parts[i][0] ? '' : 'none'; });
  $('#lg').innerHTML = parts.filter(x => x[0]).map(([val, cls, label]) =>
    `<li><span class="sq ${cls}"${cls === 'h' ? '' : ` style="background:var(--${cls === 'c' ? 'cr' : 'cu'})"`}></span><span>${label}</span><b>${eur(val)}</b></li>`).join('');
  const top = Math.max(at(36), 1), room = 150;
  $('#yrs').innerHTML = [1, 2, 3].map(yr => `<div><b>${eur(at(yr * 12))}</b>` +
    (frIn ? `<s class="f" style="height:${(frAt(yr * 12) / top * room).toFixed(1)}px"></s>` : '') +
    (s.co ? `<s class="c" style="height:${(coAt(yr * 12) / top * room).toFixed(1)}px"></s>` : '') + `<small>Year ${yr}</small></div>`).join('');
  $('#nt-r').textContent = s.rate + '%';
  $('#say').textContent = put ? `You put in ${eur(put)}. ${eur(at(1))} a month, ${eur(at(12))} in the first year, ${eur(at(36))} over three years.` : '';
  const bits = [s.co && (onPlan ? `${v.name} with ${eur(PLAN.down)} to start` : `${v.name} paid in full at ${eur(v.price)}`),
    frIn && `${eur(frIn)} in the fractional programme`].filter(Boolean);
  $('#wa').href = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(bits.length
    ? `Hello, I am looking at this mix at K-Club Ubud: ${bits.join(' and ')}. I would put in ${eur(put)}.`
    : 'Hello, I would like to know more about investing at K-Club Ubud.');
}

function draw() { drawPlan(); drawMix(); }

buildOptions();
$('#rate').addEventListener('input', e => { s.rate = +e.target.value; draw(); });
$$('.pl thead button').forEach(b => b.addEventListener('click', () => { s.villa = b.dataset.v; s.at = null; draw(); }));
$('#pl').addEventListener('click', e => {
  const td = e.target.closest('td');
  if (td) { s.villa = Object.keys(VILLAS)[td.cellIndex - 1]; s.at = null; draw(); }
});
$$('#seg-v button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.v) { s.villa = b.dataset.v; s.co = true; } else { s.co = false; }
  draw();
}));
$$('#seg-p button').forEach(b => b.addEventListener('click', () => { s.pay = b.dataset.p; draw(); }));
$('#r-fr .sw').addEventListener('click', () => { s.frOn = !s.frOn; draw(); });
$('#r-fr input').addEventListener('input', e => { s.fr = +e.target.value; drawMix(); });
$$('.op').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.k, fr = +b.dataset.fr;
  s.co = k !== 'none';
  if (VILLAS[k]) s.villa = k;
  if (s.co) s.pay = b.dataset.pay;
  s.frOn = fr > 0;
  if (fr) s.fr = fr;
  draw();
}));

const cv = $('#curve');
const seek = e => {
  const box = cv.getBoundingClientRect(), g = cv._geo;
  s.at = Math.max(0, Math.min(N, Math.round((e.clientX - box.left - g.L) / g.pw * N)));
  drawCurve();
};
cv.addEventListener('pointermove', seek);
cv.addEventListener('pointerdown', seek);
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { s.at = null; drawCurve(); } });
cv.addEventListener('keydown', e => {
  const now = s.at == null ? +cv.getAttribute('aria-valuenow') : s.at;
  const to = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, PageDown: now - 12, PageUp: now + 12, Home: 0, End: N }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  s.at = Math.max(0, Math.min(N, to));
  drawCurve();
});
cv.addEventListener('blur', () => { s.at = null; drawCurve(); });
new ResizeObserver(() => drawCurve()).observe(cv);
draw();
