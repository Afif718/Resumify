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

export const BusinessProfessionalTemplate: React.FC<TemplateProps> = ({ data }) => {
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
        fontFamily: resolveCssFontFamily(fontFamily || 'Source Sans 3'),
      }}
    >
      {/* Centered Corporate Header */}
      <div
        className="text-center mb-5 pb-3.5 border-b-2"
        style={{ borderColor: colors.primary }}
      >
        <h1 className={`${sz.name} font-bold mb-1`} style={{ color: colors.primary }}>
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <h2 className={`${sz.title} font-medium mb-2`} style={{ color: colors.secondary }}>
          {personalInfo.jobTitle || 'Your Job Title'}
        </h2>

        {contactItems.length > 0 && (
          <div className={`flex justify-center flex-wrap gap-x-2.5 gap-y-1 ${sz.meta}`}>
            {contactItems.map((item, idx) => (
              <React.Fragment key={`bp-c-${idx}`}>
                {idx > 0 && <span className="opacity-40">|</span>}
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

      {/* Main Content */}
      <div className="space-y-4">
        {visibleSections.map((section) => (
          <div key={section.id}>
            {section.id === 'summary' && summary && (
              <div className="page-break-inside-avoid">
                <h3
                  className={`${sz.heading} font-bold mb-1.5 pb-1 border-b uppercase tracking-[0.06em]`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Professional Summary
                </h3>
                <p>{summary}</p>
              </div>
            )}

            {section.id === 'experience' && experience.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold mb-2.5 pb-1 border-b uppercase tracking-[0.06em]`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Professional Experience
                </h3>
                <div className="space-y-3.5">
                  {experience.map((exp) => (
                    <div key={exp.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2 mb-0.5">
                        <div>
                          <h4 className={`${sz.subHeading} font-bold`}>{exp.jobTitle}</h4>
                          <div className={`${sz.meta} font-semibold`} style={{ color: colors.secondary }}>
                            {exp.company} {exp.location && `• ${exp.location}`}
                          </div>
                        </div>
                        <span
                          className={`${sz.meta} font-medium whitespace-nowrap`}
                          style={{ color: colors.secondary }}
                        >
                          {formatResumeDate(exp.startDate)} –{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </span>
                      </div>
                      {exp.description && <p className="mb-1.5">{exp.description}</p>}
                      {exp.bulletPoints.filter((point) => point.trim()).length > 0 && (
                        <ul className="space-y-1 ml-4">
                          {exp.bulletPoints
                            .filter((point) => point.trim())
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

            {section.id === 'education' && education.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold mb-2.5 pb-1 border-b uppercase tracking-[0.06em]`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Education
                </h3>
                <div className="space-y-2.5">
                  {education.map((edu) => (
                    <div key={edu.id} className="page-break-inside-avoid flex justify-between items-start gap-2">
                      <div>
                        <h4 className={`${sz.subHeading} font-bold`}>{edu.degree}</h4>
                        <div className={`${sz.meta} font-semibold`} style={{ color: colors.secondary }}>
                          {edu.institution} {edu.location && `• ${edu.location}`}
                        </div>
                        {edu.honors && <div className={`${sz.meta} italic mt-0.5`}>{edu.honors}</div>}
                      </div>
                      <div className="text-right whitespace-nowrap">
                        <div className={`${sz.meta} font-medium`} style={{ color: colors.secondary }}>
                          {edu.graduationYear}
                        </div>
                        {edu.gpa && <div className={sz.meta}>GPA: {edu.gpa}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.id === 'projects' && projects.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold mb-2.5 pb-1 border-b uppercase tracking-[0.06em]`}
                  style={{ color: colors.primary, borderColor: colors.primary }}
                >
                  Key Projects
                </h3>
                <div className="space-y-3">
                  {projects.map((project) => (
                    <div key={project.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2 mb-0.5">
                        <h4 className={`${sz.subHeading} font-bold`}>{project.title}</h4>
                        {(project.startDate || project.endDate) && (
                          <span
                            className={`${sz.meta} font-medium whitespace-nowrap`}
                            style={{ color: colors.secondary }}
                          >
                            {formatResumeDate(project.startDate)}
                            {project.endDate && ` – ${formatResumeDate(project.endDate)}`}
                          </span>
                        )}
                      </div>
                      <p className="mb-1">{project.description}</p>
                      {project.technologies.length > 0 && (
                        <div className={`${sz.meta} mb-0.5`}>
                          <strong>Technologies:</strong> {project.technologies.join(', ')}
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
                              style={{ color: colors.primary }}
                            >
                              <strong>Live:</strong> {project.liveUrl}
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={normalizeUrl(project.githubUrl) || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                              style={{ color: colors.primary }}
                            >
                              <strong>Repository:</strong> {project.githubUrl}
                            </a>
                          )}
                        </div>
                      )}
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
                    className={`${sz.heading} font-bold mb-2 pb-1 border-b uppercase tracking-[0.06em]`}
                    style={{ color: colors.primary, borderColor: colors.primary }}
                  >
                    Core Competencies
                  </h3>
                  {skills.mode === 'simple' ? (
                    <div>{skills.simple.join(' • ')}</div>
                  ) : (
                    <div className="space-y-1">
                      {skills.categorized.map((category) => (
                        <div key={category.id}>
                          <strong>{category.name}:</strong> {category.skills.join(', ')}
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
                  .map((customSection) => (
                    <div key={customSection.id} className="page-break-inside-avoid">
                      <h3
                        className={`${sz.heading} font-bold mb-1.5 pb-1 border-b uppercase tracking-[0.06em]`}
                        style={{ color: colors.primary, borderColor: colors.primary }}
                      >
                        {customSection.title}
                      </h3>
                      {customSection.type === 'bullets' ? (
                        <ul className="space-y-1 ml-4">
                          {parseBulletPoints(customSection.content).map((point, idx) => (
                            <li key={idx} className="list-disc">
                              {point}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="whitespace-pre-wrap">{customSection.content}</p>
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
