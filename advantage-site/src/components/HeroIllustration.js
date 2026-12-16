// Hero illustration: a blueprint-style drawing of a DFW home with a thermal-camera lens over the kitchen wall.
// Inline SVG (no image request). Every gradient, pattern and clip id carries the "advh-" prefix so it can never collide with another SVG on the page.
// The three hot-spot ellipses carry class "advh-hot" so the stylesheet can add a slow pulse (disabled for reduced motion).
export const HERO_SVG = `<svg role="img" aria-label="Blueprint-style drawing of a two-story DFW home. A thermal camera lens over the kitchen wall reveals a hidden hot spot along a water supply line." viewBox="0 0 600 500" style="display:block;width:100%;height:auto;border-radius:24px">
<defs>
<pattern id="advh-bp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1"/></pattern>
<pattern id="advh-bp5" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#FFFFFF" stroke-opacity="0.10" stroke-width="1"/></pattern>
<radialGradient id="advh-th" cx="0.42" cy="0.58" r="0.75"><stop offset="0" stop-color="#2A0E5E"/><stop offset="1" stop-color="#150733"/></radialGradient>
<radialGradient id="advh-hot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF4B8"/><stop offset="0.22" stop-color="#FFC53D"/><stop offset="0.48" stop-color="#F2592A"/><stop offset="0.75" stop-color="#B5179E" stop-opacity="0.75"/><stop offset="1" stop-color="#5A189A" stop-opacity="0"/></radialGradient>
<clipPath id="advh-lens"><circle cx="196" cy="336" r="74"/></clipPath>
</defs>
<rect width="600" height="500" fill="#102A4E"/>
<rect width="600" height="500" fill="url(#advh-bp)"/>
<rect width="600" height="500" fill="url(#advh-bp5)"/>
<g fill="none" stroke="#9CC3EE" stroke-width="1.6" stroke-linejoin="round">
<path d="M40 420H560" stroke-width="2"/>
<path d="M128 206V420M392 206V420M128 206H392"/>
<path d="M104 210L260 124L416 210" stroke-width="2"/>
<path d="M116 210H404" stroke-opacity="0.5"/>
<path d="M318 162V136H344V176"/>
<rect x="152" y="228" width="44" height="52"/><path d="M174 228V280M152 254H196" stroke-opacity="0.5"/>
<rect x="238" y="228" width="44" height="52"/><path d="M260 228V280M238 254H282" stroke-opacity="0.5"/>
<rect x="324" y="228" width="44" height="52"/><path d="M346 228V280M324 254H368" stroke-opacity="0.5"/>
<path d="M128 300H392" stroke-opacity="0.35" stroke-dasharray="4 5"/>
<rect x="150" y="320" width="58" height="50"/><path d="M179 320V370" stroke-opacity="0.5"/>
<rect x="306" y="320" width="58" height="50"/><path d="M335 320V370" stroke-opacity="0.5"/>
<path d="M240 420V340A20 20 0 0 1 280 340V420"/><circle cx="272" cy="384" r="2" fill="#9CC3EE"/>
<path d="M226 420V412H294V420" stroke-opacity="0.6"/>
<path d="M392 300L466 252L540 300M392 300H540M532 300V420"/>
<rect x="414" y="328" width="98" height="92"/>
<path d="M414 346H512M414 364H512M414 382H512M414 400H512" stroke-opacity="0.45"/>
</g>
<g fill="none" stroke="#5FA8F0" stroke-width="2" stroke-dasharray="6 5" stroke-opacity="0.85">
<path d="M150 418V388H226V300H300V292"/>
<path d="M226 388H440V360"/>
</g>
<g fill="none" stroke="#9CC3EE" stroke-width="1.4"><rect x="430" y="300" width="22" height="60" rx="11" fill="#102A4E"/><path d="M436 316H446" stroke-opacity="0.6"/></g>
<g stroke="#9CC3EE" stroke-opacity="0.55" stroke-width="1" fill="none">
<path d="M128 448H392M128 442V454M392 442V454"/><path d="M392 448H532M532 442V454"/>
<path d="M584 206V420M578 206H590M578 420H590"/>
</g>
<g fill="#9CC3EE" fill-opacity="0.75" font-family="Open Sans, sans-serif" font-size="11" font-weight="600" letter-spacing="1">
<text x="260" y="466" text-anchor="middle">42'-0"</text><text x="462" y="466" text-anchor="middle">22'-0"</text>
<text x="44" y="40">PLAN NO. ADV-02 · DFW RESIDENCE</text><text x="44" y="56" fill-opacity="0.5">SPRING INSPECTION · VISIT 1 OF 2</text>
<text x="454" y="296" text-anchor="middle" font-size="9" fill-opacity="0.6">W/H</text>
</g>
<g clip-path="url(#advh-lens)">
<rect x="110" y="250" width="172" height="172" fill="url(#advh-th)"/>
<ellipse class="advh-hot" cx="226" cy="352" rx="70" ry="58" fill="url(#advh-hot)" opacity="0.55"/>
<ellipse class="advh-hot" cx="214" cy="380" rx="50" ry="40" fill="url(#advh-hot)"/>
<ellipse class="advh-hot" cx="224" cy="330" rx="26" ry="36" fill="url(#advh-hot)" opacity="0.8"/>
<path d="M150 418V388H226V300" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5"/>
<rect x="150" y="320" width="58" height="50" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
</g>
<circle cx="196" cy="336" r="74" fill="none" stroke="#FFFFFF" stroke-width="3"/>
<circle cx="196" cy="336" r="82" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2 6"/>
<g stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"><path d="M196 256V268M196 404V416M116 336H128M264 336H276"/><path d="M188 336H204M196 328V344" stroke-opacity="0.8"/></g>
<path d="M248 284L300 232" stroke="#FFFFFF" stroke-width="1.2"/><circle cx="300" cy="232" r="3.5" fill="#FFFFFF"/>
<g font-family="Open Sans, sans-serif" font-weight="700" font-size="10" fill="#FFFFFF"><rect x="132" y="398" width="54" height="16" rx="3" fill="#000000" fill-opacity="0.45" stroke="none"/><text x="159" y="410" text-anchor="middle">89.2°F</text></g>
</svg>`;

// The illustration plus its two overlay cards (white, red-free).
export function HeroIllustration(money, creditPerYear) {
  return `<div class="hero-art">
  ${HERO_SVG}
  <div class="hero-card hero-card--scan">
    <p class="hero-card-eyebrow"><span class="d-only">Thermal scan · Kitchen</span><span class="m-only">Found it</span></p>
    <p class="hero-card-title"><span class="d-only">Moisture behind the wall, caught before it's a disaster</span><span class="m-only">Hidden leak, kitchen wall</span></p>
    <p class="hero-card-sub d-only">Supply line flagged: fix within 30 days</p>
  </div>
  <div class="hero-card hero-card--credit">
    <p class="hero-card-eyebrow">Your restoration credit</p>
    <p class="hero-card-num">${money(creditPerYear)}</p>
    <p class="hero-card-sub">after 12 months of Advantage</p>
    <div class="hero-bar" role="img" aria-label="72 percent of the way there"><i style="width:72%"></i></div>
  </div>
</div>`;
}
