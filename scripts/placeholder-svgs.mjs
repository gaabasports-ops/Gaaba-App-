// Branded technical-illustration placeholders for products that do not yet have
// studio photography. Rendered to JPEG by scripts/optimize-images.mjs.
//
// To replace a placeholder with a real photo: drop the image into
// `.cache/raw/<name>.png|jpg` and run `npm run optimize:images`, or simply
// upload the photo from the admin dashboard.

const INK = 'url(#ink)';
const INK2 = 'url(#ink2)';
const RED = 'url(#red)';

const OUTER_HELMET =
  'M600 170 C770 170 870 280 870 430 C870 540 850 610 800 660 C760 700 690 720 600 720 C510 720 440 700 400 660 C350 610 330 540 330 430 C330 280 430 170 600 170 Z';
const FACE_OPENING =
  'M600 326 C692 326 744 388 744 460 C744 532 692 588 600 588 C508 588 456 532 456 460 C456 388 508 326 600 326 Z';

function sevenSegment(x, y, w, h, on) {
  const t = w * 0.2;
  const g = 3;
  const parts = {
    a: [x + t / 2 + g, y, w - t - 2 * g, t],
    b: [x + w - t, y + t / 2 + g, t, h / 2 - t / 2 - 2 * g],
    c: [x + w - t, y + h / 2 + g, t, h / 2 - t / 2 - 2 * g],
    d: [x + t / 2 + g, y + h - t, w - t - 2 * g, t],
    e: [x, y + h / 2 + g, t, h / 2 - t / 2 - 2 * g],
    f: [x, y + t / 2 + g, t, h / 2 - t / 2 - 2 * g],
    g: [x + t / 2 + g, y + h / 2 - t / 2, w - t - 2 * g, t],
  };
  return Object.entries(parts)
    .map(
      ([key, [px, py, pw, ph]]) =>
        `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${(t / 2.6).toFixed(1)}" fill="${on.includes(key) ? '#E10600' : '#2A1412'}"/>`,
    )
    .join('');
}

const DIGITS = { 0: ['a', 'b', 'c', 'd', 'e', 'f'], 3: ['a', 'b', 'g', 'c', 'd'] };

const mitt = (dx, dy) => `
<g transform="translate(${dx} ${dy})">
  <path fill="${INK}" d="M350 300 C350 236 436 214 500 236 C566 258 580 360 568 444 C556 528 524 588 470 598 C408 608 350 566 350 484 Z"/>
  <circle cx="462" cy="396" r="50" fill="none" stroke="${RED}" stroke-width="14"/>
  <circle cx="462" cy="396" r="14" fill="${RED}"/>
  <rect x="420" y="592" width="96" height="84" rx="18" fill="#1F1F22"/>
  <rect x="420" y="632" width="96" height="18" fill="${RED}"/>
</g>`;

export const PLACEHOLDERS = {
  'head-guard-black': () => `
    <path fill="${INK}" fill-rule="evenodd" d="${OUTER_HELMET} ${FACE_OPENING}"/>
    <path fill="none" stroke="${RED}" stroke-width="10" d="${FACE_OPENING}"/>
    <circle cx="368" cy="452" r="54" fill="${INK2}"/><circle cx="832" cy="452" r="54" fill="${INK2}"/>
    <circle cx="368" cy="452" r="24" fill="#0B0B0C"/><circle cx="832" cy="452" r="24" fill="#0B0B0C"/>
    <path fill="${INK2}" d="M470 262 C520 228 680 228 730 262 C700 286 500 286 470 262 Z"/>
    <rect x="520" y="668" width="160" height="46" rx="16" fill="${RED}"/>
    <rect x="566" y="682" width="68" height="18" rx="6" fill="#0B0B0C"/>`,

  'head-guard-red': () => `
    <defs><clipPath id="cage"><path d="${FACE_OPENING}"/></clipPath></defs>
    <path fill="${RED}" fill-rule="evenodd" d="${OUTER_HELMET} ${FACE_OPENING}"/>
    <g clip-path="url(#cage)" stroke="#151517" stroke-width="10" fill="none" stroke-linecap="round">
      <line x1="600" y1="300" x2="600" y2="620"/>
      <line x1="530" y1="300" x2="530" y2="620"/><line x1="670" y1="300" x2="670" y2="620"/>
      <line x1="440" y1="392" x2="760" y2="392"/><line x1="440" y1="460" x2="760" y2="460"/><line x1="440" y1="528" x2="760" y2="528"/>
    </g>
    <path fill="none" stroke="#151517" stroke-width="12" d="${FACE_OPENING}"/>
    <circle cx="368" cy="452" r="54" fill="#A80400"/><circle cx="832" cy="452" r="54" fill="#A80400"/>
    <circle cx="368" cy="452" r="24" fill="#0B0B0C"/><circle cx="832" cy="452" r="24" fill="#0B0B0C"/>
    <rect x="520" y="668" width="160" height="46" rx="16" fill="#151517"/>
    <rect x="566" y="682" width="68" height="18" rx="6" fill="${RED}"/>`,

  'mouth-guard': () => `
    <path fill="${INK}" d="M360 540 C360 380 470 280 600 280 C730 280 840 380 840 540 C840 590 800 615 760 600 C725 588 730 520 690 480 C660 450 540 450 510 480 C470 520 475 588 440 600 C400 615 360 590 360 540 Z"/>
    <path fill="none" stroke="${RED}" stroke-width="30" stroke-linecap="round" d="M416 548 C416 422 500 346 600 346 C700 346 784 422 784 548"/>
    <rect x="536" y="392" width="128" height="22" rx="11" fill="#0B0B0C"/>`,

  'mouth-guard-case': () => `
    <rect x="350" y="330" width="500" height="250" rx="58" fill="${INK}"/>
    <path d="M350 426 H850" stroke="#3A3A40" stroke-width="6"/>
    <g fill="#D8D3C6">
      <rect x="430" y="366" width="60" height="14" rx="7"/><rect x="502" y="366" width="60" height="14" rx="7"/>
      <rect x="574" y="366" width="60" height="14" rx="7"/><rect x="646" y="366" width="60" height="14" rx="7"/>
      <rect x="718" y="366" width="60" height="14" rx="7"/>
    </g>
    <rect x="822" y="408" width="46" height="56" rx="12" fill="${RED}"/>
    <rect x="410" y="474" width="380" height="54" rx="27" fill="#0B0B0C"/>
    <path fill="${RED}" d="M470 500 C500 480 560 480 590 500 C560 520 500 520 470 500 Z"/>`,

  tee: () => `
    <path fill="${INK}" d="M470 250 L330 330 L392 452 L478 410 L478 690 L722 690 L722 410 L808 452 L870 330 L730 250 C705 292 660 308 600 308 C540 308 495 292 470 250 Z"/>
    <path d="M470 250 C495 292 540 308 600 308 C660 308 705 292 730 250" fill="none" stroke="#3A3A40" stroke-width="9"/>
    <path d="M344 322 L404 440" stroke="${RED}" stroke-width="11"/><path d="M856 322 L796 440" stroke="${RED}" stroke-width="11"/>
    <rect x="650" y="384" width="36" height="11" fill="${RED}"/>`,

  tank: () => `
    <path fill="${INK}" d="M486 240 L528 240 C548 300 652 300 672 240 L714 240 C716 322 756 384 800 424 L800 690 L400 690 L400 424 C444 384 484 322 486 240 Z"/>
    <path d="M528 240 C548 300 652 300 672 240" fill="none" stroke="${RED}" stroke-width="10"/>
    <path d="M400 424 C444 384 484 322 486 240" fill="none" stroke="#3A3A40" stroke-width="7"/>
    <path d="M800 424 C756 384 716 322 714 240" fill="none" stroke="#3A3A40" stroke-width="7"/>
    <rect x="650" y="404" width="36" height="11" fill="${RED}"/>`,

  hoodie: () => `
    <path fill="${INK}" d="M470 310 L352 392 L318 650 L396 668 L428 492 L428 700 L772 700 L772 492 L804 668 L882 650 L848 392 L730 310 Z"/>
    <path fill="${INK2}" d="M470 310 C462 212 556 168 600 168 C644 168 738 212 730 310 C690 344 510 344 470 310 Z"/>
    <path fill="#D8D3C6" d="M600 206 C640 206 676 232 686 278 C660 300 540 300 514 278 C524 232 560 206 600 206 Z"/>
    <path d="M500 584 L700 584 L724 700 L476 700 Z" fill="none" stroke="#3A3A40" stroke-width="7"/>
    <line x1="578" y1="340" x2="572" y2="446" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>
    <line x1="622" y1="340" x2="628" y2="446" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>`,

  shorts: () => `
    <path fill="${INK}" d="M430 330 L770 330 L846 660 L640 660 L600 484 L560 660 L354 660 Z"/>
    <rect x="424" y="266" width="352" height="68" rx="9" fill="${INK2}"/>
    <rect x="560" y="284" width="80" height="32" rx="5" fill="${RED}"/>
    <path d="M430 330 L448 330 L378 660 L354 660 Z" fill="${RED}"/>
    <path d="M770 330 L752 330 L822 660 L846 660 Z" fill="${RED}"/>
    <line x1="590" y1="334" x2="584" y2="410" stroke="#B5AE9F" stroke-width="6" stroke-linecap="round"/>
    <line x1="612" y1="334" x2="618" y2="410" stroke="#B5AE9F" stroke-width="6" stroke-linecap="round"/>`,

  'shoes-high': () => `
    <path fill="${INK}" d="M350 640 C338 560 356 470 398 396 L410 286 L528 276 C548 352 606 416 696 468 C786 520 862 560 872 640 Z"/>
    <path fill="${RED}" d="M338 640 L880 640 C896 640 896 672 880 672 L338 672 C322 672 322 640 338 640 Z"/>
    <path d="M400 374 L548 354" stroke="${RED}" stroke-width="24" stroke-linecap="round"/>
    <path d="M410 286 L528 276" stroke="#3A3A40" stroke-width="12" stroke-linecap="round"/>
    <g stroke="#B5AE9F" stroke-width="7" stroke-linecap="round">
      <line x1="540" y1="330" x2="582" y2="322"/><line x1="566" y1="374" x2="608" y2="364"/>
      <line x1="596" y1="412" x2="636" y2="400"/><line x1="630" y1="446" x2="668" y2="432"/>
    </g>
    <path d="M776 578 C818 590 852 610 868 640" fill="none" stroke="#3A3A40" stroke-width="7"/>`,

  'shoes-low': () => `
    <path fill="${RED}" d="M340 640 C334 584 352 528 402 506 C462 484 520 474 560 432 C582 410 614 410 642 430 C702 480 782 520 842 560 C872 582 878 612 874 640 Z"/>
    <path fill="${INK}" d="M326 640 L886 640 C900 640 900 668 886 668 L326 668 C312 668 312 640 326 640 Z"/>
    <path fill="${INK}" d="M340 640 C336 600 344 560 362 540 L432 560 C422 590 418 616 422 640 Z"/>
    <g stroke="#151517" stroke-width="7" stroke-linecap="round">
      <line x1="566" y1="452" x2="600" y2="476"/><line x1="606" y1="474" x2="640" y2="498"/><line x1="648" y1="498" x2="682" y2="520"/>
    </g>`,

  'jump-rope': () => `
    <path d="M375 482 C300 130 900 130 825 482" fill="none" stroke="#151517" stroke-width="10" stroke-linecap="round"/>
    <g transform="rotate(-24 420 580)">
      <rect x="400" y="470" width="40" height="224" rx="20" fill="${INK}"/><rect x="400" y="470" width="40" height="36" rx="18" fill="${RED}"/>
    </g>
    <g transform="rotate(24 780 580)">
      <rect x="760" y="470" width="40" height="224" rx="20" fill="${INK}"/><rect x="760" y="470" width="40" height="36" rx="18" fill="${RED}"/>
    </g>`,

  'focus-mitts': () => `${mitt(0, 0)}${mitt(250, 36)}`,

  'gym-timer': () => {
    const dw = 72;
    const dh = 124;
    const gap = 24;
    const colon = 30;
    const total = dw * 4 + gap * 2 + colon + gap;
    let x = 600 - total / 2;
    const y = 362;
    const digits = [0, 3, 0, 0];
    let out = '';
    digits.forEach((d, i) => {
      out += sevenSegment(x, y, dw, dh, DIGITS[d]);
      x += dw;
      if (i === 1) {
        out += `<circle cx="${x + colon / 2}" cy="${y + dh * 0.32}" r="8" fill="#E10600"/><circle cx="${x + colon / 2}" cy="${y + dh * 0.68}" r="8" fill="#E10600"/>`;
        x += colon;
      }
      x += gap;
    });
    const buttons = [0, 1, 2, 3]
      .map((i) => `<rect x="${399 + i * 106}" y="546" width="84" height="34" rx="9" fill="${i === 0 ? '#E10600' : '#2E2E33'}"/>`)
      .join('');
    return `
      <rect x="330" y="290" width="540" height="320" rx="30" fill="${INK}"/>
      <rect x="366" y="334" width="468" height="180" rx="12" fill="#050505"/>
      ${out}
      ${buttons}`;
  },

  'gym-bag': () => `
    <path d="M470 412 C470 300 730 300 730 412" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round"/>
    <path d="M300 470 C258 470 258 580 300 580" fill="none" stroke="#1F1F22" stroke-width="20"/>
    <path d="M900 470 C942 470 942 580 900 580" fill="none" stroke="#1F1F22" stroke-width="20"/>
    <rect x="300" y="400" width="600" height="250" rx="82" fill="${INK}"/>
    <rect x="300" y="506" width="600" height="28" fill="${RED}"/>
    <path d="M372 446 H828" stroke="#3A3A40" stroke-width="7" stroke-linecap="round"/>
    <rect x="588" y="432" width="24" height="44" rx="9" fill="${RED}"/>
    <g fill="#0B0B0C"><circle cx="384" cy="596" r="8"/><circle cx="416" cy="596" r="8"/><circle cx="448" cy="596" r="8"/><circle cx="480" cy="596" r="8"/><circle cx="512" cy="596" r="8"/></g>`,

  'water-bottle': () => `
    <path fill="${INK}" d="M512 340 L688 340 L706 716 C706 736 694 748 674 748 L526 748 C506 748 494 736 494 716 Z"/>
    <rect x="500" y="274" width="200" height="72" rx="15" fill="#1F1F22"/>
    <rect x="556" y="214" width="88" height="68" rx="13" fill="${RED}"/>
    <g stroke="${RED}" stroke-width="8" stroke-linecap="round">
      <line x1="636" y1="430" x2="670" y2="430"/><line x1="640" y1="500" x2="674" y2="500"/>
      <line x1="644" y1="570" x2="678" y2="570"/><line x1="648" y1="640" x2="682" y2="640"/>
    </g>
    <rect x="530" y="372" width="64" height="16" rx="8" fill="${RED}"/>`,
};

export function wrapPlaceholder(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="75%">
      <stop offset="0%" stop-color="#F2EFE8"/><stop offset="100%" stop-color="#D8D3C6"/>
    </radialGradient>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2A2A2E"/><stop offset="100%" stop-color="#0B0B0C"/>
    </linearGradient>
    <linearGradient id="ink2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3A3A40"/><stop offset="100%" stop-color="#1B1B1E"/>
    </linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F01A12"/><stop offset="100%" stop-color="#B00500"/>
    </linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <rect width="1200" height="900" fill="url(#bg)"/>
  <ellipse cx="600" cy="772" rx="250" ry="22" fill="#000" opacity="0.2" filter="url(#soft)"/>
  ${inner}
</svg>`;
}
