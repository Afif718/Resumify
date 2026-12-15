export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
  profileImage?: string;
  birthDate?: string;
}

export interface Experience {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  bulletPoints: string[];
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  graduationYear: string;
  gpa?: string;
  honors?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  startDate?: string;
  endDate?: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: string[];
}

export interface Skills {
  mode: 'simple' | 'categorized';
  simple: string[];
  categorized: SkillCategory[];
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
  type: 'paragraph' | 'bullets';
  visible: boolean;
  order: number;
  placement?: 'left' | 'right';
}

export interface ResumeColors {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  background: string;
}

export interface ResumeSection {
  id: string;
  title: string;
  visible: boolean;
  order: number;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: Skills;
  customSections: CustomSection[];
  sections: ResumeSection[];
  colors: ResumeColors;
  template: TemplateType;
  pageFormat: 'letter' | 'a4';
  fontSize: 'small' | 'medium' | 'large';
  fontFamily: string;
}

export type TemplateType =
  | 'jake-classic'
  | 'harvard-executive'
  | 'modern-minimal'
  | 'business-professional'
  | 'tech-sidebar'
  | 'elegant-timeline'
  | 'creative-modern';

export interface TemplateConfig {
  id: TemplateType;
  name: string;
  description: string;
  category: 'tech' | 'business' | 'creative';
  layout: 'single-column' | 'two-column' | 'sidebar';
  fontFamily: string;
  colorScheme: string[];
  defaultColors: ResumeColors;
  features: string[];
}

export const DEFAULT_COLORS: ResumeColors = {
  primary: '#1e3a8a',
  secondary: '#475569',
  accent: '#2563eb',
  text: '#111827',
  background: '#ffffff',
};

export const DEFAULT_SECTIONS: ResumeSection[] = [
  { id: 'summary', title: 'Professional Summary', visible: true, order: 1 },
  { id: 'experience', title: 'Experience', visible: true, order: 2 },
  { id: 'projects', title: 'Projects', visible: true, order: 3 },
  { id: 'education', title: 'Education', visible: true, order: 4 },
  { id: 'skills', title: 'Skills', visible: true, order: 5 },
  { id: 'custom', title: 'Custom Sections', visible: true, order: 6 },
];

export const TEMPLATE_CONFIGS: TemplateConfig[] = [
  {
    id: 'tech-sidebar',
    name: 'Executive Navy Sidebar',
    description:
      'Full-bleed deep navy sidebar with circular portrait, icon badges, and vertical career timeline',
    category: 'business',
    layout: 'sidebar',
    fontFamily: 'Inter',
    colorScheme: ['#13314d', '#1e4976', '#111827'],
    defaultColors: {
      primary: '#13314d',
      secondary: '#475569',
      accent: '#1e4976',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['Full-bleed dark sidebar', 'Circular icon badges', 'Career timeline rail'],
  },
  {
    id: 'creative-modern',
    name: 'Forest Banner Sidebar',
    description:
      'Full-bleed forest sidebar with framed portrait, centered header, and tinted section banners',
    category: 'creative',
    layout: 'sidebar',
    fontFamily: 'Lato',
    colorScheme: ['#1b4325', '#8ca68e', '#1f2937'],
    defaultColors: {
      primary: '#1b4325',
      secondary: '#4b5563',
      accent: '#2e6b40',
      text: '#1f2937',
      background: '#ffffff',
    },
    features: ['Full-bleed forest sidebar', 'Tinted section banners', 'Clean structured flow'],
  },
  {
    id: 'jake-classic',
    name: "Jake's Tech Classic",
    description:
      'The Overleaf gold-standard single-column ATS layout trusted by FAANG and tech recruiters',
    category: 'tech',
    layout: 'single-column',
    fontFamily: 'EB Garamond',
    colorScheme: ['#111827', '#4b5563', '#1e3a8a'],
    defaultColors: {
      primary: '#1e3a8a',
      secondary: '#475569',
      accent: '#2563eb',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['99% ATS parse rate', 'High information density', 'Crisp horizontal rules'],
  },
  {
    id: 'harvard-executive',
    name: 'Harvard Classic',
    description:
      'Authoritative Ivy League editorial layout ideal for consulting, finance, and leadership',
    category: 'business',
    layout: 'single-column',
    fontFamily: 'EB Garamond',
    colorScheme: ['#111827', '#475569', '#1e3a8a'],
    defaultColors: {
      primary: '#111827',
      secondary: '#4b5563',
      accent: '#1e3a8a',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['Executive serif hierarchy', 'Single-column ATS flow', 'Boardroom-ready polish'],
  },
  {
    id: 'modern-minimal',
    name: 'Executive Minimal',
    description:
      'Ultra-clean single-column sans-serif layout with refined accent bar and effortless readability',
    category: 'business',
    layout: 'single-column',
    fontFamily: 'Inter',
    colorScheme: ['#0f172a', '#475569', '#2563eb'],
    defaultColors: {
      primary: '#0f172a',
      secondary: '#475569',
      accent: '#2563eb',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['Single-column ATS flow', 'Modern typography', 'Balanced whitespace'],
  },
  {
    id: 'business-professional',
    name: 'Corporate Standard',
    description:
      'Classic centered corporate format with structured sections and formal typography',
    category: 'business',
    layout: 'single-column',
    fontFamily: 'Source Sans 3',
    colorScheme: ['#1e3a8a', '#475569', '#2563eb'],
    defaultColors: {
      primary: '#1e3a8a',
      secondary: '#475569',
      accent: '#2563eb',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['Clean centered header', 'Formal structure', 'Universal ATS safe'],
  },
  {
    id: 'elegant-timeline',
    name: 'Modern Editorial',
    description:
      'Refined single-column career progression layout with subtle left-rail timeline accents',
    category: 'business',
    layout: 'single-column',
    fontFamily: 'Lato',
    colorScheme: ['#0f172a', '#475569', '#0f766e'],
    defaultColors: {
      primary: '#0f172a',
      secondary: '#475569',
      accent: '#0f766e',
      text: '#111827',
      background: '#ffffff',
    },
    features: ['Subtle career rail', 'Generous readability', 'Single-column ATS safe'],
  },
];
