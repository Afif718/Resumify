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

export const JakeClassicTemplate: React.FC<TemplateProps> = ({ data }) => {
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

  const contactLinks: Array<{ label: string; href?: string }> = [];
  if (personalInfo.phone) contactLinks.push({ label: personalInfo.phone });
  if (personalInfo.email) {
    contactLinks.push({
      label: personalInfo.email,
      href: `mailto:${personalInfo.email.trim()}`,
    });
  }
  if (personalInfo.location) contactLinks.push({ label: personalInfo.location });
  const linkedinHref = normalizeUrl(personalInfo.linkedin);
  if (linkedinHref) contactLinks.push({ label: 'LinkedIn', href: linkedinHref });
  const githubHref = normalizeUrl(personalInfo.github);
  if (githubHref) contactLinks.push({ label: 'GitHub', href: githubHref });
  const websiteHref = normalizeUrl(personalInfo.website);
  if (websiteHref) contactLinks.push({ label: 'Portfolio', href: websiteHref });

  return (
    <div
      className={`w-full min-h-full ${sz.body}`}
      style={{
        color: colors.text,
        fontFamily: resolveCssFontFamily(fontFamily || 'EB Garamond'),
      }}
    >
      {/* Centered Minimal ATS Header */}
      <div className="text-center mb-4">
        <h1
          className={`${sz.name} font-bold tracking-tight mb-0.5`}
          style={{ color: colors.primary }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>
        {personalInfo.jobTitle && (
          <div className={`${sz.subHeading} font-medium mb-1`} style={{ color: colors.secondary }}>
            {personalInfo.jobTitle}
          </div>
        )}
        {contactLinks.length > 0 && (
          <div className={`flex flex-wrap justify-center items-center gap-x-1.5 gap-y-0.5 ${sz.meta}`}>
            {contactLinks.map((item, idx) => (
              <React.Fragment key={`c-${idx}`}>
                {idx > 0 && <span className="opacity-50">|</span>}
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-from-font underline-offset-2 hover:opacity-80"
                    style={{ color: colors.text }}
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

      {/* Sections */}
      <div className="space-y-3.5">
        {visibleSections.map((section) => (
          <div key={section.id}>
            {section.id === 'summary' && summary && (
              <div className="page-break-inside-avoid">
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Summary
                </h3>
                <p>{summary}</p>
              </div>
            )}

            {section.id === 'education' && education.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Education
                </h3>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className={`${sz.subHeading} font-bold`}>{edu.institution}</span>
                        <span className={sz.meta} style={{ color: colors.secondary }}>
                          {edu.location}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline gap-2">
                        <span className="italic">
                          {edu.degree}
                          {edu.gpa ? ` • GPA: ${edu.gpa}` : ''}
                          {edu.honors ? ` • ${edu.honors}` : ''}
                        </span>
                        <span className={`${sz.meta} whitespace-nowrap`} style={{ color: colors.secondary }}>
                          {edu.graduationYear}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.id === 'experience' && experience.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Experience
                </h3>
                <div className="space-y-2.5">
                  {experience.map((exp) => (
                    <div key={exp.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className={`${sz.subHeading} font-bold`}>{exp.jobTitle}</span>
                        <span className={`${sz.meta} whitespace-nowrap font-medium`}>
                          {formatResumeDate(exp.startDate)} –{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline gap-2 mb-1">
                        <span className="italic" style={{ color: colors.secondary }}>
                          {exp.company}
                        </span>
                        {exp.location && (
                          <span className={`${sz.meta} italic`} style={{ color: colors.secondary }}>
                            {exp.location}
                          </span>
                        )}
                      </div>
                      {exp.description && <p className="mb-1">{exp.description}</p>}
                      {exp.bulletPoints.filter((p) => p.trim()).length > 0 && (
                        <ul className="space-y-0.5 pl-4">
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
                  className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Projects
                </h3>
                <div className="space-y-2">
                  {projects.map((project) => {
                    const liveHref = normalizeUrl(project.liveUrl);
                    const gitHref = normalizeUrl(project.githubUrl);
                    return (
                      <div key={project.id} className="page-break-inside-avoid">
                        <div className="flex justify-between items-baseline gap-2 mb-0.5">
                          <div>
                            <span className={`${sz.subHeading} font-bold`}>{project.title}</span>
                            {project.technologies.length > 0 && (
                              <span className={`${sz.meta} italic`} style={{ color: colors.secondary }}>
                                {' '}
                                | {project.technologies.join(', ')}
                              </span>
                            )}
                          </div>
                          {(project.startDate || project.endDate) && (
                            <span className={`${sz.meta} whitespace-nowrap`}>
                              {formatResumeDate(project.startDate)}
                              {project.endDate ? ` – ${formatResumeDate(project.endDate)}` : ''}
                            </span>
                          )}
                        </div>
                        <p className="mb-0.5">{project.description}</p>
                        {(liveHref || gitHref) && (
                          <div className={`${sz.meta} space-x-3`}>
                            {liveHref && (
                              <a
                                href={liveHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2"
                                style={{ color: colors.accent }}
                              >
                                Live Demo
                              </a>
                            )}
                            {gitHref && (
                              <a
                                href={gitHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2"
                                style={{ color: colors.accent }}
                              >
                                Source Code
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {section.id === 'skills' &&
              skills &&
              ((skills.mode === 'simple' && skills.simple.length > 0) ||
                (skills.mode === 'categorized' && skills.categorized.length > 0)) && (
                <div className="page-break-inside-avoid">
                  <h3
                    className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                    style={{ color: colors.primary, borderColor: colors.primary }}
                  >
                    Technical Skills
                  </h3>
                  {skills.mode === 'simple' ? (
                    <div>
                      <span className="font-bold">Skills: </span>
                      {skills.simple.join(', ')}
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {skills.categorized.map((cat) => (
                        <div key={cat.id}>
                          <span className="font-bold">{cat.name}: </span>
                          <span>{cat.skills.join(', ')}</span>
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
                        className={`${sz.heading} font-bold uppercase tracking-[0.06em] border-b pb-0.5 mb-1.5`}
                        style={{ color: colors.primary, borderColor: colors.primary }}
                      >
                        {cs.title}
                      </h3>
                      {cs.type === 'bullets' ? (
                        <ul className="space-y-0.5 pl-4">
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
