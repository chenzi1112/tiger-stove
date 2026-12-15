
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const bursts = new Map();
const maxBursts = 5;

function removeBurst(node) {
  clearTimeout(bursts.get(node));
  bursts.delete(node);
  node.remove();
}

function clearBursts() {
  for (const node of bursts.keys()) removeBurst(node);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearBursts();
});
addEventListener('pagehide', clearBursts);
reducedMotion.addEventListener('change', clearBursts);

export function showClickParticles(x, y, kind = 'control', surface = document.body) {
  if (reducedMotion.matches || document.hidden) return;
  if (bursts.size >= maxBursts) removeBurst(bursts.keys().next().value);

  const onArtifact = kind !== 'control';
  const burst = document.createElement('span');
  burst.className = 'museum-particle-burst';
  burst.dataset.kind = kind;
  burst.setAttribute('aria-hidden', 'true');
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  const halo = document.createElement('span');
  halo.className = 'museum-particle-halo';
  burst.append(halo);

  const count = onArtifact ? (compact.matches ? 10 : 15) : (compact.matches ? 5 : 7);
  const radius = onArtifact ? (compact.matches ? 45 : 58) : 29;
  const start = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const angle = start + (i / count) * Math.PI * 2 + (Math.random() - .5) * .3;
    const distance = radius * (.48 + Math.random() * .52);
    const fleck = document.createElement('span');
    fleck.className = i % 3 === 0 ? 'museum-particle-fleck is-spark' : 'museum-particle-fleck';
    fleck.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    fleck.style.setProperty('--dy', `${Math.sin(angle) * distance - 6}px`);
    fleck.style.setProperty('--rotation', `${angle}rad`);
    fleck.style.setProperty('--scale', (0.66 + Math.random() * .62).toFixed(2));
    fleck.style.setProperty('--duration', `${(onArtifact ? 360 : 235) + Math.random() * 185}ms`);
    burst.append(fleck);
  }
  surface.append(burst);
  bursts.set(burst, setTimeout(() => removeBurst(burst), 580));
}
