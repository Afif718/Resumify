import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import { ResumeData } from '../types/resume';
import { getResumePdfFilename } from '../utils/resumeHelpers';
import { ResumePDFDocument } from './ResumePDFDocument';

/**
 * Converts arbitrary image data URLs (e.g. WEBP, SVG) into a clean JPEG data URL
 * that @react-pdf/renderer can always embed reliably without failing.
 */
async function normalizeProfileImageForPdf(imageSrc?: string): Promise<string> {
  if (!imageSrc) return '';
  if (/^data:image\/(png|jpe?g);base64,/i.test(imageSrc)) {
    return imageSrc;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 400;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = imageSrc;
  });
}

/**
 * Generates a vector, text-selectable PDF blob from ResumeData.
 */
export async function generateResumePdfBlob(resumeData: ResumeData): Promise<Blob> {
  const safeImage = await normalizeProfileImageForPdf(
    resumeData.personalInfo.profileImage
  );

  const preparedData: ResumeData = {
    ...resumeData,
    personalInfo: {
      ...resumeData.personalInfo,
      profileImage: safeImage,
    },
  };

  return pdf(React.createElement(ResumePDFDocument, { data: preparedData })).toBlob();
}

/**
 * Directly downloads the generated vector PDF into the user's Downloads folder
 * without opening the browser print dialog.
 */
export async function downloadResumePdf(resumeData: ResumeData): Promise<string> {
  const blob = await generateResumePdfBlob(resumeData);
  const filename = getResumePdfFilename(resumeData.personalInfo.fullName);
  saveAs(blob, filename);
  return filename;
}
