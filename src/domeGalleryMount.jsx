import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import DomeGallery from './components/DomeGallery';

const FALLBACK_WEB_PHOTOS = [
  { src: '/images/photo1.jpg', alt: 'Pappa & Mummy — Gift of God' },
  { src: '/images/photo2.jpg', alt: 'The Inner Circle — Friendship & Laughter' },
  { src: '/images/photo3.jpg', alt: 'Golden Hour Glow — Portrait Series' },
  { src: '/images/photo4.jpg', alt: 'Campus Breaks — Memories' },
  { src: '/images/photo5.jpg', alt: 'Roots & Beginnings — Childhood Nostalgia' },
  { src: '/images/photo6.jpg', alt: 'Celebration Vibes — Smiles & Sunshine' },
  { src: '/images/photo7.jpg', alt: 'Function Day — Memories' },
  { src: '/images/photo8.jpg', alt: 'Dream — Milestone Unboxing' },
  { src: '/images/photo9.jpg', alt: 'Gap Roads — Rider Diaries' },
  { src: '/images/photo10.jpg', alt: 'Forever — Outings' }
];

function getExistingWebImages() {
  const basePhotos =
    typeof window !== 'undefined' &&
    Array.isArray(window.COVERFLOW_GALLERY_CONFIG) &&
    window.COVERFLOW_GALLERY_CONFIG.length > 0
      ? window.COVERFLOW_GALLERY_CONFIG.map((item) => ({
          src: item.src,
          alt: item.subtitle ? `${item.title} — ${item.subtitle}` : item.title || 'Cherished Moment'
        }))
      : FALLBACK_WEB_PHOTOS;

  // Build an organic 35x5 staggered arrangement across the sphere so all 10 photos
  // mix naturally across rows & columns without repeating in identical vertical stripes.
  const segments = 35;
  const rowsPerCol = 5;
  const n = basePhotos.length;
  if (n <= 1) return basePhotos;

  const grid = Array.from({ length: segments }, () => Array(rowsPerCol).fill(-1));
  const counts = Array(n).fill(0);

  for (let col = 0; col < segments; col++) {
    for (let row = 0; row < rowsPerCol; row++) {
      const forbidden = new Set();
      if (row > 0) forbidden.add(grid[col][row - 1]);
      if (col > 0) {
        forbidden.add(grid[col - 1][row]);
        if (row > 0) forbidden.add(grid[col - 1][row - 1]);
        if (row + 1 < rowsPerCol) forbidden.add(grid[col - 1][row + 1]);
      }
      if (col === segments - 1) {
        forbidden.add(grid[0][row]);
      }

      // Deterministic pseudo-random offset rotated per (col, row), preferring least-used photos
      const startOffset = (col * 3 + row * 7) % n;
      let bestIdx = 0;
      let bestScore = Infinity;

      for (let step = 0; step < n; step++) {
        const candidate = (startOffset + step) % n;
        if (forbidden.has(candidate)) continue;
        const score = counts[candidate] * 100 + step;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = candidate;
        }
      }

      grid[col][row] = bestIdx;
      counts[bestIdx]++;
    }
  }

  const distributed = [];
  for (let col = 0; col < segments; col++) {
    for (let row = 0; row < rowsPerCol; row++) {
      distributed.push(basePhotos[grid[col][row]]);
    }
  }
  return distributed;
}

const mountEl = document.getElementById('dome-gallery-mount');
if (mountEl) {
  const images = getExistingWebImages();
  createRoot(mountEl).render(
    <StrictMode>
      <DomeGallery
        images={images}
        fit={0.6}
        minRadius={500}
        padFactor={0.14}
        overlayBlurColor="#f4e0f1"
        grayscale={false}
        openedImageWidth="min(400px, 78vw, 56dvh)"
        openedImageHeight="min(400px, 78vw, 56dvh)"
        imageBorderRadius="22px"
        openedImageBorderRadius="28px"
      />
    </StrictMode>
  );
}
