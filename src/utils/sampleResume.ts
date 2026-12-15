import { DEFAULT_COLORS, DEFAULT_SECTIONS, ResumeData } from '../types/resume';

export const SAMPLE_RESUME_DATA: ResumeData = {
  personalInfo: {
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Full-Stack Software Engineer',
    email: 'alex.morgan@example.com',
    phone: '+1 (415) 555-0194',
    location: 'San Francisco, CA',
    website: 'https://alexmorgan.dev',
    linkedin: 'https://linkedin.com/in/alexmorgan',
    github: 'https://github.com/alexmorgan',
    profileImage: '',
    birthDate: '',
  },
  summary:
    'Full-stack software engineer with 6+ years of experience building scalable web platforms, distributed APIs, and accessible developer tools. Proven track record leading cross-functional teams, reducing cloud latency by 42%, and shipping reliable TypeScript and Python systems used by millions.',
  experience: [
    {
      id: 'sample-exp-1',
      jobTitle: 'Senior Software Engineer',
      company: 'CloudScale Technologies',
      location: 'San Francisco, CA',
      startDate: '2023-03',
      endDate: '',
      current: true,
      description:
        'Lead engineer for the core workflow orchestration platform and customer-facing analytics console.',
      bulletPoints: [
        'Architected an event-driven microservice pipeline in TypeScript and Go handling 120k+ requests/min with 99.98% uptime.',
        'Reduced dashboard p95 page load times by 45% through query optimization, Redis caching, and bundle splitting.',
        'Mentored 5 mid-level engineers through code reviews, RFC design docs, and bi-weekly architecture workshops.',
      ],
    },
    {
      id: 'sample-exp-2',
      jobTitle: 'Software Engineer',
      company: 'FinPulse Labs',
      location: 'Seattle, WA',
      startDate: '2020-06',
      endDate: '2023-02',
      current: false,
      description:
        'Built real-time financial reporting interfaces and automated compliance workflows.',
      bulletPoints: [
        'Developed reusable React + TypeScript component library adopted across 4 product teams, cutting UI delivery time by 30%.',
        'Integrated automated PDF statement generation and webhook reconciliation with PostgreSQL and AWS SQS.',
        'Increased automated integration test coverage from 48% to 89% using Playwright and Vitest.',
      ],
    },
  ],
  education: [
    {
      id: 'sample-edu-1',
      degree: 'B.S. in Computer Science',
      institution: 'University of Washington',
      location: 'Seattle, WA',
      graduationYear: '2020',
      gpa: '3.85/4.0',
      honors: 'Magna Cum Laude, Dean’s List',
    },
  ],
  projects: [
    {
      id: 'sample-proj-1',
      title: 'OpenMetrics Studio',
      description:
        'Open-source telemetry dashboard for visualizing Prometheus metrics and distributed traces with zero-config alerting.',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
      liveUrl: 'https://openmetrics.example.com',
      githubUrl: 'https://github.com/alexmorgan/openmetrics',
      startDate: '2024-01',
      endDate: '2024-08',
    },
    {
      id: 'sample-proj-2',
      title: 'DocuFlow CLI',
      description:
        'Command-line tool that validates OpenAPI schemas and generates interactive Markdown documentation.',
      technologies: ['Python', 'FastAPI', 'Docker'],
      liveUrl: '',
      githubUrl: 'https://github.com/alexmorgan/docuflow',
      startDate: '2022-09',
      endDate: '2023-01',
    },
  ],
  skills: {
    mode: 'categorized',
    simple: ['TypeScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
    categorized: [
      {
        id: 'cat-1',
        name: 'Languages',
        skills: ['TypeScript', 'JavaScript', 'Python', 'Go', 'SQL'],
      },
      {
        id: 'cat-2',
        name: 'Frontend',
        skills: ['React', 'Next.js', 'Tailwind CSS', 'HTML/CSS'],
      },
      {
        id: 'cat-3',
        name: 'Backend & Cloud',
        skills: ['Node.js', 'PostgreSQL', 'Redis', 'AWS', 'Docker'],
      },
    ],
  },
  customSections: [
    {
      id: 'sample-custom-1',
      title: 'Certifications',
      content:
        'AWS Certified Solutions Architect – Associate (2024)\nCertified Kubernetes Application Developer (CKAD)',
      type: 'bullets',
      visible: true,
      order: 0,
      placement: 'right',
    },
  ],
  sections: DEFAULT_SECTIONS,
  colors: DEFAULT_COLORS,
  template: 'jake-classic',
  pageFormat: 'letter',
  fontSize: 'medium',
  fontFamily: 'Inter',
};
