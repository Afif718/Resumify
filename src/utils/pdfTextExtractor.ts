export interface ExtractedTextLine {
  text: string;
  fontSize: number;
  isBold: boolean;
  x: number;
  y: number;
  page: number;
}

export interface PdfExtractionResult {
  lines: ExtractedTextLine[];
  links: string[];
  pageCount: number;
  rawCharCount: number;
  metadataText?: string;
}

interface RawSpan {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  isBold: boolean;
}

let workerConfigured = false;

function buildLinesFromSpans(spans: RawSpan[], page: number): ExtractedTextLine[] {
  if (spans.length === 0) return [];

  // Sort top-to-bottom (higher PDF Y = higher on page), then left-to-right
  const sorted = [...spans].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 2.5) return b.y - a.y;
    return a.x - b.x;
  });

  const rows: RawSpan[][] = [];
  for (const span of sorted) {
    const lastRow = rows[rows.length - 1];
    if (!lastRow) {
      rows.push([span]);
      continue;
    }
    const avgY = lastRow.reduce((acc, s) => acc + s.y, 0) / lastRow.length;
    const avgFont = lastRow.reduce((acc, s) => acc + s.fontSize, 0) / lastRow.length;
    const tolerance = Math.max(3, avgFont * 0.45);
    if (Math.abs(span.y - avgY) <= tolerance) {
      lastRow.push(span);
    } else {
      rows.push([span]);
    }
  }

  const lines: ExtractedTextLine[] = [];
  for (const row of rows) {
    const rowSorted = row.sort((a, b) => a.x - b.x);
    let combined = '';
    let prevEndX: number | null = null;
    let maxFont = 0;
    let boldChars = 0;
    let totalChars = 0;

    for (const span of rowSorted) {
      const piece = span.str;
      if (!piece) continue;
      if (prevEndX !== null) {
        const gap = span.x - prevEndX;
        const spaceThreshold = Math.max(1.5, span.fontSize * 0.22);
        if (gap > spaceThreshold && !combined.endsWith(' ') && !piece.startsWith(' ')) {
          combined += gap > span.fontSize * 2.2 ? '  ' : ' ';
        }
      }
      combined += piece;
      prevEndX = span.x + Math.max(0, span.width);
      maxFont = Math.max(maxFont, span.fontSize);
      const trimmedLen = piece.trim().length;
      totalChars += trimmedLen;
      if (span.isBold) boldChars += trimmedLen;
    }

    const cleaned = combined.replace(/\s{3,}/g, '  ').trim();
    if (cleaned) {
      lines.push({
        text: cleaned,
        fontSize: maxFont || 10,
        isBold: totalChars > 0 && boldChars / totalChars >= 0.5,
        x: rowSorted[0].x,
        y: rowSorted[0].y,
        page,
      });
    }
  }

  return lines;
}

/**
 * Detects whether a page uses a clear two-column/sidebar layout and extracts
 * full-width top header lines first, then left column, then right column.
 */
function extractColumnAwareLines(
  spans: RawSpan[],
  pageWidth: number,
  page: number
): ExtractedTextLine[] {
  if (spans.length === 0) return [];

  // Probe candidate gutters between 28% and 50% of page width
  let bestSplitX: number | null = null;
  let bestScore = -1;

  for (let frac = 0.28; frac <= 0.5; frac += 0.02) {
    const splitX = pageWidth * frac;
    let leftCount = 0;
    let rightCount = 0;
    let crossingCount = 0;

    for (const s of spans) {
      if (!s.str.trim()) continue;
      const startX = s.x;
      const endX = s.x + Math.max(0, s.width);
      if (startX < splitX - 8 && endX > splitX + 8) {
        crossingCount++;
      } else if (endX <= splitX + 4) {
        leftCount++;
      } else if (startX >= splitX - 4) {
        rightCount++;
      }
    }

    if (leftCount >= 8 && rightCount >= 12 && crossingCount <= Math.max(3, spans.length * 0.06)) {
      const score = Math.min(leftCount, rightCount) - crossingCount * 4;
      if (score > bestScore) {
        bestScore = score;
        bestSplitX = splitX;
      }
    }
  }

  if (bestSplitX === null) {
    return buildLinesFromSpans(spans, page);
  }

  // Separate spans cleanly above any crossing header banner if present
  let headerCutoffY = Infinity;
  for (const s of spans) {
    if (!s.str.trim()) continue;
    const endX = s.x + Math.max(0, s.width);
    if (s.x < bestSplitX - 8 && endX > bestSplitX + 8) {
      headerCutoffY = Math.min(headerCutoffY, s.y);
    }
  }

  const headerSpans: RawSpan[] = [];
  const leftSpans: RawSpan[] = [];
  const rightSpans: RawSpan[] = [];

  for (const s of spans) {
    if (headerCutoffY < Infinity && s.y >= headerCutoffY - 2) {
      headerSpans.push(s);
    } else if (s.x + Math.max(0, s.width) * 0.5 < bestSplitX) {
      leftSpans.push(s);
    } else {
      rightSpans.push(s);
    }
  }

  return [
    ...buildLinesFromSpans(headerSpans, page),
    ...buildLinesFromSpans(leftSpans, page),
    ...buildLinesFromSpans(rightSpans, page),
  ];
}

/**
 * Dynamically loads pdfjs-dist and extracts ordered text lines and link annotations
 * 100% locally in the browser.
 */
export async function extractPdfContent(file: File): Promise<PdfExtractionResult> {
  const [pdfjs, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  if (!workerConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
    workerConfigured = true;
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  let metadataText: string | undefined;
  const allLines: ExtractedTextLine[] = [];
  const linkSet = new Set<string>();
  let rawCharCount = 0;

  try {
    try {
      const meta = await pdf.getMetadata();
      const info = meta?.info as Record<string, unknown> | undefined;
      if (info && typeof info.Subject === 'string') {
        metadataText = info.Subject;
      }
    } catch {
      // Ignore optional metadata read failures
    }

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1 });

      // Extract embedded clickable links
      try {
        const annotations = await page.getAnnotations();
        for (const ann of annotations) {
          if (ann?.subtype === 'Link' && typeof ann.url === 'string' && ann.url.trim()) {
            linkSet.add(ann.url.trim());
          }
        }
      } catch {
        // Ignore annotation errors
      }

      const textContent = await page.getTextContent();
      const styles = textContent.styles as Record<string, { fontFamily?: string }> | undefined;
      const spans: RawSpan[] = [];

      for (const item of textContent.items) {
        if (!('str' in item) || typeof item.str !== 'string') continue;
        const trimmedLen = item.str.trim().length;
        rawCharCount += trimmedLen;
        if (trimmedLen === 0 && !item.str.includes(' ')) continue;

        const t = item.transform as number[];
        const fontSize = Math.hypot(t[0] || 0, t[1] || 0) || item.height || 10;
        const styleInfo = item.fontName && styles ? styles[item.fontName] : undefined;
        const fontHint = `${item.fontName || ''} ${styleInfo?.fontFamily || ''}`.toLowerCase();
        const isBold =
          fontHint.includes('bold') ||
          fontHint.includes('semibold') ||
          fontHint.includes('demi') ||
          fontHint.includes('heavy') ||
          fontHint.includes('black') ||
          fontHint.includes('-b');

        spans.push({
          str: item.str,
          x: t[4] || 0,
          y: t[5] || 0,
          width: item.width || 0,
          fontSize,
          isBold,
        });
      }

      const pageLines = extractColumnAwareLines(spans, viewport.width, pageNum);
      allLines.push(...pageLines);
    }

    return {
      lines: allLines,
      links: Array.from(linkSet),
      pageCount: pdf.numPages,
      rawCharCount,
      metadataText,
    };
  } finally {
    try {
      await loadingTask.destroy();
    } catch {
      // Ignore worker teardown errors
    }
  }
}
