// Sample data for standalone/preview mode.
// In production, confirmation data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'Bigster', description: 'Full hybrid family SUV, the flagship of the Dacia range.', price: 'de la 20.490 EUR', category: 'SUV', image_url: 'https://cdn.group.renault.com/dac/ro/gpl/Bigster%20GPL.jpg.ximg.xsmall.jpg/e6921f98ca.jpg' },
  { name: 'Duster', description: 'Rugged compact SUV available in full hybrid and GPL versions.', price: 'de la 17.100 EUR', category: 'SUV', image_url: 'https://cdn.group.renault.com/dac/ro/gpl/Duster%20GPL.jpg.ximg.xsmall.jpg/589927f26b.jpg' },
  { name: 'Jogger', description: 'Versatile 7-seat family vehicle with full hybrid option.', price: 'de la 16.650 EUR', category: 'MPV', image_url: 'https://cdn.group.renault.com/dac/ro/gpl/Jogger-GPL.jpg.ximg.xsmall.jpg/7292573e4a.jpg' },
  { name: 'Sandero Stepway', description: 'Crossover-styled hatchback with raised ride height and hybrid option.', price: 'de la 13.741 EUR', category: 'Crossover', image_url: 'https://cdn.group.renault.com/dac/ro/gpl/Stepway%20GPL.jpg.ximg.xsmall.jpg/7b6547eeb1.jpg' },
  { name: 'Spring', description: 'Fully electric compact city car.', price: 'de la 13.590 EUR', category: 'Electric', image_url: 'https://cdn.group.renault.com/dac/master/dacia-vn/vehicules/dacia-bbg/spring-bbg-ph2/overview/editorial/dacia-spring-bbg-ph2-overview-029-portrait.jpg.ximg.xsmall.jpg/ace8f25eb0.jpg' },
  { name: 'Logan', description: 'Practical and spacious family sedan.', price: 'de la 12.741 EUR', category: 'Sedan', image_url: 'https://cdn.group.renault.com/dac/ro/gpl/Logan%20GPL.jpg.ximg.xsmall.jpg/7d9c1a07d2.jpg' },
  { name: 'Sandero', description: 'Affordable full hybrid city hatchback.', price: 'de la 13.541 EUR', category: 'City', image_url: 'https://cdn.group.renault.com/dac/master/dacia-vn/vehicules/sandero/sandero-bi1-ph2/herozone-banners/sandero-bi1-ph2-herozone-background-001-desktop.jpg.ximg.large.jpg/0e69ac9dc8.jpg' },
  { name: 'Striker', description: "Dacia's adventure-oriented model line.", category: 'SUV', image_url: 'https://cdn.group.renault.com/dac/master/dacia-vn/vehicules/cneo/oo/header/striker-bk1-ph1-header-desktop-001.jpg.ximg.large.jpg/e95bd37d59.jpg' },
];

// Brand palette from the action payload.
const PALETTE = ['#646b52', '#3860be'];
function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = (rr, gg, bb) => 0.2126 * lum(rr) + 0.7152 * lum(gg) + 0.0722 * lum(bb);
  if (relLum(r, g, b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo = 0; let hi = 1;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m; }
  const dr = Math.round(r * lo); const dg = Math.round(g * lo); const db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}
const theme = getThemedCardBg(PALETTE);
const ACCENT = PALETTE[0] || '#646b52';
const CARD_COLORS = ['#378ef0', '#9256d9', '#0fb5ae', '#e68619', '#d83790', '#2dca72', '#4046ca', '#72b340'];

export default async function decorate(block, bridge) {
  let confirmation = null;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (!isPreview) {
      // Detail/confirmation concept — structuredContent IS the result object (flat).
      const _result = await bridge.toolResult;
      confirmation = _result?.structuredContent || null;
    }
  }

  block.textContent = '';
  if (confirmation && (confirmation.confirmation_id || confirmation.status || confirmation.message)) {
    renderConfirmation(block, confirmation);
  } else {
    renderForm(block, SAMPLE_DATA, bridge);
  }

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderConfirmation(block, c) {
  const card = document.createElement('div');
  card.className = 'btd-card btd-confirm';

  const icon = document.createElement('div');
  icon.className = 'btd-check';
  icon.textContent = '✓';
  card.appendChild(icon);

  const title = document.createElement('h3');
  title.className = 'btd-confirm-title';
  title.textContent = 'Test drive programat';
  card.appendChild(title);

  if (c.message) {
    const msg = document.createElement('p');
    msg.className = 'btd-confirm-msg';
    msg.textContent = c.message;
    card.appendChild(msg);
  }

  const meta = document.createElement('div');
  meta.className = 'btd-confirm-meta';
  if (c.status) {
    const s = document.createElement('span');
    s.className = 'btd-chip';
    s.textContent = c.status;
    meta.appendChild(s);
  }
  if (c.confirmation_id) {
    const id = document.createElement('span');
    id.className = 'btd-id';
    id.textContent = `#${c.confirmation_id}`;
    meta.appendChild(id);
  }
  card.appendChild(meta);

  block.appendChild(card);
}

function buildHero(models, initialIndex) {
  const hero = document.createElement('div');
  hero.className = 'btd-hero';
  const fallbackColor = CARD_COLORS[initialIndex % CARD_COLORS.length];
  const colorDiv = () => {
    const d = document.createElement('div');
    d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
    return d;
  };
  const item = models[initialIndex];
  if (item && item.image_url) {
    const img = document.createElement('img');
    img.src = item.image_url;
    img.alt = item.name || 'Dacia';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    img.onerror = () => img.parentNode && img.parentNode.replaceChild(colorDiv(), img);
    hero.appendChild(img);
  } else {
    hero.appendChild(colorDiv());
  }
  return hero;
}

function renderForm(block, models, bridge) {
  const card = document.createElement('div');
  card.className = 'btd-card';

  // Default to the Duster (matches the user's stated interest), else first model.
  let selectedIndex = models.findIndex((m) => m.name === 'Duster');
  if (selectedIndex < 0) selectedIndex = 0;

  const hero = buildHero(models, selectedIndex);
  card.appendChild(hero);

  const header = document.createElement('div');
  header.className = 'btd-header';
  header.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'};`;
  const title = document.createElement('h3');
  title.className = 'btd-title';
  title.textContent = 'Programează un test drive';
  header.appendChild(title);
  const sub = document.createElement('p');
  sub.className = 'btd-sub';
  sub.textContent = 'Alege modelul Dacia și lasă-ne datele tale de contact pentru a rezerva.';
  header.appendChild(sub);
  card.appendChild(header);

  const form = document.createElement('form');
  form.className = 'btd-form';
  form.setAttribute('novalidate', '');

  // model — required select
  const modelField = fieldWrap('Model', true);
  const select = document.createElement('select');
  select.className = 'btd-input';
  select.name = 'model';
  select.required = true;
  models.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = m.name;
    opt.textContent = m.name;
    if (i === selectedIndex) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener('change', () => {
    const idx = models.findIndex((m) => m.name === select.value);
    const newHero = buildHero(models, idx < 0 ? 0 : idx);
    card.replaceChild(newHero, card.firstChild);
  });
  modelField.appendChild(select);
  form.appendChild(modelField);

  // full_name — required
  const nameField = fieldWrap('Nume complet', true);
  const nameInput = textInput('full_name', 'Numele tău complet', true);
  nameField.appendChild(nameInput);
  form.appendChild(nameField);

  // phone — required
  const phoneField = fieldWrap('Telefon', true);
  const phoneInput = textInput('phone', 'Numărul tău de telefon', true);
  phoneInput.type = 'tel';
  phoneField.appendChild(phoneInput);
  form.appendChild(phoneField);

  // email — optional
  const emailField = fieldWrap('Email', false);
  const emailInput = textInput('email', 'Adresa ta de email', false);
  emailInput.type = 'email';
  emailField.appendChild(emailInput);
  form.appendChild(emailField);

  // city — optional
  const cityField = fieldWrap('Oraș', false);
  const cityInput = textInput('city', 'Oraș sau reprezentanță', false);
  cityField.appendChild(cityInput);
  form.appendChild(cityField);

  const error = document.createElement('p');
  error.className = 'btd-error';
  error.hidden = true;
  form.appendChild(error);

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'btd-submit';
  submit.textContent = 'Programează test drive';
  form.appendChild(submit);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const model = select.value.trim();
    const fullName = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const city = cityInput.value.trim();

    if (!model || !fullName || !phone) {
      error.textContent = 'Completează modelul, numele și telefonul.';
      error.hidden = false;
      return;
    }
    error.hidden = true;

    if (bridge) {
      let msg = `Vreau să programez un test drive pentru Dacia ${model}. Nume: ${fullName}, telefon: ${phone}`;
      if (email) msg += `, email: ${email}`;
      if (city) msg += `, oraș: ${city}`;
      msg += '.';
      bridge.sendMessage(msg);
      submit.disabled = true;
      submit.textContent = 'Se trimite…';
    }
  });

  card.appendChild(form);
  block.appendChild(card);
}

function fieldWrap(labelText, required) {
  const wrap = document.createElement('div');
  wrap.className = 'btd-field';
  const label = document.createElement('label');
  label.className = 'btd-label';
  label.textContent = labelText;
  if (required) {
    const star = document.createElement('span');
    star.className = 'btd-req';
    star.textContent = ' *';
    label.appendChild(star);
  }
  wrap.appendChild(label);
  return wrap;
}

function textInput(name, placeholder, required) {
  const input = document.createElement('input');
  input.className = 'btd-input';
  input.type = 'text';
  input.name = name;
  input.placeholder = placeholder;
  if (required) input.required = true;
  return input;
}
