/* Night-only golden antlers on the original sleeping roof dragon.
 * ImageGen glow study used as art direction; clipped original art preserves every other pixel.
 * This overlay sits above nightShade, never intercepts clicks, and doesn't affect flight. */
(() => {
  'use strict';
  const world = document.getElementById('world');
  if (!world || document.getElementById('spiritDragonHornGlow')) return;
  const style = document.createElement('style');
  style.textContent = '#spiritDragonHornGlow{position:absolute;left:32.5249643367%;top:32.486631016%;width:6.5620542083%;height:4.055258467%;z-index:3;pointer-events:none;overflow:visible;opacity:0;transform-origin:50% 100%;transition:opacity .8s ease;user-select:none}#world.night[data-dragon-mode="night-sleep"] #spiritDragonHornGlow{opacity:.94;animation:dragonSleep 3.8s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#world.night[data-dragon-mode="night-sleep"] #spiritDragonHornGlow{animation:none}}';
  document.head.append(style);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('id','spiritDragonHornGlow');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','0 0 184 91');
  svg.setAttribute('preserveAspectRatio','none');
  svg.innerHTML = `
    <defs>
      <clipPath id="sleepDragonAntlerClip" clipPathUnits="userSpaceOnUse">
        <path d="M105 2 Q109 -1 115 2 Q119 6 123 14 Q122 9 126 9 Q131 9 131 19 Q132 23 136 28 Q140 32 139 35 Q137 37 131 34 L126 25 Q121 20 115 16 Q107 12 105 7 Q103 4 105 2 Z"/>
        <path d="M139 2 Q144 -1 148 3 Q151 7 154 14 Q154 11 157 12 Q161 13 160 22 Q162 25 164 30 Q165 35 162 37 Q157 34 154 31 Q149 26 145 23 Q140 22 139 19 Q137 15 141 14 Q144 14 146 16 Q140 10 138 6 Q137 4 139 2 Z"/>
      </clipPath>
      <filter id="sleepDragonGoldColor" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="1.08 .020 0 0 .020  0 .96 .035 0 .015  0 0 .63 0 .005  0 0 0 1 0"/>
      </filter>
      <filter id="sleepDragonGoldHalo" x="-50%" y="-70%" width="200%" height="240%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.45" result="blur"/>
        <feFlood flood-color="#ffd16a" flood-opacity=".58" result="gold"/>
        <feComposite in="gold" in2="blur" operator="in" result="halo"/>
        <feMerge><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#sleepDragonGoldHalo)">
      <g clip-path="url(#sleepDragonAntlerClip)">
        <image href="assets/city-motion/dragon-night-sleep.png?v=69" x="0" y="0" width="184" height="91" preserveAspectRatio="none" filter="url(#sleepDragonGoldColor)"/>
      </g>
    </g>`;
  world.append(svg);
})();