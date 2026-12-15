import {
  DEFAULT_COLORS,
  DEFAULT_SECTIONS,
  ResumeData,
  TemplateType,
} from '../types/resume';
import { SAMPLE_RESUME_DATA } from './sampleResume';

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const VALID_TEMPLATES: TemplateType[] = [
  'jake-classic',
  'harvard-executive',
  'modern-minimal',
  'business-professional',
  'tech-sidebar',
  'elegant-timeline',
  'creative-modern',
];

/**
 * Formats a YYYY-MM (or YYYY-MM-DD) date string without UTC timezone shifts.
 */
export function formatResumeDate(
  dateStr?: string,
  style: 'short' | 'numeric' = 'short'
): string {
  if (!dateStr) return '';
  const trimmed = dateStr.trim();
  if (!trimmed) return '';

  const match = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(trimmed);
  if (match) {
    const year = match[1];
    const monthNum = parseInt(match[2], 10);
    if (monthNum >= 1 && monthNum <= 12) {
      if (style === 'numeric') {
        return `${year}.${String(monthNum).padStart(2, '0')}`;
      }
      return `${SHORT_MONTHS[monthNum - 1]} ${year}`;
    }
  }

  return trimmed;
}

/**
 * Returns true when no user-entered content exists in the resume draft.
 */
export function isResumeEmpty(data: ResumeData): boolean {
  const { personalInfo, summary, experience, education, projects, skills, customSections } = data;
  const hasPersonal = Object.values(personalInfo).some(
    (val) => typeof val === 'string' && val.trim().length > 0
  );
  const hasSkills =
    (skills?.simple?.length ?? 0) > 0 || (skills?.categorized?.length ?? 0) > 0;

  return (
    !hasPersonal &&
    !summary?.trim() &&
    experience.length === 0 &&
    education.length === 0 &&
    projects.length === 0 &&
    !hasSkills &&
    customSections.length === 0
  );
}

/**
 * Merges active style choices onto sample data when the resume draft is empty.
 */
export function withSampleFallback(data: ResumeData): ResumeData {
  if (!isResumeEmpty(data)) return data;
  return {
    ...SAMPLE_RESUME_DATA,
    template: data.template,
    colors: data.colors,
    fontFamily: data.fontFamily,
    fontSize: data.fontSize,
    pageFormat: data.pageFormat,
    sections: data.sections,
  };
}

/**
 * Splits multiline text into clean bullet points without leading markers.
 */
export function parseBulletPoints(content?: string): string[] {
  if (!content) return [];
  return content
    .split('\n')
    .map((line) => line.trim().replace(/^[•\-*]\s*/, ''))
    .filter(Boolean);
}

/**
 * Normalizes and validates an external URL for safe linking.
 */
export function normalizeUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;

  const candidate =
    /^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Ensures a hex color string is valid #rrggbb for CSS and PDF rendering.
 */
export function normalizeHexColor(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
  }
  return fallback;
}

/**
 * Returns an alpha-blended hex color (#rrggbbaa) or solid rgb fallback.
 */
export function withHexAlpha(hex: string, alphaHex: string, fallback = '#3b82f6'): string {
  const valid = normalizeHexColor(hex, fallback);
  return `${valid}${alphaHex}`;
}

/**
 * Mixes a hex color with white (amount 0..1 where higher = lighter) into a solid #rrggbb hex.
 */
export function mixHexWithWhite(hex: string, whiteRatio = 0.45, fallback = '#1b4325'): string {
  const valid = normalizeHexColor(hex, fallback).slice(1);
  const r = parseInt(valid.slice(0, 2), 16);
  const g = parseInt(valid.slice(2, 4), 16);
  const b = parseInt(valid.slice(4, 6), 16);
  const mix = (channel: number) =>
    Math.min(255, Math.max(0, Math.round(channel + (255 - channel) * whiteRatio)));
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

/**
 * Extracts up to 2 uppercase initials from a full name for clean monogram avatars.
 */
export function getInitials(fullName?: string): string {
  const parts = (fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Resolves font family CSS string with clean fallbacks.
 */
export function resolveCssFontFamily(fontFamily?: string): string {
  if (!fontFamily) return "'Inter', system-ui, -apple-system, sans-serif";
  if (fontFamily === 'Source Sans Pro' || fontFamily === 'Source Sans 3') {
    return "'Source Sans 3', system-ui, sans-serif";
  }
  if (fontFamily === 'EB Garamond' || fontFamily === 'Georgia' || fontFamily === 'Times New Roman') {
    return "'EB Garamond', Georgia, 'Times New Roman', serif";
  }
  if (fontFamily === 'Lato') {
    return "'Lato', 'Inter', system-ui, sans-serif";
  }
  if (fontFamily === 'Roboto') {
    return "'Roboto', 'Inter', system-ui, sans-serif";
  }
  return "'Inter', system-ui, -apple-system, sans-serif";
}

/**
 * Returns consistent font size & spacing tokens for HTML templates.
 */
export function getTemplateSizeClasses(fontSize: ResumeData['fontSize']) {
  switch (fontSize) {
    case 'small':
      return {
        body: 'text-[10.5px] leading-[1.4]',
        heading: 'text-[12px]',
        subHeading: 'text-[11px]',
        name: 'text-[22px]',
        title: 'text-[14px]',
        meta: 'text-[10px]',
      };
    case 'large':
      return {
        body: 'text-[13px] leading-[1.45]',
        heading: 'text-[15px]',
        subHeading: 'text-[13.5px]',
        name: 'text-[26px]',
        title: 'text-[17px]',
        meta: 'text-[12px]',
      };
    case 'medium':
    default:
      return {
        body: 'text-[11.5px] leading-[1.42]',
        heading: 'text-[13px]',
        subHeading: 'text-[12px]',
        name: 'text-[24px]',
        title: 'text-[15.5px]',
        meta: 'text-[10.5px]',
      };
  }
}

/**
 * Builds a clean, safe filename for PDF export.
 */
export function getResumePdfFilename(fullName?: string): string {
  const cleaned = (fullName || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');
  return cleaned ? `${cleaned}_Resume.pdf` : 'Resume.pdf';
}

/**
 * Normalizes imported or persisted resume data with full schema defaults.
 */
export function normalizeResumeData(raw: Partial<ResumeData>): ResumeData {
  const template = VALID_TEMPLATES.includes(raw.template as TemplateType)
    ? (raw.template as TemplateType)
    : 'jake-classic';

  const existingSectionIds = new Set((raw.sections || []).map((s) => s.id));
  const mergedSections = [
    ...(raw.sections || []).map((s, idx) => ({
      id: s.id,
      title: s.title || s.id,
      visible: typeof s.visible === 'boolean' ? s.visible : true,
      order: typeof s.order === 'number' ? s.order : idx + 1,
    })),
    ...DEFAULT_SECTIONS.filter((ds) => !existingSectionIds.has(ds.id)),
  ];

  return {
    personalInfo: {
      fullName: raw.personalInfo?.fullName ?? '',
      jobTitle: raw.personalInfo?.jobTitle ?? '',
      email: raw.personalInfo?.email ?? '',
      phone: raw.personalInfo?.phone ?? '',
      location: raw.personalInfo?.location ?? '',
      website: raw.personalInfo?.website ?? '',
      linkedin: raw.personalInfo?.linkedin ?? '',
      github: raw.personalInfo?.github ?? '',
      profileImage: raw.personalInfo?.profileImage ?? '',
      birthDate: raw.personalInfo?.birthDate ?? '',
    },
    summary: raw.summary ?? '',
    experience: Array.isArray(raw.experience)
      ? raw.experience.map((exp, idx) => ({
          id: exp.id || `exp-${idx}-${Date.now()}`,
          jobTitle: exp.jobTitle ?? '',
          company: exp.company ?? '',
          location: exp.location ?? '',
          startDate: exp.startDate ?? '',
          endDate: exp.endDate ?? '',
          current: Boolean(exp.current),
          description: exp.description ?? '',
          bulletPoints: Array.isArray(exp.bulletPoints) ? exp.bulletPoints : [],
        }))
      : [],
    education: Array.isArray(raw.education)
      ? raw.education.map((edu, idx) => ({
          id: edu.id || `edu-${idx}-${Date.now()}`,
          degree: edu.degree ?? '',
          institution: edu.institution ?? '',
          location: edu.location ?? '',
          graduationYear: edu.graduationYear ?? '',
          gpa: edu.gpa ?? '',
          honors: edu.honors ?? '',
        }))
      : [],
    projects: Array.isArray(raw.projects)
      ? raw.projects.map((proj, idx) => ({
          id: proj.id || `proj-${idx}-${Date.now()}`,
          title: proj.title ?? '',
          description: proj.description ?? '',
          technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
          liveUrl: proj.liveUrl ?? '',
          githubUrl: proj.githubUrl ?? '',
          startDate: proj.startDate ?? '',
          endDate: proj.endDate ?? '',
        }))
      : [],
    skills: {
      mode: raw.skills?.mode === 'categorized' ? 'categorized' : 'simple',
      simple: Array.isArray(raw.skills?.simple) ? raw.skills.simple : [],
      categorized: Array.isArray(raw.skills?.categorized)
        ? raw.skills.categorized.map((cat, idx) => ({
            id: cat.id || `cat-${idx}-${Date.now()}`,
            name: cat.name ?? '',
            skills: Array.isArray(cat.skills) ? cat.skills : [],
          }))
        : [],
    },
    customSections: Array.isArray(raw.customSections)
      ? raw.customSections.map((cs, idx) => ({
          id: cs.id || `custom-${idx}-${Date.now()}`,
          title: cs.title ?? '',
          content: cs.content ?? '',
          type: cs.type === 'bullets' ? 'bullets' : 'paragraph',
          visible: typeof cs.visible === 'boolean' ? cs.visible : true,
          order: typeof cs.order === 'number' ? cs.order : idx,
          placement: cs.placement === 'left' ? 'left' : 'right',
        }))
      : [],
    sections: mergedSections,
    colors: {
      primary: normalizeHexColor(raw.colors?.primary, DEFAULT_COLORS.primary),
      secondary: normalizeHexColor(raw.colors?.secondary, DEFAULT_COLORS.secondary),
      accent: normalizeHexColor(raw.colors?.accent, DEFAULT_COLORS.accent),
      text: normalizeHexColor(raw.colors?.text, DEFAULT_COLORS.text),
      background: normalizeHexColor(raw.colors?.background, DEFAULT_COLORS.background),
    },
    template,
    pageFormat: raw.pageFormat === 'a4' ? 'a4' : 'letter',
    fontSize:
      raw.fontSize === 'small' || raw.fontSize === 'large'
        ? raw.fontSize
        : 'medium',
    fontFamily: raw.fontFamily || 'Inter',
  };
}
