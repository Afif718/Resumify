import { Font } from '@react-pdf/renderer';

import inter400 from '@fontsource/inter/files/inter-latin-400-normal.woff';
import inter400Italic from '@fontsource/inter/files/inter-latin-400-italic.woff';
import inter500 from '@fontsource/inter/files/inter-latin-500-normal.woff';
import inter600 from '@fontsource/inter/files/inter-latin-600-normal.woff';
import inter700 from '@fontsource/inter/files/inter-latin-700-normal.woff';
import inter700Italic from '@fontsource/inter/files/inter-latin-700-italic.woff';

import garamond400 from '@fontsource/eb-garamond/files/eb-garamond-latin-400-normal.woff';
import garamond400Italic from '@fontsource/eb-garamond/files/eb-garamond-latin-400-italic.woff';
import garamond500 from '@fontsource/eb-garamond/files/eb-garamond-latin-500-normal.woff';
import garamond600 from '@fontsource/eb-garamond/files/eb-garamond-latin-600-normal.woff';
import garamond700 from '@fontsource/eb-garamond/files/eb-garamond-latin-700-normal.woff';
import garamond700Italic from '@fontsource/eb-garamond/files/eb-garamond-latin-700-italic.woff';

import lato400 from '@fontsource/lato/files/lato-latin-400-normal.woff';
import lato400Italic from '@fontsource/lato/files/lato-latin-400-italic.woff';
import lato700 from '@fontsource/lato/files/lato-latin-700-normal.woff';
import lato700Italic from '@fontsource/lato/files/lato-latin-700-italic.woff';

import sourceSans400 from '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff';
import sourceSans400Italic from '@fontsource/source-sans-3/files/source-sans-3-latin-400-italic.woff';
import sourceSans600 from '@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff';
import sourceSans700 from '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff';
import sourceSans700Italic from '@fontsource/source-sans-3/files/source-sans-3-latin-700-italic.woff';

import roboto400 from '@fontsource/roboto/files/roboto-latin-400-normal.woff';
import roboto400Italic from '@fontsource/roboto/files/roboto-latin-400-italic.woff';
import roboto500 from '@fontsource/roboto/files/roboto-latin-500-normal.woff';
import roboto700 from '@fontsource/roboto/files/roboto-latin-700-normal.woff';
import roboto700Italic from '@fontsource/roboto/files/roboto-latin-700-italic.woff';

let registered = false;

export function ensurePdfFontsRegistered() {
  if (registered) return;
  registered = true;

  // Keep normal prose words intact; only break overly long URLs, emails,
  // slash-lists, or unbroken tokens so narrow sidebars never overflow.
  Font.registerHyphenationCallback((word) => {
    if (!word) return [''];
    if (word.length <= 18) return [word];

    const tokens = word.split(/(?<=[/@_\-.])|(?=@)/g).filter(Boolean);
    const result: string[] = [];
    for (const token of tokens) {
      if (token.length <= 24) {
        result.push(token);
      } else {
        for (let i = 0; i < token.length; i += 18) {
          result.push(token.slice(i, i + 18));
        }
      }
    }
    return result.length > 0 ? result : [word];
  });

  Font.register({
    family: 'Inter',
    fonts: [
      { src: inter400, fontWeight: 400, fontStyle: 'normal' },
      { src: inter400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: inter500, fontWeight: 500, fontStyle: 'normal' },
      { src: inter600, fontWeight: 600, fontStyle: 'normal' },
      { src: inter700, fontWeight: 700, fontStyle: 'normal' },
      { src: inter700Italic, fontWeight: 700, fontStyle: 'italic' },
    ],
  });

  Font.register({
    family: 'EB Garamond',
    fonts: [
      { src: garamond400, fontWeight: 400, fontStyle: 'normal' },
      { src: garamond400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: garamond500, fontWeight: 500, fontStyle: 'normal' },
      { src: garamond600, fontWeight: 600, fontStyle: 'normal' },
      { src: garamond700, fontWeight: 700, fontStyle: 'normal' },
      { src: garamond700Italic, fontWeight: 700, fontStyle: 'italic' },
    ],
  });

  Font.register({
    family: 'Lato',
    fonts: [
      { src: lato400, fontWeight: 400, fontStyle: 'normal' },
      { src: lato400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: lato700, fontWeight: 700, fontStyle: 'normal' },
      { src: lato700Italic, fontWeight: 700, fontStyle: 'italic' },
    ],
  });

  Font.register({
    family: 'Source Sans 3',
    fonts: [
      { src: sourceSans400, fontWeight: 400, fontStyle: 'normal' },
      { src: sourceSans400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: sourceSans600, fontWeight: 600, fontStyle: 'normal' },
      { src: sourceSans700, fontWeight: 700, fontStyle: 'normal' },
      { src: sourceSans700Italic, fontWeight: 700, fontStyle: 'italic' },
    ],
  });

  Font.register({
    family: 'Roboto',
    fonts: [
      { src: roboto400, fontWeight: 400, fontStyle: 'normal' },
      { src: roboto400Italic, fontWeight: 400, fontStyle: 'italic' },
      { src: roboto500, fontWeight: 500, fontStyle: 'normal' },
      { src: roboto700, fontWeight: 700, fontStyle: 'normal' },
      { src: roboto700Italic, fontWeight: 700, fontStyle: 'italic' },
    ],
  });
}

export function resolvePdfFontFamily(fontFamily?: string): string {
  switch (fontFamily) {
    case 'EB Garamond':
    case 'Georgia':
    case 'Times New Roman':
      return 'EB Garamond';
    case 'Lato':
      return 'Lato';
    case 'Source Sans 3':
    case 'Source Sans Pro':
      return 'Source Sans 3';
    case 'Roboto':
      return 'Roboto';
    case 'Inter':
    case 'Poppins':
    case 'Arial':
    case 'Helvetica':
    default:
      return 'Inter';
  }
}
