// Lebt nur vom Plakat oben: Das Datum darin steht in einem echten Eingabefeld, die anderen Formate schreiben mit.
const $ = (selector) => document.querySelector(selector);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const field = $('.datum input');
const box = $('.datum');
const poster = { size: Number(box.dataset.size), max: Number(box.dataset.max), width: Number(box.dataset.width) };
const followers = [...document.querySelectorAll('text.folgt')].map((text) => ({
  text,
  frame: text.previousElementSibling,
  size: Number(text.getAttribute('font-size')),
  max: Number(text.dataset.max),
  x: Number(text.getAttribute('x')),
  y: Number(text.getAttribute('y')),
}));

const pen = document.createElement('canvas').getContext('2d');
/** Breite des Datums bei Schriftgröße 1. */
const widthOf = (text) => {
  pen.font = '700 100px "Barlow Condensed"';
  return pen.measureText(text).width / 100;
};

function write(flash) {
  const text = field.value;
  const width = Math.max(widthOf(text), 0.5);
  const fit = ({ size, max }) => Math.min(size, max / width);
  const own = fit(poster);
  box.style.setProperty('--schrift', `${(own / poster.width) * 100}cqw`);
  box.style.setProperty('--breite', `${((own * width) / poster.width) * 100}cqw`);
  for (const f of followers) {
    const size = fit(f);
    f.text.textContent = text;
    f.text.setAttribute('font-size', size);
    f.frame.setAttribute('x', f.x - (size * width) / 2 - size * 0.16);
    f.frame.setAttribute('width', size * width + size * 0.32);
    f.frame.setAttribute('y', f.y - size * 0.92);
    f.frame.setAttribute('height', size * 1.14);
    if (flash && !still) f.frame.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], 900);
  }
}

let touched = false;
const touch = () => {
  touched = true;
  box.classList.add('benutzt');
};
field.addEventListener('pointerdown', touch);
field.addEventListener('focus', touch);
field.addEventListener('input', () => write(true));
field.addEventListener('keydown', (event) => event.key === 'Enter' && field.blur());

document.fonts.load('700 100px "Barlow Condensed"').then(async () => {
  write(false);
  if (still) return;
  // Einmal vormachen, was hier passiert, solange noch niemand selbst dran war.
  for (const [wait, text] of [[1600, '12.–21. Juni 2027'], [480, '19.–21. Juni 2027']]) {
    await new Promise((done) => setTimeout(done, wait));
    if (touched) return;
    field.value = text;
    write(true);
  }
});

// Auf dem Handy oder Mac nützt der Installer nichts, dort gibt es den Link zum Weiterschicken.
if (!/Windows/.test(navigator.userAgent)) {
  document.documentElement.classList.add('ohne-windows');
  const button = $('[data-teilen]');
  const link = { title: document.title, url: $('link[rel=canonical]').href };
  if (navigator.share) button.textContent = 'Link teilen';
  button.addEventListener('click', async () => {
    if (navigator.share) return void navigator.share(link).catch(() => {});
    // Verbietet der Browser das Kopieren, steht die Adresse eben auf dem Knopf.
    button.textContent = await navigator.clipboard.writeText(link.url).then(() => 'Link ist kopiert', () => link.url);
  });
}

// Wer herunterlädt, braucht als Nächstes die Schritte danach.
for (const a of document.querySelectorAll('[data-laden]')) {
  a.addEventListener('click', () => {
    setTimeout(() => {
      const steps = $('#installieren');
      steps.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
      steps.focus({ preventScroll: true });
    }, 700);
  });
}

// Zahlen am Rand der Schneidematte.
const svg = (name, attributes) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
};
for (const [side, count] of [['oben', 110], ['links', 420]]) {
  const ruler = svg('svg', { class: `lineal ${side}`, 'aria-hidden': 'true' });
  for (let n = 1; n < count; n++) {
    const at = 26 + n * 38;
    const label = svg('text', side === 'oben' ? { x: at, y: 16 } : { x: 13, y: at + 4 });
    label.textContent = n;
    ruler.append(label);
  }
  document.body.append(ruler);
}
