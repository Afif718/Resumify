import React from 'react';
import { ResumeData } from '../../../types/resume';
import {
  formatResumeDate,
  getTemplateSizeClasses,
  normalizeUrl,
  parseBulletPoints,
  resolveCssFontFamily,
} from '../../../utils/resumeHelpers';

interface TemplateProps {
  data: ResumeData;
}

export const ModernMinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
  const {
    personalInfo,
    summary,
    experience,
    education,
    projects,
    skills,
    customSections,
    sections,
    colors,
    fontSize,
    fontFamily,
  } = data;

  const visibleSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const sz = getTemplateSizeClasses(fontSize);

  const contactItems: Array<{ label: string; href?: string }> = [];
  if (personalInfo.email) {
    contactItems.push({ label: personalInfo.email, href: `mailto:${personalInfo.email.trim()}` });
  }
  if (personalInfo.phone) contactItems.push({ label: personalInfo.phone });
  if (personalInfo.location) contactItems.push({ label: personalInfo.location });
  const websiteHref = normalizeUrl(personalInfo.website);
  if (websiteHref) contactItems.push({ label: 'Portfolio', href: websiteHref });
  const linkedinHref = normalizeUrl(personalInfo.linkedin);
  if (linkedinHref) contactItems.push({ label: 'LinkedIn', href: linkedinHref });
  const githubHref = normalizeUrl(personalInfo.github);
  if (githubHref) contactItems.push({ label: 'GitHub', href: githubHref });

  return (
    <div
      className={`w-full min-h-full ${sz.body}`}
      style={{
        color: colors.text,
        fontFamily: resolveCssFontFamily(fontFamily || 'Inter'),
      }}
    >
      {/* Left-accented Executive Minimal Header */}
      <div
        className="pl-3.5 border-l-[3px] mb-5"
        style={{ borderColor: colors.accent }}
      >
        <h1 className={`${sz.name} font-bold tracking-tight mb-0.5`} style={{ color: colors.primary }}>
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <h2 className={`${sz.title} font-medium mb-2`} style={{ color: colors.secondary }}>
          {personalInfo.jobTitle || 'Your Job Title'}
        </h2>
        {contactItems.length > 0 && (
          <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 ${sz.meta}`} style={{ color: colors.secondary }}>
            {contactItems.map((item, idx) => (
              <React.Fragment key={`mm-c-${idx}`}>
                {idx > 0 && <span className="opacity-40">•</span>}
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                    style={{ color: colors.primary }}
                  >
                    {item.label}
                  </a>
                ) : (
                  <span>{item.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Single-Column Clean Flow */}
      <div className="space-y-4">
        {visibleSections.map((section) => (
          <div key={section.id}>
            {section.id === 'summary' && summary && (
              <div className="page-break-inside-avoid">
                <h3
                  className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2 border-b`}
                  style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                >
                  Profile
                </h3>
                <p>{summary}</p>
              </div>
            )}

            {section.id === 'experience' && experience.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2.5 border-b`}
                  style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                >
                  Experience
                </h3>
                <div className="space-y-3.5">
                  {experience.map((exp) => (
                    <div key={exp.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <h4 className={`${sz.subHeading} font-semibold`}>{exp.jobTitle}</h4>
                        <span className={`${sz.meta} whitespace-nowrap font-medium`} style={{ color: colors.secondary }}>
                          {formatResumeDate(exp.startDate)} –{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </span>
                      </div>
                      <div className={`${sz.meta} mb-1.5`} style={{ color: colors.secondary }}>
                        <span className="font-medium" style={{ color: colors.text }}>
                          {exp.company}
                        </span>
                        {exp.location && ` • ${exp.location}`}
                      </div>
                      {exp.description && <p className="mb-1.5">{exp.description}</p>}
                      {exp.bulletPoints.filter((p) => p.trim()).length > 0 && (
                        <ul className="space-y-1 pl-4">
                          {exp.bulletPoints
                            .filter((p) => p.trim())
                            .map((point, idx) => (
                              <li key={idx} className="list-disc">
                                {point}
                              </li>
                            ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.id === 'projects' && projects.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2.5 border-b`}
                  style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                >
                  Projects
                </h3>
                <div className="space-y-3">
                  {projects.map((project) => (
                    <div key={project.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2 mb-0.5">
                        <h4 className={`${sz.subHeading} font-semibold`}>{project.title}</h4>
                        {(project.startDate || project.endDate) && (
                          <span className={`${sz.meta} whitespace-nowrap`} style={{ color: colors.secondary }}>
                            {formatResumeDate(project.startDate)}
                            {project.endDate ? ` – ${formatResumeDate(project.endDate)}` : ''}
                          </span>
                        )}
                      </div>
                      <p className="mb-1">{project.description}</p>
                      {project.technologies.length > 0 && (
                        <div className={`${sz.meta} mb-0.5`} style={{ color: colors.secondary }}>
                          <span className="font-medium">Stack:</span> {project.technologies.join(' • ')}
                        </div>
                      )}
                      {(project.liveUrl || project.githubUrl) && (
                        <div className={`${sz.meta} space-x-3`}>
                          {project.liveUrl && (
                            <a
                              href={normalizeUrl(project.liveUrl) || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                              style={{ color: colors.accent }}
                            >
                              Live: {project.liveUrl}
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={normalizeUrl(project.githubUrl) || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                              style={{ color: colors.accent }}
                            >
                              Code: {project.githubUrl}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.id === 'education' && education.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2 border-b`}
                  style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                >
                  Education
                </h3>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id} className="page-break-inside-avoid flex justify-between items-baseline gap-2">
                      <div>
                        <h4 className={`${sz.subHeading} font-semibold`}>{edu.degree}</h4>
                        <div className={sz.meta} style={{ color: colors.secondary }}>
                          {edu.institution}
                          {edu.location && ` • ${edu.location}`}
                          {edu.honors && ` • ${edu.honors}`}
                        </div>
                      </div>
                      <div className={`${sz.meta} text-right whitespace-nowrap`} style={{ color: colors.secondary }}>
                        <div>{edu.graduationYear}</div>
                        {edu.gpa && <div>GPA: {edu.gpa}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.id === 'skills' &&
              skills &&
              ((skills.mode === 'simple' && skills.simple.length > 0) ||
                (skills.mode === 'categorized' && skills.categorized.length > 0)) && (
                <div className="page-break-inside-avoid">
                  <h3
                    className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2 border-b`}
                    style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                  >
                    Skills
                  </h3>
                  {skills.mode === 'simple' ? (
                    <p>{skills.simple.join(' • ')}</p>
                  ) : (
                    <div className="space-y-1">
                      {skills.categorized.map((cat) => (
                        <div key={cat.id}>
                          <span className="font-semibold">{cat.name}: </span>
                          <span style={{ color: colors.secondary }}>{cat.skills.join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            {section.id === 'custom' && customSections.filter((cs) => cs.visible).length > 0 && (
              <div className="space-y-3">
                {customSections
                  .filter((cs) => cs.visible)
                  .map((cs) => (
                    <div key={cs.id} className="page-break-inside-avoid">
                      <h3
                        className={`${sz.heading} font-semibold uppercase tracking-[0.08em] pb-1 mb-2 border-b`}
                        style={{ color: colors.primary, borderColor: '#e5e7eb' }}
                      >
                        {cs.title}
                      </h3>
                      {cs.type === 'bullets' ? (
                        <ul className="space-y-1 pl-4">
                          {parseBulletPoints(cs.content).map((pt, idx) => (
                            <li key={idx} className="list-disc">
                              {pt}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="whitespace-pre-wrap">{cs.content}</p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
