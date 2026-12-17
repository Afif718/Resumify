import {
  CustomSection,
  DEFAULT_COLORS,
  DEFAULT_SECTIONS,
  Education,
  Experience,
  Project,
  ResumeData,
  SkillCategory,
  Skills,
} from '../types/resume';
import { ExtractedTextLine, extractPdfContent } from './pdfTextExtractor';
import { normalizeUrl } from './resumeHelpers';
import { importResumeFromJSON } from './resumeImportExport';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export type SectionCategory =
  | 'header'
  | 'summary'
  | 'experience'
  | 'education'
  | 'projects'
  | 'skills'
  | 'custom';

export interface ParsedResumeStats {
  sourceType: 'pdf' | 'text' | 'json';
  fileName: string;
  pageCount: number;
  experienceCount: number;
  educationCount: number;
  projectCount: number;
  skillCount: number;
  customSectionCount: number;
  linksFound: number;
  hasSummary: boolean;
}

export interface ParsedResumeOutcome {
  resumeData: ResumeData;
  stats: ParsedResumeStats;
  warnings: string[];
}

const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

const DATE_TOKEN =
  '(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[.,\\s-]+(?:19|20)\\d{2}|\\d{1,2}[/.](?:19|20)\\d{2}|(?:19|20)\\d{2}[.-]\\d{1,2}|(?:19|20)\\d{2})';

const DATE_RANGE_REGEX = new RegExp(
  `(${DATE_TOKEN})\\s*(?:-|–|—|to|until)\\s*(present|current|now|ongoing|${DATE_TOKEN})`,
  'i'
);

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}(?:[\s.-]?\d{1,4})?/;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s|,;)>]+/gi;
const SOCIAL_HANDLE_REGEX = /(?:linkedin\.com\/in\/|github\.com\/)[A-Za-z0-9._/-]+/gi;
const BULLET_PREFIX_REGEX = /^\s*(?:[•▪◦‣⁃–—*-]|\d+\.)\s+/;

const SECTION_PATTERNS: Array<{ category: SectionCategory; label?: string; re: RegExp }> = [
  {
    category: 'summary',
    re: /^(?:professional\s+summary|executive\s+summary|career\s+summary|summary|career\s+objective|objective|about\s+me|profile|about)$/i,
  },
  {
    category: 'experience',
    re: /^(?:professional\s+experience|work\s+experience|work\s+history|employment\s+history|employment|experience|career\s+history|internships?)$/i,
  },
  {
    category: 'education',
    re: /^(?:education|academic\s+background|academics|educational\s+qualifications|qualifications)$/i,
  },
  {
    category: 'projects',
    re: /^(?:selected\s+projects|key\s+projects|personal\s+projects|academic\s+projects|projects)$/i,
  },
  {
    category: 'skills',
    re: /^(?:technical\s+skills|key\s+skills|core\s+competencies|competencies|skills|skills\s*&\s*tools|technologies|tech\s+stack|tools\s*&\s*technologies)$/i,
  },
  {
    category: 'custom',
    re: /^(?:certifications?|licenses?\s*(?:&|and)?\s*certifications?|certificates?|languages?|awards?\s*(?:&|and)?\s*honors?|honors?|achievements?|publications?|volunteering|volunteer\s+experience|extracurricular(?:\s+activities)?|activities|interests?|references?|courses?|training)$/i,
  },
];

const DEGREE_KEYWORD_REGEX =
  /\b(?:b\.?\s?s\.?|b\.?\s?a\.?|b\.?\s?sc\.?|b\.?\s?tech\.?|b\.?\s?e\.?|bba|m\.?\s?s\.?|m\.?\s?a\.?|m\.?\s?sc\.?|m\.?\s?tech\.?|mba|ph\.?\s?d\.?|bachelor(?:'s)?|master(?:'s)?|associate(?:'s)?|diploma|high\s+school|degree)\b/i;

function makeId(prefix: string, idx: number): string {
  return `${prefix}-${Date.now()}-${idx}`;
}

function normalizeTokenToMonthYear(raw: string): string {
  const cleaned = raw.trim().replace(/,/g, '');
  if (/^(present|current|now|ongoing)$/i.test(cleaned)) return '';

  // YYYY-MM or YYYY.MM
  const isoMatch = /^((?:19|20)\d{2})[.-](\d{1,2})$/.exec(cleaned);
  if (isoMatch) {
    const month = isoMatch[2].padStart(2, '0');
    return Number(month) >= 1 && Number(month) <= 12 ? `${isoMatch[1]}-${month}` : isoMatch[1];
  }

  // MM/YYYY or MM.YYYY
  const slashMatch = /^(\d{1,2})[/.]((?:19|20)\d{2})$/.exec(cleaned);
  if (slashMatch) {
    const month = slashMatch[1].padStart(2, '0');
    return Number(month) >= 1 && Number(month) <= 12 ? `${slashMatch[2]}-${month}` : slashMatch[2];
  }

  // Month YYYY
  const monthWordMatch = /^([a-zA-Z]+)[.\s-]+((?:19|20)\d{2})$/.exec(cleaned);
  if (monthWordMatch) {
    const month = MONTH_MAP[monthWordMatch[1].toLowerCase()];
    if (month) return `${monthWordMatch[2]}-${month}`;
    return monthWordMatch[2];
  }

  // Year only
  const yearMatch = /\b((?:19|20)\d{2})\b/.exec(cleaned);
  return yearMatch ? yearMatch[1] : cleaned;
}

function extractDateRangeFromText(text: string): {
  startDate: string;
  endDate: string;
  current: boolean;
  remainder: string;
} | null {
  const match = DATE_RANGE_REGEX.exec(text);
  if (!match) return null;

  const rawStart = match[1];
  const rawEnd = match[2];
  const isCurrent = /^(present|current|now|ongoing)$/i.test(rawEnd.trim());
  const startDate = normalizeTokenToMonthYear(rawStart);
  const endDate = isCurrent ? '' : normalizeTokenToMonthYear(rawEnd);
  const remainder = text
    .replace(match[0], '')
    .replace(/^[\s|,;–—-]+|[\s|,;–—-]+$/g, '')
    .trim();

  return { startDate, endDate, current: isCurrent, remainder };
}

function stripBulletMarker(line: string): { isBullet: boolean; text: string } {
  if (BULLET_PREFIX_REGEX.test(line)) {
    return {
      isBullet: true,
      text: line.replace(BULLET_PREFIX_REGEX, '').trim(),
    };
  }
  return { isBullet: false, text: line.trim() };
}

function normalizeHeadingCandidate(text: string): string {
  return text
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/[:\-–—|]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectSectionHeading(
  line: ExtractedTextLine,
  medianFontSize: number
): { category: SectionCategory; title: string } | null {
  const normalized = normalizeHeadingCandidate(line.text);
  if (!normalized || normalized.length > 48 || normalized.endsWith('.')) return null;

  for (const pat of SECTION_PATTERNS) {
    if (pat.re.test(normalized)) {
      return { category: pat.category, title: normalized };
    }
  }

  // Fallback for styled headings (bold/uppercase/larger font) containing known keywords
  const looksProminent =
    line.isBold ||
    line.fontSize >= medianFontSize * 1.15 ||
    (normalized === normalized.toUpperCase() && /[A-Z]{3,}/.test(normalized));

  if (looksProminent && normalized.split(/\s+/).length <= 4) {
    for (const pat of SECTION_PATTERNS) {
      if (pat.re.test(normalized)) {
        return { category: pat.category, title: normalized };
      }
    }
  }

  return null;
}

function isContactOrMetaLine(text: string): boolean {
  const clean = text.trim();
  if (!clean) return true;
  if (EMAIL_REGEX.test(clean) || URL_REGEX.test(clean) || SOCIAL_HANDLE_REGEX.test(clean)) {
    URL_REGEX.lastIndex = 0;
    SOCIAL_HANDLE_REGEX.lastIndex = 0;
    return true;
  }
  const phoneDigits = clean.replace(/\D/g, '');
  if (PHONE_REGEX.test(clean) && phoneDigits.length >= 7 && phoneDigits.length <= 15) {
    return true;
  }
  if (/^(contact(\s+information)?|resume|curriculum\s+vitae|cv|page\s+\d+)$/i.test(clean)) {
    return true;
  }
  return false;
}

function looksLikeLocation(text: string): boolean {
  const clean = text.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  if (!clean || clean.length > 55 || EMAIL_REGEX.test(clean) || /https?:\/\//i.test(clean)) {
    return false;
  }
  return (
    /^[A-Za-z .'-]+,\s*[A-Za-z .'-]{2,}(?:\s+\d{4,6})?$/.test(clean) ||
    /\b(remote|hybrid|united states|usa|uk|canada|bangladesh|india|germany|australia)\b/i.test(clean)
  );
}

function joinWrappedText(prev: string, next: string): string {
  if (prev.endsWith('-') && /^[a-z]/.test(next)) {
    return `${prev.slice(0, -1)}${next}`;
  }
  return `${prev} ${next}`;
}

function extractPersonalInfo(
  headerLines: ExtractedTextLine[],
  allLines: ExtractedTextLine[],
  pdfLinks: string[]
): ResumeData['personalInfo'] {
  const info: ResumeData['personalInfo'] = {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    profileImage: '',
    birthDate: '',
  };

  const scanScope = [...headerLines, ...allLines.slice(0, 35)];
  const candidateUrls = new Set<string>(pdfLinks);

  for (const line of scanScope) {
    const raw = line.text;

    if (!info.email) {
      const emailMatch = EMAIL_REGEX.exec(raw);
      if (emailMatch) info.email = emailMatch[0];
    }

    if (!info.phone && !DATE_RANGE_REGEX.test(raw)) {
      const phoneMatch = PHONE_REGEX.exec(raw);
      if (phoneMatch) {
        const digits = phoneMatch[0].replace(/\D/g, '');
        if (digits.length >= 7 && digits.length <= 15) {
          info.phone = phoneMatch[0].trim();
        }
      }
    }

    const urlMatches = raw.match(URL_REGEX) || [];
    urlMatches.forEach((u) => candidateUrls.add(u));
    const socialMatches = raw.match(SOCIAL_HANDLE_REGEX) || [];
    socialMatches.forEach((u) => candidateUrls.add(u));
  }

  // Classify links cleanly
  for (const rawLink of candidateUrls) {
    const trimmed = rawLink.replace(/[.,;)]+$/, '').trim();
    if (trimmed.toLowerCase().startsWith('mailto:')) {
      if (!info.email) info.email = trimmed.slice(7).trim();
      continue;
    }

    const safeUrl = normalizeUrl(trimmed);
    if (!safeUrl) continue;

    const lower = safeUrl.toLowerCase();
    if (lower.includes('linkedin.com')) {
      if (!info.linkedin) info.linkedin = safeUrl;
    } else if (lower.includes('github.com')) {
      if (!info.github) info.github = safeUrl;
    } else if (!info.email || !lower.includes(info.email.split('@')[1]?.toLowerCase() || '\0')) {
      if (!info.website) info.website = safeUrl;
    }
  }

  // Detect Full Name (largest non-contact top header line with letters)
  const topLines = headerLines.length > 0 ? headerLines : allLines.slice(0, 10);
  const nameCandidates = topLines.filter((l) => {
    const t = l.text.trim();
    if (t.length < 3 || t.length > 60) return false;
    if (isContactOrMetaLine(t) || looksLikeLocation(t) || DATE_RANGE_REGEX.test(t)) return false;
    const words = t.split(/\s+/);
    if (words.length < 1 || words.length > 5) return false;
    return /^[A-Za-z][A-Za-z .'-]+$/.test(t);
  });

  if (nameCandidates.length > 0) {
    const bestName = [...nameCandidates].sort((a, b) => b.fontSize - a.fontSize)[0];
    info.fullName = bestName.text.trim();

    const nameIdx = topLines.indexOf(bestName);
    for (let i = nameIdx + 1; i < Math.min(topLines.length, nameIdx + 4); i++) {
      const cand = topLines[i].text.trim();
      if (
        cand &&
        cand.length <= 75 &&
        cand !== info.fullName &&
        !isContactOrMetaLine(cand) &&
        !looksLikeLocation(cand) &&
        !DATE_RANGE_REGEX.test(cand)
      ) {
        info.jobTitle = cand;
        break;
      }
    }
  }

  // Detect location in header lines (handling pipe/bullet joined contact rows)
  for (const line of topLines) {
    if (info.location) break;
    const segments = line.text
      .split(/[|•·]/)
      .map((s) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim());
    for (const seg of segments) {
      if (looksLikeLocation(seg) && seg !== info.fullName && seg !== info.jobTitle) {
        info.location = seg;
        break;
      }
    }
  }

  return info;
}

function splitRoleAndCompany(headerText: string): {
  primary: string;
  secondary: string;
  location: string;
} {
  const parts = headerText
    .split(/\s*(?:\||—|–|·|•)\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    return {
      primary: parts[0],
      secondary: parts[1],
      location: parts.slice(2).join(', '),
    };
  }
  if (parts.length === 2) {
    return looksLikeLocation(parts[1])
      ? { primary: parts[0], secondary: '', location: parts[1] }
      : { primary: parts[0], secondary: parts[1], location: '' };
  }

  const atMatch = /^(.+?)\s+at\s+(.+)$/i.exec(headerText);
  if (atMatch) {
    return { primary: atMatch[1].trim(), secondary: atMatch[2].trim(), location: '' };
  }

  return { primary: headerText.trim(), secondary: '', location: '' };
}

function parseExperienceLines(lines: ExtractedTextLine[]): Experience[] {
  if (lines.length === 0) return [];

  const entries: Experience[] = [];
  let current: Experience | null = null;
  let pendingHeader: string[] = [];

  const flushPending = () => {
    if (!current && pendingHeader.length === 0) return;
    if (!current && pendingHeader.length > 0) {
      const split = splitRoleAndCompany(pendingHeader[0]);
      current = {
        id: makeId('exp', entries.length),
        jobTitle: split.primary || 'Role',
        company: split.secondary || pendingHeader[1] || '',
        location: split.location,
        startDate: '',
        endDate: '',
        current: false,
        description: '',
        bulletPoints: [],
      };
      pendingHeader = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].text;
    const { isBullet, text } = stripBulletMarker(rawLine);
    const dateInfo = !isBullet ? extractDateRangeFromText(rawLine) : null;

    if (dateInfo) {
      // Save previous complete entry
      if (current) {
        entries.push(current);
        current = null;
      }

      // Check if previous line(s) formed a header title right above this date line
      let jobTitle = '';
      let company = '';
      let location = '';

      if (dateInfo.remainder) {
        const split = splitRoleAndCompany(dateInfo.remainder);
        jobTitle = split.primary;
        company = split.secondary;
        location = split.location;
      }

      if (pendingHeader.length > 0) {
        const firstSplit = splitRoleAndCompany(pendingHeader[0]);
        if (!jobTitle) {
          jobTitle = firstSplit.primary;
          company = company || firstSplit.secondary;
          location = location || firstSplit.location;
        } else if (!company) {
          company = firstSplit.primary;
          location = location || firstSplit.secondary || firstSplit.location;
        }

        if (pendingHeader.length > 1 && !company) {
          const secondSplit = splitRoleAndCompany(pendingHeader[1]);
          company = secondSplit.primary;
          location = location || secondSplit.secondary || secondSplit.location;
        }
        pendingHeader = [];
      }

      // Look ahead one line if company/role still missing and next line isn't a bullet/date
      const next = lines[i + 1];
      if ((!jobTitle || !company) && next && !stripBulletMarker(next.text).isBullet && !extractDateRangeFromText(next.text)) {
        const nextSplit = splitRoleAndCompany(next.text);
        if (!jobTitle) {
          jobTitle = nextSplit.primary;
          company = nextSplit.secondary;
          location = nextSplit.location;
        } else if (!company) {
          company = nextSplit.primary;
          location = location || nextSplit.secondary || nextSplit.location;
        }
        i++;
      }

      current = {
        id: makeId('exp', entries.length),
        jobTitle: jobTitle || 'Experience',
        company,
        location,
        startDate: dateInfo.startDate,
        endDate: dateInfo.endDate,
        current: dateInfo.current,
        description: '',
        bulletPoints: [],
      };
      continue;
    }

    if (isBullet) {
      flushPending();
      if (current && text) {
        current.bulletPoints.push(text);
      }
      continue;
    }

    // Non-bullet, non-date line
    if (!current) {
      pendingHeader.push(text);
    } else if (current.bulletPoints.length === 0 && !current.company) {
      const split = splitRoleAndCompany(text);
      current.company = split.primary;
      current.location = current.location || split.location || split.secondary;
    } else if (lines[i].isBold && current.bulletPoints.length > 0) {
      // Likely start of next undated entry
      entries.push(current);
      current = null;
      pendingHeader.push(text);
    } else if (current.bulletPoints.length > 0) {
      // Continuation of wrapped bullet line (even if wrapped line begins with capital/number)
      const lastIdx = current.bulletPoints.length - 1;
      current.bulletPoints[lastIdx] = joinWrappedText(current.bulletPoints[lastIdx], text);
    } else if (!current.description && current.bulletPoints.length === 0) {
      current.description = text;
    } else if (current.description && current.bulletPoints.length === 0) {
      current.description = joinWrappedText(current.description, text);
    } else {
      current.bulletPoints.push(text);
    }
  }

  flushPending();
  if (current) entries.push(current);

  return entries;
}

function parseProjectLines(lines: ExtractedTextLine[]): Project[] {
  if (lines.length === 0) return [];

  const projects: Project[] = [];
  let current: Project | null = null;

  for (const line of lines) {
    const raw = line.text;
    const { isBullet, text } = stripBulletMarker(raw);
    const dateInfo = !isBullet ? extractDateRangeFromText(raw) : null;

    const techMatch = /^(?:technologies|tech\s+stack|stack|tools)\s*[:|-]\s*(.+)$/i.exec(text);
    if (techMatch && current) {
      current.technologies = techMatch[1]
        .split(/[,|•·]/)
        .map((s) => s.trim())
        .filter(Boolean);
      continue;
    }

    const urlMatch = raw.match(URL_REGEX)?.[0];
    if (urlMatch && current) {
      const safe = normalizeUrl(urlMatch);
      if (safe) {
        if (safe.toLowerCase().includes('github.com')) current.githubUrl = safe;
        else if (!current.liveUrl) current.liveUrl = safe;
      }
    }

    const looksLikeProjectHeader =
      !isBullet &&
      (Boolean(dateInfo) ||
        (line.isBold && text.length <= 75) ||
        (text.includes('|') && text.length <= 90 && !current) ||
        !current);

    if (looksLikeProjectHeader && (!current || current.description || current.bulletPointsCount > 0 || dateInfo || line.isBold)) {
      if (current) projects.push(stripInternalProjCount(current));
      const cleanTitle = (dateInfo ? dateInfo.remainder : text).split(/\s*\|\s*/)[0].trim();
      const inlineTech = text.includes('|')
        ? text
            .split(/\s*\|\s*/)
            .slice(1)
            .join(',')
            .split(/[,•·]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      current = Object.assign(
        {
          id: makeId('proj', projects.length),
          title: cleanTitle || 'Project',
          description: '',
          technologies: inlineTech,
          startDate: dateInfo?.startDate || '',
          endDate: dateInfo?.endDate || '',
        },
        { bulletPointsCount: 0 }
      );
      continue;
    }

    if (current && text) {
      current.description = current.description
        ? isBullet
          ? `${current.description}\n• ${text}`
          : joinWrappedText(current.description, text)
        : isBullet
          ? `• ${text}`
          : text;
      if (isBullet) (current as Project & { bulletPointsCount: number }).bulletPointsCount++;
    }
  }

  if (current) projects.push(stripInternalProjCount(current));
  return projects;
}

function stripInternalProjCount(proj: Project & { bulletPointsCount?: number }): Project {
  const { bulletPointsCount: _unused, ...clean } = proj;
  void _unused;
  return clean;
}

function parseEducationLines(lines: ExtractedTextLine[]): Education[] {
  if (lines.length === 0) return [];

  const entries: Education[] = [];
  let current: Education | null = null;

  for (const line of lines) {
    const raw = line.text.trim();
    if (!raw) continue;

    const gpaMatch = /\b(?:c?gpa|grade)\s*[:|-]?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?)/i.exec(raw);
    const honorsMatch = /\b((?:magna|summa)?\s*cum\s+laude|dean'?s\s+list|honors?|distinction|first\s+class)\b/i.exec(raw);
    const yearRange = extractDateRangeFromText(raw);
    const singleYear = /\b((?:19|20)\d{2})\b/.exec(raw);
    const isDegree = DEGREE_KEYWORD_REGEX.test(raw);
    const isInstitution = /\b(university|college|institute|school|academy|polytechnic)\b/i.test(raw);

    const startsNew =
      !current ||
      (isDegree && current.degree && current.institution) ||
      (isInstitution && current.institution && current.degree);

    if (startsNew) {
      if (current) entries.push(current);
      const split = splitRoleAndCompany(yearRange?.remainder || raw);
      current = {
        id: makeId('edu', entries.length),
        degree: isDegree ? split.primary : '',
        institution: !isDegree && isInstitution ? split.primary : split.secondary || '',
        location: split.location,
        graduationYear: yearRange
          ? yearRange.endDate || (yearRange.current ? 'Present' : yearRange.startDate)
          : singleYear?.[1] || '',
        gpa: gpaMatch?.[1]?.replace(/\s+/g, '') || '',
        honors: honorsMatch?.[1]?.trim() || '',
      };
      if (!current.degree && !current.institution) {
        current.degree = split.primary;
      }
      continue;
    }

    if (gpaMatch && !current.gpa) {
      current.gpa = gpaMatch[1].replace(/\s+/g, '');
    }
    if (honorsMatch && !current.honors) {
      current.honors = honorsMatch[1].trim();
    }
    if (!current.graduationYear) {
      if (yearRange) {
        current.graduationYear = yearRange.endDate || (yearRange.current ? 'Present' : yearRange.startDate);
      } else if (singleYear) {
        current.graduationYear = singleYear[1];
      }
    }

    const cleanedSeg = (yearRange?.remainder || raw)
      .replace(gpaMatch?.[0] || '\0', '')
      .replace(honorsMatch?.[0] || '\0', '')
      .replace(/\b(?:dean'?s\s+list|(?:magna|summa)?\s*cum\s+laude)\b/gi, '')
      .replace(/^[\s|,;•·-]+|[\s|,;•·-]+$/g, '')
      .trim();

    if (cleanedSeg) {
      const split = splitRoleAndCompany(cleanedSeg);
      if (isDegree && !current.degree) {
        current.degree = split.primary;
        if (!current.institution && split.secondary) current.institution = split.secondary;
        if (!current.location && split.location) current.location = split.location;
      } else if (!current.institution) {
        current.institution = split.primary;
        if (!current.location && (split.location || split.secondary)) {
          current.location = split.location || split.secondary;
        }
      } else if (!current.location && looksLikeLocation(cleanedSeg)) {
        current.location = cleanedSeg;
      }
    }
  }

  if (current && (current.degree || current.institution)) {
    entries.push(current);
  }

  return entries;
}

function parseSkillsLines(lines: ExtractedTextLine[]): Skills {
  const categorized: SkillCategory[] = [];
  const simpleSet = new Set<string>();

  for (const line of lines) {
    const raw = stripBulletMarker(line.text).text;
    if (!raw) continue;

    const catMatch = /^([A-Za-z0-9 &/+.-]{2,32})\s*:\s*(.+)$/.exec(raw);
    if (catMatch) {
      const items = catMatch[2]
        .split(/[,|•·;]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.length <= 45);
      if (items.length > 0) {
        categorized.push({
          id: makeId('skillcat', categorized.length),
          name: catMatch[1].trim(),
          skills: Array.from(new Set(items)),
        });
        items.forEach((s) => simpleSet.add(s));
        continue;
      }
    }

    raw
      .split(/[,|•·;\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 45)
      .forEach((s) => simpleSet.add(s));
  }

  if (categorized.length >= 2) {
    return {
      mode: 'categorized',
      simple: Array.from(simpleSet),
      categorized,
    };
  }

  return {
    mode: 'simple',
    simple: Array.from(simpleSet),
    categorized: [],
  };
}

function parseLinesToResume(
  lines: ExtractedTextLine[],
  links: string[],
  pageCount: number,
  fileName: string,
  sourceType: 'pdf' | 'text',
  currentTemplate?: ResumeData
): ParsedResumeOutcome {
  const fontSizes = lines.map((l) => l.fontSize).sort((a, b) => a - b);
  const medianFontSize = fontSizes[Math.floor(fontSizes.length / 2)] || 10;

  const headerLines: ExtractedTextLine[] = [];
  const sectionBuckets: Record<Exclude<SectionCategory, 'header' | 'custom'>, ExtractedTextLine[]> = {
    summary: [],
    experience: [],
    education: [],
    projects: [],
    skills: [],
  };
  const customBuckets: Array<{ title: string; lines: ExtractedTextLine[] }> = [];

  let activeCategory: SectionCategory = 'header';
  let activeCustomIdx = -1;

  for (const line of lines) {
    const heading = detectSectionHeading(line, medianFontSize);
    if (heading) {
      // Keep "Languages" sub-headings inside Skills when already inside the Skills section
      if (
        activeCategory === 'skills' &&
        heading.category === 'custom' &&
        /^languages?$/i.test(heading.title)
      ) {
        sectionBuckets.skills.push(line);
        continue;
      }
      activeCategory = heading.category;
      if (heading.category === 'custom') {
        const existingIdx = customBuckets.findIndex(
          (b) => b.title.toLowerCase() === heading.title.toLowerCase()
        );
        if (existingIdx >= 0) {
          activeCustomIdx = existingIdx;
        } else {
          customBuckets.push({ title: heading.title, lines: [] });
          activeCustomIdx = customBuckets.length - 1;
        }
      }
      continue;
    }

    if (activeCategory === 'header') {
      headerLines.push(line);
    } else if (activeCategory === 'custom' && activeCustomIdx >= 0) {
      customBuckets[activeCustomIdx].lines.push(line);
    } else if (activeCategory !== 'custom') {
      sectionBuckets[activeCategory].push(line);
    }
  }

  const personalInfo = extractPersonalInfo(headerLines, lines, links);
  const summary = sectionBuckets.summary
    .map((l) => stripBulletMarker(l.text).text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const experience = parseExperienceLines(sectionBuckets.experience);
  const projects = parseProjectLines(sectionBuckets.projects);
  const education = parseEducationLines(sectionBuckets.education);
  const skills = parseSkillsLines(sectionBuckets.skills);

  const customSections: CustomSection[] = customBuckets
    .map((bucket, idx): CustomSection | null => {
      if (bucket.lines.length === 0) return null;
      const hasBullets = bucket.lines.some((l) => stripBulletMarker(l.text).isBullet);
      const contentLines = bucket.lines.map((l) => stripBulletMarker(l.text).text).filter(Boolean);
      if (contentLines.length === 0) return null;
      return {
        id: makeId('custom', idx),
        title: bucket.title,
        content: hasBullets || contentLines.length <= 5 ? contentLines.join('\n') : contentLines.join(' '),
        type: hasBullets || contentLines.length <= 5 ? 'bullets' : 'paragraph',
        visible: true,
        order: idx,
        placement: 'right',
      };
    })
    .filter((s): s is CustomSection => s !== null);

  // Fallback: if nothing structured was found outside header, keep non-contact body text in Summary for easy editing
  const warnings: string[] = [];
  if (
    !summary &&
    experience.length === 0 &&
    education.length === 0 &&
    projects.length === 0 &&
    skills.simple.length === 0 &&
    customSections.length === 0
  ) {
    warnings.push(
      'Standard section headings were not clearly detected. Review Personal details and fill or adjust sections as needed.'
    );
  } else {
    if (!personalInfo.fullName) {
      warnings.push('Full name could not be isolated cleanly — please verify under Personal.');
    }
    if (experience.some((e) => !e.startDate)) {
      warnings.push('One or more work entries did not have standard dates detected — double-check dates under Work & Projects.');
    }
  }

  const resumeData: ResumeData = {
    personalInfo,
    summary,
    experience,
    education,
    projects,
    skills,
    customSections,
    sections: currentTemplate?.sections || DEFAULT_SECTIONS,
    colors: currentTemplate?.colors || DEFAULT_COLORS,
    template: currentTemplate?.template || 'jake-classic',
    pageFormat: currentTemplate?.pageFormat || 'letter',
    fontSize: currentTemplate?.fontSize || 'medium',
    fontFamily: currentTemplate?.fontFamily || 'Inter',
  };

  const linksFound = [personalInfo.website, personalInfo.linkedin, personalInfo.github].filter(Boolean).length;
  const skillCount =
    skills.mode === 'categorized'
      ? skills.categorized.reduce((acc, c) => acc + c.skills.length, 0)
      : skills.simple.length;

  return {
    resumeData,
    stats: {
      sourceType,
      fileName,
      pageCount,
      experienceCount: experience.length,
      educationCount: education.length,
      projectCount: projects.length,
      skillCount,
      customSectionCount: customSections.length,
      linksFound,
      hasSummary: Boolean(summary),
    },
    warnings,
  };
}

/**
 * Parses an uploaded resume (.pdf, .txt, .md, or .json) strictly client-side
 * without AI or remote API calls.
 */
export async function parseResumeFile(
  file: File,
  currentTemplate?: ResumeData
): Promise<ParsedResumeOutcome> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Resume file is too large (maximum 10 MB).');
  }

  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.json') || file.type === 'application/json') {
    const imported = await importResumeFromJSON(file);
    const skillCount =
      imported.skills.mode === 'categorized'
        ? imported.skills.categorized.reduce((acc, c) => acc + c.skills.length, 0)
        : imported.skills.simple.length;

    return {
      resumeData: imported,
      stats: {
        sourceType: 'json',
        fileName: file.name,
        pageCount: 1,
        experienceCount: imported.experience.length,
        educationCount: imported.education.length,
        projectCount: imported.projects.length,
        skillCount,
        customSectionCount: imported.customSections.length,
        linksFound: [
          imported.personalInfo.website,
          imported.personalInfo.linkedin,
          imported.personalInfo.github,
        ].filter(Boolean).length,
        hasSummary: Boolean(imported.summary?.trim()),
      },
      warnings: [],
    };
  }

  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    const extracted = await extractPdfContent(file);
    if (extracted.rawCharCount < 25 || extracted.lines.length === 0) {
      throw new Error(
        'This PDF appears to be an image or scan without selectable text. Please upload a text-based PDF, .txt file, or start blank.'
      );
    }
    return parseLinesToResume(
      extracted.lines,
      extracted.links,
      extracted.pageCount,
      file.name,
      'pdf',
      currentTemplate
    );
  }

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.md') || file.type.startsWith('text/')) {
    const rawText = await file.text();
    if (rawText.trim().length < 20) {
      throw new Error('The uploaded text file is nearly empty.');
    }
    const textLines: ExtractedTextLine[] = rawText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text) => ({
        text,
        fontSize: 10,
        isBold: false,
        x: 0,
        y: 0,
        page: 1,
      }));
    return parseLinesToResume(textLines, [], 1, file.name, 'text', currentTemplate);
  }

  throw new Error('Unsupported file type. Please upload a .pdf, .txt, .md, or .json resume.');
}
