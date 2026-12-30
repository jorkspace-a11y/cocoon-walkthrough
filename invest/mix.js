// Figures: offer deck v4, 30 December 2026. Change them here only.
const RATE = 1.0662; // USD for 1 EUR, European Central Bank, 29 December 2026
const EQ = { eur: 500000 / RATE, rate: 0.10 };
const FR = { max: 100000, rate: 0.105 };
const CO = { eur: 369000, rate: 0.08 };
const MIN = 400000;
const FORECAST = [57006, 72261, 89206, 97838, 99504];

const $ = (s, r = document) => r.querySelector(s);
const eur = n => '€' + Math.round(n).toLocaleString('en-US');
const presets = {
  a: { eq: 0, fr: MIN - CO.eur, co: 1 },
  b: { eq: 0, fr: FR.max, co: 1 },
  c: { eq: 1, fr: 500000 - EQ.eur, co: 0 },
  d: { eq: 1, fr: FR.max, co: 1 },
};
let s = { ...presets.a };
const same = (a, b) => a.eq === b.eq && a.co === b.co && Math.abs(a.fr - b.fr) < 1;

$('#maxt').textContent = eur(EQ.eur + FR.max + CO.eur);
$('#eqbars').innerHTML = FORECAST.map((f, i) =>
  `<div><b>$${f.toLocaleString('en-US')}</b><s style="height:${(f - 50000) / 1250}%;background:var(--cu);margin-bottom:3px"></s><s style="height:40%;background:var(--cr)"></s><small>Year ${i + 1}</small></div>`).join('');
$('#yrs').innerHTML = [1, 2, 3].map(y =>
  `<div><b></b><s style="background:var(--gr)"></s><s style="background:var(--cu)"></s><s style="background:var(--cr)"></s><small>Year ${y}</small></div>`).join('');

function row(id, put, year) {
  const r = $('#r-' + id);
  $('output', r).textContent = eur(put);
  $('.m', r).textContent = eur(year / 12);
  $('.y', r).textContent = eur(year);
  $('.z', r).textContent = eur(year * 3);
  r.classList.toggle('off', !put);
}

function draw() {
  const put = [s.eq * EQ.eur, s.fr, s.co * CO.eur];
  const inc = [put[0] * EQ.rate, put[1] * FR.rate, put[2] * CO.rate];
  const P = put.reduce((a, b) => a + b), I = inc.reduce((a, b) => a + b);
  ['eq', 'fr', 'co'].forEach((k, i) => row(k, put[i], inc[i]));
  row('to', P, I);
  $('#r-to .p').textContent = P ? (I / P * 100).toFixed(1) + '%' : '0%';
  $('#r-eq .sw').setAttribute('aria-checked', !!s.eq);
  $('#r-co .sw').setAttribute('aria-checked', !!s.co);
  const range = $('#r-fr input');
  range.value = s.fr;
  range.style.setProperty('--v', s.fr / FR.max * 100 + '%');
  range.setAttribute('aria-valuetext', eur(s.fr));
  document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', same(s, presets[b.dataset.p])));
  $('#min').textContent = Math.round(P) < MIN ? `Tickets start at ${eur(MIN)}. Add ${eur(MIN - P)} to reach it.` : '';
  [...$('#split').children].forEach((d, i) => { d.style.flexGrow = P ? put[i] / P : 0; d.style.display = put[i] ? '' : 'none'; });
  const top = (EQ.eur * EQ.rate + FR.max * FR.rate + CO.eur * CO.rate) * 3;
  [...$('#yrs').children].forEach((c, y) => {
    c.children[0].textContent = eur(I * (y + 1));
    inc.forEach((v, i) => { c.children[i + 1].style.height = v * (y + 1) / top * 76 + '%'; });
  });
  $('#say').textContent = `Total ${eur(P)}, ${eur(I / 12)} each month.`;
  const parts = [s.eq && 'Exclusive equity $500,000', s.fr && 'Fractional ' + eur(s.fr), s.co && 'Cocoon ' + eur(CO.eur)].filter(Boolean);
  $('#wa').href = 'https://wa.me/6287700151000?text=' + encodeURIComponent(
    `Hello, I would like to discuss an investment at K-Club Ubud: ${parts.join(' + ') || 'to be defined'}. Total about ${eur(P)}.`);
}

document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { s = { ...presets[b.dataset.p] }; draw(); }));
$('#r-eq .sw').addEventListener('click', () => { s.eq = s.eq ? 0 : 1; draw(); });
$('#r-co .sw').addEventListener('click', () => { s.co = s.co ? 0 : 1; draw(); });
$('#r-fr input').addEventListener('input', e => { s.fr = +e.target.value; draw(); });
draw();
