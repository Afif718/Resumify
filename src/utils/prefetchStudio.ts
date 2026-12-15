let prefetched = false;

/**
 * Warms the lazy ResumeMaker chunk and studio font subsets in the background
 * without blocking initial landing-page FCP or click INP.
 */
export function prefetchStudio(): void {
  if (prefetched) return;
  prefetched = true;
  void import('../pages/ResumeMaker');
  void import('./studioFonts');
}
