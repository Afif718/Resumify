import { ResumeData } from '../types/resume';
import { getResumePdfFilename, normalizeResumeData } from './resumeHelpers';

const MAX_JSON_BYTES = 5 * 1024 * 1024; // 5 MB
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripUnsafeKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (!UNSAFE_KEYS.has(key)) {
        clean[key] = stripUnsafeKeys(val);
      }
    }
    return clean;
  }
  return value;
}

export const exportResumeAsJSON = (resumeData: ResumeData, filename?: string) => {
  try {
    const dataStr = JSON.stringify(resumeData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    const baseName = getResumePdfFilename(resumeData.personalInfo.fullName).replace(/\.pdf$/i, '');
    link.download = filename || `${baseName}-${new Date().toISOString().split('T')[0]}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error('Error exporting resume:', error);
    return false;
  }
};

export const importResumeFromJSON = (file: File): Promise<ResumeData> => {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_JSON_BYTES) {
      reject(new Error('JSON file exceeds 5 MB limit'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result === 'string') {
          const parsedRaw = stripUnsafeKeys(JSON.parse(result)) as Partial<ResumeData>;

          if (
            !parsedRaw ||
            typeof parsedRaw !== 'object' ||
            !parsedRaw.personalInfo ||
            typeof parsedRaw.personalInfo !== 'object'
          ) {
            throw new Error('Invalid resume data format');
          }

          resolve(normalizeResumeData(parsedRaw));
        } else {
          throw new Error('Failed to read file');
        }
      } catch {
        reject(new Error('Invalid JSON file or corrupted resume data'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
};
