import { useEffect, useState } from 'react';
import { SLIDES } from '../data/talkData';

const CACHE_NAME = 'slide-images-cache';

export function useOfflineSlideCache(isOnline: boolean) {
  const [cachedReady, setCachedReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('caches' in window)) return;

    let cancelled = false;
    const extraDiagrams = [
      '/src/assets/images/diagram_sphere_to_flat_peel_1797334150743.jpg',
      '/src/assets/images/diagram_spherical_triangle_draw_1797334150099.jpg',
      '/src/assets/images/diagram_flat_vs_round_draw_1797334149633.jpg',
      '/src/assets/images/diagram_compass_working_1797334148958.jpg',
    ];
    const uniqueUrls = Array.from(
      new Set([...SLIDES.map((s) => s.imageUrl), ...extraDiagrams].filter(Boolean))
    );

    const warmCache = async () => {
      try {
        const cache = await window.caches.open(CACHE_NAME);
        let availableCount = 0;

        for (const url of uniqueUrls) {
          const existing = await cache.match(url);
          if (existing) {
            availableCount++;
            continue;
          }
          if (!isOnline) continue;
          try {
            const res = await fetch(url, { credentials: 'same-origin' });
            if (res.ok) {
              await cache.put(url, res.clone());
              availableCount++;
            }
          } catch {
            // Skip transient fetch errors while warming cache
          }
        }

        if (!cancelled) {
          setCachedReady(uniqueUrls.length > 0 && availableCount === uniqueUrls.length);
        }
      } catch {
        // Cache API unavailable or restricted
      }
    };

    warmCache();
    return () => {
      cancelled = true;
    };
  }, [isOnline]);

  return cachedReady;
}
