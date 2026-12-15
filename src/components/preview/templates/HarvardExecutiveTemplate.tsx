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

export const HarvardExecutiveTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  if (personalInfo.location) contactItems.push({ label: personalInfo.location });
  if (personalInfo.phone) contactItems.push({ label: personalInfo.phone });
  if (personalInfo.email) {
    contactItems.push({
      label: personalInfo.email,
      href: `mailto:${personalInfo.email.trim()}`,
    });
  }
  const linkedinHref = normalizeUrl(personalInfo.linkedin);
  if (linkedinHref) contactItems.push({ label: 'LinkedIn', href: linkedinHref });
  const websiteHref = normalizeUrl(personalInfo.website);
  if (websiteHref) contactItems.push({ label: 'Portfolio', href: websiteHref });
  const githubHref = normalizeUrl(personalInfo.github);
  if (githubHref) contactItems.push({ label: 'GitHub', href: githubHref });

  return (
    <div
      className={`w-full min-h-full ${sz.body}`}
      style={{
        color: colors.text,
        fontFamily: resolveCssFontFamily(fontFamily || 'EB Garamond'),
      }}
    >
      {/* Harvard Executive Header */}
      <div
        className="text-center pb-3 mb-4 border-b-[1.5px]"
        style={{ borderColor: colors.primary }}
      >
        <h1
          className={`${sz.name} font-bold tracking-wide uppercase mb-0.5`}
          style={{ color: colors.primary }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>
        {personalInfo.jobTitle && (
          <div className={`${sz.subHeading} italic mb-1.5`} style={{ color: colors.secondary }}>
            {personalInfo.jobTitle}
          </div>
        )}
        {contactItems.length > 0 && (
          <div className={`flex flex-wrap justify-center items-center gap-x-2 gap-y-0.5 ${sz.meta}`}>
            {contactItems.map((item, idx) => (
              <React.Fragment key={`hc-${idx}`}>
                {idx > 0 && <span className="opacity-50">•</span>}
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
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
      <div className="space-y-4">
        {visibleSections.map((section) => (
          <div key={section.id}>
            {section.id === 'summary' && summary && (
              <div className="page-break-inside-avoid">
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                  style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
                >
                  Executive Profile
                </h3>
                <p>{summary}</p>
              </div>
            )}

            {section.id === 'experience' && experience.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                  style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
                >
                  Professional Experience
                </h3>
                <div className="space-y-3">
                  {experience.map((exp) => (
                    <div key={exp.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className={`${sz.subHeading} font-bold uppercase tracking-wide`}>
                          {exp.company}
                        </span>
                        {exp.location && (
                          <span className={sz.meta} style={{ color: colors.secondary }}>
                            {exp.location}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline gap-2 mb-1">
                        <span className="italic font-semibold" style={{ color: colors.secondary }}>
                          {exp.jobTitle}
                        </span>
                        <span className={`${sz.meta} whitespace-nowrap`} style={{ color: colors.secondary }}>
                          {formatResumeDate(exp.startDate)} –{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </span>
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

            {section.id === 'education' && education.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                  style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
                >
                  Education
                </h3>
                <div className="space-y-2">
                  {education.map((edu) => (
                    <div key={edu.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className={`${sz.subHeading} font-bold uppercase tracking-wide`}>
                          {edu.institution}
                        </span>
                        {edu.location && (
                          <span className={sz.meta} style={{ color: colors.secondary }}>
                            {edu.location}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline gap-2">
                        <span className="italic">
                          {edu.degree}
                          {edu.gpa ? `, GPA: ${edu.gpa}` : ''}
                          {edu.honors ? ` — ${edu.honors}` : ''}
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

            {section.id === 'projects' && projects.length > 0 && (
              <div>
                <h3
                  className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                  style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
                >
                  Selected Initiatives & Projects
                </h3>
                <div className="space-y-2.5">
                  {projects.map((project) => (
                    <div key={project.id} className="page-break-inside-avoid">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className={`${sz.subHeading} font-bold`}>{project.title}</span>
                        {(project.startDate || project.endDate) && (
                          <span className={sz.meta} style={{ color: colors.secondary }}>
                            {formatResumeDate(project.startDate)}
                            {project.endDate ? ` – ${formatResumeDate(project.endDate)}` : ''}
                          </span>
                        )}
                      </div>
                      <p className="mb-0.5">{project.description}</p>
                      {project.technologies.length > 0 && (
                        <div className={`${sz.meta} italic`} style={{ color: colors.secondary }}>
                          Technologies: {project.technologies.join(', ')}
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
                    className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                    style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
                  >
                    Core Competencies & Technical Skills
                  </h3>
                  {skills.mode === 'simple' ? (
                    <p className="text-center">{skills.simple.join(' • ')}</p>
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
                        className={`${sz.heading} font-bold uppercase tracking-[0.08em] text-center border-b pb-0.5 mb-2`}
                        style={{ color: colors.primary, borderColor: `${colors.primary}60` }}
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
