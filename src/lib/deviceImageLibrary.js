/* =========================================================================
   Smart Automatic Device Photo Library (Public Storefront ESM Version)
   - 172 Real Official Apple WebP Images served locally from /phones/*.webp
   - Dynamic Brand + Model + Color Studio SVG Renders for Samsung, Xiaomi, OPPO,
     Vivo, Realme, Honor, Huawei, Google Pixel, OnePlus, Infinix, Tecno, etc.
   - Used automatically ONLY when product.images is empty
   ========================================================================= */

const IPHONE_MANIFEST = {
  'iphone-17-pro-max': ['cosmic-orange', 'deep-blue', 'silver'],
  'iphone-17-pro': ['cosmic-orange', 'deep-blue', 'silver'],
  'iphone-17-air': ['sky-blue', 'light-gold', 'space-black', 'cloud-white'],
  'iphone-17e': ['black', 'white', 'soft-pink'],
  'iphone-17': ['mist-blue', 'lavender', 'sage', 'black', 'white'],

  'iphone-16-pro-max': ['desert-titanium', 'natural-titanium', 'black-titanium', 'white-titanium'],
  'iphone-16-pro': ['desert-titanium', 'natural-titanium', 'black-titanium', 'white-titanium'],
  'iphone-16-plus': ['ultramarine', 'teal', 'pink', 'black', 'white'],
  'iphone-16e': ['black', 'white'],
  'iphone-16': ['ultramarine', 'teal', 'pink', 'black', 'white'],

  'iphone-15-pro-max': ['natural-titanium', 'blue-titanium', 'black-titanium', 'white-titanium'],
  'iphone-15-pro': ['natural-titanium', 'blue-titanium', 'black-titanium', 'white-titanium'],
  'iphone-15-plus': ['blue', 'pink', 'green', 'yellow', 'black'],
  'iphone-15': ['pink', 'blue', 'green', 'yellow', 'black'],

  'iphone-14-pro-max': ['deep-purple', 'space-black', 'gold', 'silver'],
  'iphone-14-pro': ['deep-purple', 'space-black', 'gold', 'silver'],
  'iphone-14-plus': ['blue', 'purple', 'midnight', 'starlight', 'red', 'yellow'],
  'iphone-14': ['blue', 'purple', 'midnight', 'starlight', 'red', 'yellow'],

  'iphone-13-pro-max': ['sierra-blue', 'alpine-green', 'gold', 'graphite', 'silver'],
  'iphone-13-pro': ['sierra-blue', 'alpine-green', 'gold', 'graphite', 'silver'],
  'iphone-13-mini': ['pink', 'blue', 'midnight', 'starlight', 'green', 'red'],
  'iphone-13': ['midnight', 'starlight', 'blue', 'pink', 'green', 'red'],

  'iphone-12-pro-max': ['pacific-blue', 'gold', 'graphite', 'silver'],
  'iphone-12-pro': ['pacific-blue', 'gold', 'graphite', 'silver'],
  'iphone-12-mini': ['blue', 'purple', 'black', 'white', 'green', 'red'],
  'iphone-12': ['blue', 'purple', 'black', 'white', 'green', 'red'],

  'iphone-11-pro-max': ['midnight-green', 'space-gray', 'gold', 'silver'],
  'iphone-11-pro': ['midnight-green', 'space-gray', 'gold', 'silver'],
  'iphone-11': ['purple', 'green', 'black', 'white', 'yellow', 'red'],

  'iphone-xs-max': ['gold', 'space-gray', 'silver'],
  'iphone-xs': ['gold', 'space-gray', 'silver'],
  'iphone-xr': ['blue', 'coral', 'black', 'white', 'yellow', 'red'],
  'iphone-x': ['space-gray', 'silver'],

  'iphone-se-3': ['midnight', 'starlight', 'red'],
  'iphone-se-2': ['black', 'white', 'red'],
  'iphone-8-plus': ['gold', 'space-gray', 'silver', 'red'],
  'iphone-8': ['gold', 'space-gray', 'silver', 'red'],
  'iphone-7-plus': ['black', 'jet-black', 'gold', 'rose-gold', 'silver', 'red'],
  'iphone-7': ['black', 'jet-black', 'gold', 'rose-gold', 'silver', 'red']
};

function normalizeText(str) {
  if (!str) return '';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  let s = String(str).toLowerCase();
  for (let i = 0; i < 10; i++) {
    s = s.replace(new RegExp(arabicDigits[i], 'g'), String(i));
  }
  return s
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectIphoneSlug(text) {
  const t = normalizeText(text);
  const isIphone = t.includes('iphone') || t.includes('ايفون') || t.includes('اي فون');
  if (!isIphone) return null;

  const isProMax = /pro\s*max|برو\s*ماكس|بروماكس/.test(t);
  const isPro = !isProMax && /\bpro\b|برو/.test(t);
  const isPlus = /\bplus\b|\+|بلس|بلاص/.test(t);
  const isMini = /\bmini\b|ميني/.test(t);
  const isAir = /\bair\b|اير/.test(t);

  if (/\b17\s*e\b|17e/.test(t)) return 'iphone-17e';
  if (/\b17\b/.test(t)) {
    if (isProMax) return 'iphone-17-pro-max';
    if (isPro) return 'iphone-17-pro';
    if (isAir) return 'iphone-17-air';
    return 'iphone-17';
  }

  if (/\b16\s*e\b|16e/.test(t)) return 'iphone-16e';
  if (/\b16\b/.test(t)) {
    if (isProMax) return 'iphone-16-pro-max';
    if (isPro) return 'iphone-16-pro';
    if (isPlus) return 'iphone-16-plus';
    return 'iphone-16';
  }

  if (/\b15\b/.test(t)) {
    if (isProMax) return 'iphone-15-pro-max';
    if (isPro) return 'iphone-15-pro';
    if (isPlus) return 'iphone-15-plus';
    return 'iphone-15';
  }

  if (/\b14\b/.test(t)) {
    if (isProMax) return 'iphone-14-pro-max';
    if (isPro) return 'iphone-14-pro';
    if (isPlus) return 'iphone-14-plus';
    return 'iphone-14';
  }

  if (/\b13\b/.test(t)) {
    if (isProMax) return 'iphone-13-pro-max';
    if (isPro) return 'iphone-13-pro';
    if (isMini) return 'iphone-13-mini';
    return 'iphone-13';
  }

  if (/\b12\b/.test(t)) {
    if (isProMax) return 'iphone-12-pro-max';
    if (isPro) return 'iphone-12-pro';
    if (isMini) return 'iphone-12-mini';
    return 'iphone-12';
  }

  if (/\b11\b/.test(t)) {
    if (isProMax) return 'iphone-11-pro-max';
    if (isPro) return 'iphone-11-pro';
    return 'iphone-11';
  }

  if (/xs\s*max|اكس\s*اس\s*ماكس/.test(t)) return 'iphone-xs-max';
  if (/\bxs\b|اكس\s*اس/.test(t)) return 'iphone-xs';
  if (/\bxr\b|اكس\s*ار/.test(t)) return 'iphone-xr';
  if (/\bse\b|اس\s*اي/.test(t)) {
    if (/3rd|4th|2022|2024|\b3\b|\b4\b/.test(t)) return 'iphone-se-3';
    return 'iphone-se-2';
  }
  if (/\b8\b/.test(t)) return isPlus ? 'iphone-8-plus' : 'iphone-8';
  if (/\b7\b/.test(t)) return isPlus ? 'iphone-7-plus' : 'iphone-7';
  if (/\bx\b|ايفون\s*اكس/.test(t)) return 'iphone-x';

  return isProMax ? 'iphone-16-pro-max' : isPro ? 'iphone-16-pro' : 'iphone-16';
}

const COLOR_RULES = [
  {
    match: /صحراوي|desert/,
    candidates: ['desert-titanium', 'gold', 'light-gold', 'natural-titanium', 'starlight']
  },
  {
    match: /تيتانيوم\s*ازرق|blue\s*titanium/,
    candidates: ['blue-titanium', 'deep-blue', 'pacific-blue', 'sierra-blue', 'ultramarine', 'blue']
  },
  {
    match: /تيتانيوم\s*اسود|black\s*titanium/,
    candidates: ['black-titanium', 'space-black', 'black', 'graphite', 'space-gray', 'midnight']
  },
  {
    match: /تيتانيوم\s*ابيض|white\s*titanium/,
    candidates: ['white-titanium', 'white', 'silver', 'starlight', 'cloud-white']
  },
  {
    match: /تيتانيوم\s*طبيعي|natural\s*titanium|تيتانيوم/,
    candidates: ['natural-titanium', 'desert-titanium', 'graphite', 'space-gray', 'silver']
  },
  {
    match: /الترامارين|ultramarine|نيلي/,
    candidates: ['ultramarine', 'deep-blue', 'blue-titanium', 'blue', 'pacific-blue', 'sierra-blue']
  },
  {
    match: /تيل|فيروزي|teal/,
    candidates: ['teal', 'green', 'alpine-green', 'sage', 'blue']
  },
  {
    match: /سييرا|sierra/,
    candidates: ['sierra-blue', 'sky-blue', 'mist-blue', 'pacific-blue', 'blue']
  },
  {
    match: /ميدنايت|midnight/,
    candidates: ['midnight', 'black', 'black-titanium', 'space-black', 'graphite', 'space-gray']
  },
  {
    match: /ستارلايت|starlight|كريمي/,
    candidates: ['starlight', 'white', 'white-titanium', 'cloud-white', 'silver', 'light-gold']
  },
  {
    match: /اسود|black|جرافيت|graphite/,
    candidates: ['black', 'black-titanium', 'space-black', 'midnight', 'graphite', 'space-gray', 'jet-black']
  },
  {
    match: /ابيض|white/,
    candidates: ['white', 'white-titanium', 'starlight', 'cloud-white', 'silver']
  },
  {
    match: /فضي|سيلفر|silver/,
    candidates: ['silver', 'white-titanium', 'starlight', 'white', 'natural-titanium']
  },
  {
    match: /ذهبي|جولد|gold|بيج/,
    candidates: ['gold', 'desert-titanium', 'light-gold', 'rose-gold', 'natural-titanium', 'yellow', 'starlight']
  },
  {
    match: /رمادي|جراي|رصاصي|gray|grey/,
    candidates: ['space-gray', 'graphite', 'natural-titanium', 'space-black', 'black-titanium', 'silver']
  },
  {
    match: /ازرق|لبني|سماوي|كحلي|blue/,
    candidates: ['blue', 'ultramarine', 'blue-titanium', 'sierra-blue', 'pacific-blue', 'deep-blue', 'sky-blue', 'mist-blue', 'teal']
  },
  {
    match: /اخضر|زيتوني|green|sage/,
    candidates: ['alpine-green', 'midnight-green', 'green', 'sage', 'teal']
  },
  {
    match: /بنفسجي|موف|لافندر|purple|lavender/,
    candidates: ['deep-purple', 'purple', 'lavender', 'pink']
  },
  {
    match: /وردي|بنك|بينك|روز|pink|rose/,
    candidates: ['pink', 'soft-pink', 'rose-gold', 'coral', 'lavender']
  },
  {
    match: /برتقالي|اورنج|مرجاني|orange|coral/,
    candidates: ['cosmic-orange', 'coral', 'desert-titanium', 'gold', 'yellow']
  },
  {
    match: /احمر|نبيتي|ريد|\bred\b|burgundy/,
    candidates: ['red', 'coral', 'pink']
  },
  {
    match: /اصفر|يلو|yellow/,
    candidates: ['yellow', 'gold', 'light-gold', 'desert-titanium']
  }
];

function pickIphoneColor(slug, colorField, fullText) {
  const available = IPHONE_MANIFEST[slug];
  if (!available || available.length === 0) return null;

  const sources = [normalizeText(colorField), normalizeText(fullText)].filter(Boolean);
  for (const src of sources) {
    for (const rule of COLOR_RULES) {
      if (rule.match.test(src)) {
        for (const cand of rule.candidates) {
          if (available.includes(cand)) return cand;
        }
      }
    }
  }
  return available[0];
}

const STUDIO_PALETTES = [
  { match: /صحراوي|ذهبي|جولد|بيج|gold|desert/, c1: '#e6cfb2', c2: '#bfa07a', frame: '#9c7e58', dark: false },
  { match: /تيتانيوم\s*ازرق|ازرق|كحلي|نيلي|لبني|blue|ultramarine/, c1: '#4f7cac', c2: '#27476e', frame: '#1d3557', dark: true },
  { match: /تيل|فيروزي|teal/, c1: '#5fa8a6', c2: '#2f6f6d', frame: '#215250', dark: true },
  { match: /اخضر|زيتوني|green/, c1: '#5d8a68', c2: '#35583e', frame: '#27422e', dark: true },
  { match: /بنفسجي|موف|لافندر|purple/, c1: '#8b72aa', c2: '#563d75', frame: '#3f2b59', dark: true },
  { match: /وردي|بنك|بينك|روز|pink|rose/, c1: '#f2b8c6', c2: '#d4879a', frame: '#b3687b', dark: false },
  { match: /احمر|نبيتي|ريد|\bred\b/, c1: '#d94854', c2: '#9e232e', frame: '#7a1821', dark: true },
  { match: /برتقالي|اورنج|orange/, c1: '#ea8a47', c2: '#b85a1c', frame: '#8f4311', dark: true },
  { match: /اصفر|يلو|yellow/, c1: '#f4dc7a', c2: '#cfb043', frame: '#a68b2a', dark: false },
  { match: /ابيض|ستارلايت|كريمي|white|starlight/, c1: '#f8fafc', c2: '#e2e8f0', frame: '#94a3b8', dark: false },
  { match: /فضي|سيلفر|silver/, c1: '#e5e7eb', c2: '#cbd5e1', frame: '#64748b', dark: false },
  { match: /تيتانيوم|رمادي|رصاصي|gray|grey/, c1: '#8e9299', c2: '#5b5f66', frame: '#3f434a', dark: true },
  { match: /اسود|ميدنايت|black|midnight/, c1: '#333842', c2: '#171a21', frame: '#0f1117', dark: true }
];

function pickStudioPalette(colorText, fullText) {
  const combined = `${normalizeText(colorText)} ${normalizeText(fullText)}`;
  for (const p of STUDIO_PALETTES) {
    if (p.match.test(combined)) return p;
  }
  return { c1: '#3b4252', c2: '#1e2430', frame: '#12161f', dark: true };
}

function detectBrandStyle(brandField, fullText) {
  const t = `${normalizeText(brandField)} ${normalizeText(fullText)}`;
  if (/samsung|سامسونج|galaxy|جالاكسي|جالكسي/.test(t)) {
    if (/ultra|الترا/.test(t)) return { brandLabel: 'SAMSUNG', style: 'samsung-ultra' };
    if (/fold|فولد|flip|فليب/.test(t)) return { brandLabel: 'GALAXY Z', style: 'samsung-ring' };
    return { brandLabel: 'SAMSUNG', style: 'samsung-ring' };
  }
  if (/google|pixel|جوجل|بكسل/.test(t)) return { brandLabel: 'PIXEL', style: 'pixel-visor' };
  if (/xiaomi|شاومي/.test(t)) return { brandLabel: 'XIAOMI', style: /ultra|الترا/.test(t) ? 'center-ring' : 'squircle-pro' };
  if (/redmi|ريدمي/.test(t)) return { brandLabel: 'REDMI', style: 'squircle-pro' };
  if (/poco|بوكو/.test(t)) return { brandLabel: 'POCO', style: 'poco-bar' };
  if (/oppo|اوبو/.test(t)) return { brandLabel: 'OPPO', style: /find|فايند|reno|رينو/.test(t) ? 'center-ring' : 'squircle-pro' };
  if (/vivo|فيفو|iqoo/.test(t)) return { brandLabel: 'VIVO', style: 'center-ring' };
  if (/realme|ريلمي/.test(t)) return { brandLabel: 'REALME', style: /pro|برو/.test(t) ? 'center-ring' : 'squircle-pro' };
  if (/honor|هونر/.test(t)) return { brandLabel: 'HONOR', style: 'center-ring' };
  if (/huawei|هواوي/.test(t)) return { brandLabel: 'HUAWEI', style: 'center-ring' };
  if (/oneplus|ون\s*بلس/.test(t)) return { brandLabel: 'ONEPLUS', style: 'center-ring' };
  if (/infinix|انفينكس/.test(t)) return { brandLabel: 'INFINIX', style: 'squircle-pro' };
  if (/tecno|تكنو/.test(t)) return { brandLabel: 'TECNO', style: 'squircle-pro' };
  if (/motorola|موتورولا|moto/.test(t)) return { brandLabel: 'MOTOROLA', style: 'squircle-pro' };
  if (/nokia|نوكيا/.test(t)) return { brandLabel: 'NOKIA', style: 'squircle-pro' };
  if (/nothing|cmf/.test(t)) return { brandLabel: 'NOTHING', style: 'squircle-pro' };
  if (/ipad|ايباد/.test(t)) return { brandLabel: 'iPad', style: 'tablet' };
  return { brandLabel: (brandField || '').toUpperCase().slice(0, 10), style: 'squircle-pro' };
}

function renderLens(cx, cy, r) {
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1f242d" stroke="rgba(255,255,255,0.45)" stroke-width="1.3"/>
    <circle cx="${cx}" cy="${cy}" r="${(r * 0.68).toFixed(1)}" fill="#0b0f17"/>
    <circle cx="${cx}" cy="${cy}" r="${(r * 0.36).toFixed(1)}" fill="#172554"/>
    <circle cx="${(cx - r * 0.22).toFixed(1)}" cy="${(cy - r * 0.22).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="rgba(255,255,255,0.75)"/>
  `;
}

function buildBrandPhoneSvgDataUri(product) {
  const fullText = `${product.brand || ''} ${product.model || ''} ${product.name || ''}`;
  const pal = pickStudioPalette(product.color, fullText);
  const { brandLabel, style } = detectBrandStyle(product.brand, fullText);
  const isSharp = style === 'samsung-ultra';
  const rx = isSharp ? 6 : 22;
  const textFill = pal.dark ? 'rgba(255,255,255,0.72)' : 'rgba(15,23,42,0.58)';

  let cameraModule = '';
  if (style === 'samsung-ultra') {
    cameraModule = `
      ${renderLens(156, 74, 11)}
      ${renderLens(156, 101, 11)}
      ${renderLens(156, 128, 11)}
      ${renderLens(180, 84, 7.5)}
      ${renderLens(180, 114, 7.5)}
      <circle cx="180" cy="99" r="3" fill="#fef08a"/>
    `;
  } else if (style === 'samsung-ring') {
    cameraModule = `
      ${renderLens(158, 76, 11)}
      ${renderLens(158, 103, 11)}
      ${renderLens(158, 130, 11)}
      <circle cx="180" cy="90" r="3.5" fill="#fef08a"/>
    `;
  } else if (style === 'pixel-visor') {
    cameraModule = `
      <rect x="135" y="74" width="110" height="34" rx="14" fill="#111827" stroke="rgba(255,255,255,0.3)" stroke-width="1.2"/>
      ${renderLens(162, 91, 10.5)}
      ${renderLens(190, 91, 10.5)}
      <circle cx="222" cy="91" r="4" fill="#fef08a"/>
    `;
  } else if (style === 'center-ring') {
    cameraModule = `
      <circle cx="190" cy="106" r="36" fill="#111827" stroke="${pal.frame}" stroke-width="3"/>
      <circle cx="190" cy="106" r="31" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
      ${renderLens(177, 94, 9.5)}
      ${renderLens(203, 94, 9.5)}
      ${renderLens(177, 118, 9.5)}
      ${renderLens(203, 118, 9.5)}
      <circle cx="190" cy="63" r="3.2" fill="#fef08a"/>
    `;
  } else if (style === 'poco-bar') {
    cameraModule = `
      <rect x="142" y="64" width="96" height="58" rx="14" fill="#111827" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
      ${renderLens(162, 82, 10)}
      ${renderLens(162, 106, 10)}
      ${renderLens(188, 94, 8.5)}
      <circle cx="216" cy="82" r="3.5" fill="#fef08a"/>
    `;
  } else {
    cameraModule = `
      <rect x="145" y="64" width="56" height="68" rx="15" fill="rgba(15,23,42,0.24)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>
      ${renderLens(162, 82, 10.5)}
      ${renderLens(162, 112, 10.5)}
      ${renderLens(186, 97, 8.5)}
      <circle cx="186" cy="76" r="3.5" fill="#fef08a"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 340" width="320" height="340">
    <defs>
      <linearGradient id="bgBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.c1}"/>
        <stop offset="100%" stop-color="${pal.c2}"/>
      </linearGradient>
      <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e3a8a"/>
        <stop offset="50%" stop-color="#3b82f6"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0%" stop-color="rgba(255,255,255,0.32)"/>
        <stop offset="50%" stop-color="rgba(255,255,255,0.04)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
      <filter id="sh" x="-15%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#0f172a" flood-opacity="0.22"/>
      </filter>
    </defs>
    <g filter="url(#sh)">
      <rect x="66" y="42" width="114" height="252" rx="${rx}" fill="#0f172a" stroke="${pal.frame}" stroke-width="3"/>
      <rect x="71" y="47" width="104" height="242" rx="${Math.max(3, rx - 3)}" fill="url(#scr)"/>
      <circle cx="123" cy="57" r="3.2" fill="#090d16"/>
      <path d="M71 47 L145 47 L95 289 L71 289 Z" fill="rgba(255,255,255,0.10)"/>
    </g>
    <g filter="url(#sh)">
      <rect x="134" y="34" width="118" height="260" rx="${rx}" fill="url(#bgBody)" stroke="${pal.frame}" stroke-width="3"/>
      <rect x="136" y="36" width="114" height="256" rx="${Math.max(3, rx - 2)}" fill="url(#sheen)"/>
      ${cameraModule}
      <text x="193" y="256" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="11" letter-spacing="2" fill="${textFill}">${brandLabel}</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function isLikelyAccessory(product) {
  if (product.item_type && product.item_type !== 'phone') return true;
  const t = normalizeText(`${product.category || ''} ${product.name || ''}`);
  if (/شاحن|كابل|وصله|جراب|كفر|سماعه|اسكرين|واقي|باور\s*بانك|بطاريه/.test(t) && !/iphone|ايفون|galaxy|سامسونج|redmi|شاومي|oppo|اوبو|realme|vivo/.test(t)) {
    return true;
  }
  return false;
}

export function getAutoImage(product, basePath = '/phones/') {
  if (!product) return null;
  const fullText = `${product.brand || ''} ${product.model || ''} ${product.name || ''}`;
  const iphoneSlug = detectIphoneSlug(fullText);

  if (iphoneSlug && IPHONE_MANIFEST[iphoneSlug]) {
    const colorSlug = pickIphoneColor(iphoneSlug, product.color, fullText);
    return {
      url: `${basePath}${iphoneSlug}_${colorSlug}.webp`,
      isAuto: true,
      isOfficialPhoto: true,
      label: `${iphoneSlug.replace(/-/g, ' ').toUpperCase()} (${colorSlug.replace(/-/g, ' ')})`
    };
  }

  if (isLikelyAccessory(product)) {
    return null;
  }

  const hasPhoneBrandOrType =
    product.item_type === 'phone' ||
    Boolean(product.brand) ||
    /samsung|سامسونج|galaxy|xiaomi|شاومي|redmi|ريدمي|poco|بوكو|oppo|اوبو|vivo|فيفو|realme|ريلمي|honor|هونر|huawei|هواوي|infinix|انفينكس|tecno|تكنو|oneplus|pixel|motorola|nokia|nothing|هاتف|موبايل/.test(
      normalizeText(`${fullText} ${product.category || ''}`)
    );

  if (hasPhoneBrandOrType) {
    return {
      url: buildBrandPhoneSvgDataUri(product),
      isAuto: true,
      isOfficialPhoto: false,
      label: `${product.brand || 'هاتف'} ${product.color || ''}`.trim()
    };
  }

  return null;
}

export function resolveProductImages(product, basePath = '/phones/') {
  const uploaded = Array.isArray(product?.images) ? product.images.filter(Boolean) : [];
  if (uploaded.length > 0) {
    return {
      images: uploaded,
      isAuto: false,
      isOfficialPhoto: false
    };
  }
  const auto = getAutoImage(product, basePath);
  if (auto) {
    return {
      images: [auto.url],
      isAuto: true,
      isOfficialPhoto: auto.isOfficialPhoto,
      label: auto.label
    };
  }
  return { images: [], isAuto: false, isOfficialPhoto: false };
}
