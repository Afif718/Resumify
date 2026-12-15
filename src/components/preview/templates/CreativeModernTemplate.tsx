import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Github, Globe, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import {
  formatResumeDate,
  getInitials,
  getTemplateSizeClasses,
  mixHexWithWhite,
  normalizeUrl,
  parseBulletPoints,
  resolveCssFontFamily,
} from '../../../utils/resumeHelpers';

interface TemplateProps {
  data: ResumeData;
}

export const CreativeModernTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  const softTint = mixHexWithWhite(colors.primary, 0.45, '#1b4325');
  const mainSectionIds = ['experience', 'education', 'projects'];

  const websiteHref = normalizeUrl(personalInfo.website);
  const linkedinHref = normalizeUrl(personalInfo.linkedin);
  const githubHref = normalizeUrl(personalInfo.github);
  const hasSkills =
    skills &&
    ((skills.mode === 'simple' && skills.simple.length > 0) ||
      (skills.mode === 'categorized' && skills.categorized.length > 0));

  const MainSectionBar: React.FC<{ title: string }> = ({ title }) => (
    <div
      className="px-3 py-1.5 mb-3"
      style={{ backgroundColor: softTint }}
    >
      <h3 className={`${sz.heading} font-semibold uppercase tracking-[0.12em] text-white`}>
        {title}
      </h3>
    </div>
  );

  return (
    <div
      className={`w-full min-h-full flex ${sz.body}`}
      style={{
        color: colors.text,
        fontFamily: resolveCssFontFamily(fontFamily || 'Lato'),
      }}
    >
      {/* Left Full-Bleed Forest Sidebar */}
      <aside
        className="w-[34%] text-white flex flex-col flex-shrink-0"
        style={{ backgroundColor: colors.primary }}
      >
        {/* Soft Tinted Photo Band */}
        <div
          className="px-6 pt-7 pb-5 flex justify-center"
          style={{ backgroundColor: softTint }}
        >
          {personalInfo.profileImage ? (
            <img
              src={personalInfo.profileImage}
              alt={personalInfo.fullName || 'Profile'}
              className="w-36 h-40 object-cover rounded-sm shadow-sm bg-white/20"
            />
          ) : (
            <div className="w-36 h-36 rounded-sm bg-white/20 border border-white/40 flex flex-col items-center justify-center text-white">
              <span className="text-3xl font-bold tracking-wider">
                {getInitials(personalInfo.fullName)}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] opacity-85 mt-1">
                Resume
              </span>
            </div>
          )}
        </div>

        {/* Sidebar Body */}
        <div className="px-6 py-6 space-y-6 flex-1">
          {/* Contact Information */}
          <div>
            <h3 className={`${sz.heading} font-semibold uppercase tracking-[0.14em] text-white mb-3`}>
              Contact Information
            </h3>
            <div className={`space-y-2.5 ${sz.meta} text-white/90`}>
              {personalInfo.phone && (
                <div className="flex items-start gap-2.5">
                  <Phone className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/85" />
                  <span>{personalInfo.phone}</span>
                </div>
              )}
              {personalInfo.email && (
                <div className="flex items-start gap-2.5">
                  <Mail className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/85" />
                  <a
                    href={`mailto:${personalInfo.email.trim()}`}
                    className="break-all hover:underline text-white/90"
                  >
                    {personalInfo.email}
                  </a>
                </div>
              )}
              {(linkedinHref || websiteHref || githubHref) && (
                <div className="flex items-start gap-2.5">
                  <Globe className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/85" />
                  <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                    {linkedinHref && (
                      <a
                        href={linkedinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline text-white/90 inline-flex items-center gap-1"
                      >
                        <Linkedin className="w-3 h-3 hidden" />
                        LinkedIn
                      </a>
                    )}
                    {linkedinHref && websiteHref && <span className="opacity-60">|</span>}
                    {websiteHref && (
                      <a
                        href={websiteHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline text-white/90"
                      >
                        Portfolio
                      </a>
                    )}
                    {(linkedinHref || websiteHref) && githubHref && (
                      <span className="opacity-60">|</span>
                    )}
                    {githubHref && (
                      <a
                        href={githubHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline text-white/90 inline-flex items-center gap-1"
                      >
                        <Github className="w-3 h-3 hidden" />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              )}
              {personalInfo.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/85" />
                  <span>{personalInfo.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* Key Skills */}
          {sections.find((s) => s.id === 'skills')?.visible !== false && hasSkills && (
            <div className="page-break-inside-avoid">
              <h3 className={`${sz.heading} font-semibold uppercase tracking-[0.14em] text-white mb-3`}>
                Key Skills
              </h3>
              {skills.mode === 'simple' ? (
                <ul className="space-y-1.5 text-white/90">
                  {skills.simple.map((skill, idx) => (
                    <li key={`${skill}-${idx}`} className={sz.meta}>
                      • {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="space-y-3">
                  {skills.categorized.map((cat) => (
                    <div key={cat.id}>
                      <div className={`${sz.meta} font-semibold text-white mb-0.5`}>
                        {cat.name}
                      </div>
                      <ul className="space-y-0.5 text-white/85">
                        {cat.skills.map((skill, idx) => (
                          <li key={`${skill}-${idx}`} className={sz.meta}>
                            • {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Left Custom Sections */}
          {customSections
            .filter((cs) => cs.visible && cs.placement === 'left')
            .map((cs) => (
              <div key={cs.id} className="page-break-inside-avoid">
                <h3 className={`${sz.heading} font-semibold uppercase tracking-[0.14em] text-white mb-2.5`}>
                  {cs.title}
                </h3>
                {cs.type === 'bullets' ? (
                  <ul className="space-y-1 text-white/90">
                    {parseBulletPoints(cs.content).map((pt, idx) => (
                      <li key={idx} className={sz.meta}>
                        • {pt}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={`${sz.meta} text-white/90 whitespace-pre-wrap`}>{cs.content}</p>
                )}
              </div>
            ))}
        </div>
      </aside>

      {/* Right White Main Column */}
      <main className="w-[66%] px-7 py-8 bg-white space-y-5">
        {/* Centered Bold Name + Centered Summary */}
        <header className="text-center pb-1">
          <h1
            className="text-[28px] leading-[1.15] font-bold tracking-tight mb-1"
            style={{ color: colors.text }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.jobTitle && (
            <div className={`${sz.subHeading} font-medium mb-2`} style={{ color: colors.primary }}>
              {personalInfo.jobTitle}
            </div>
          )}
          {sections.find((s) => s.id === 'summary')?.visible !== false && summary && (
            <p className={`${sz.meta} max-w-[92%] mx-auto leading-relaxed`} style={{ color: colors.secondary }}>
              {summary}
            </p>
          )}
        </header>

        {/* Main Sections with Tinted Banner Bars */}
        {visibleSections
          .filter((s) => mainSectionIds.includes(s.id))
          .map((section) => {
            if (section.id === 'experience' && experience.length > 0) {
              return (
                <section key={section.id}>
                  <MainSectionBar title="Professional Experience" />
                  <div className="space-y-3.5 px-1">
                    {experience.map((exp) => (
                      <div key={exp.id} className="page-break-inside-avoid">
                        <div className={sz.meta} style={{ color: colors.secondary }}>
                          {formatResumeDate(exp.startDate)} –{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </div>
                        <div className={`${sz.subHeading} mb-1`}>
                          <span className="font-bold">{exp.jobTitle}</span>
                          {exp.company ? ` | ${exp.company}` : ''}
                          {exp.location ? `, ${exp.location}` : ''}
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
                </section>
              );
            }

            if (section.id === 'education' && education.length > 0) {
              return (
                <section key={section.id}>
                  <MainSectionBar title="Education" />
                  <div className="space-y-2.5 px-1">
                    {education.map((edu) => (
                      <div key={edu.id} className="page-break-inside-avoid">
                        <div className={`${sz.subHeading} font-bold`}>{edu.degree}</div>
                        <div className={sz.meta} style={{ color: colors.secondary }}>
                          {edu.institution}
                          {edu.location ? `, ${edu.location}` : ''} | {edu.graduationYear}
                          {edu.gpa ? ` • GPA: ${edu.gpa}` : ''}
                        </div>
                        {edu.honors && <div className={`${sz.meta} italic mt-0.5`}>{edu.honors}</div>}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (section.id === 'projects' && projects.length > 0) {
              return (
                <section key={section.id}>
                  <MainSectionBar title="Projects" />
                  <div className="space-y-3 px-1">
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
                        <p className="mb-1">{project.description}</p>
                        {project.technologies.length > 0 && (
                          <div className={`${sz.meta} italic`} style={{ color: colors.secondary }}>
                            Technologies: {project.technologies.join(', ')}
                          </div>
                        )}
                        {(project.liveUrl || project.githubUrl) && (
                          <div className={`${sz.meta} space-x-3 mt-0.5`}>
                            {project.liveUrl && (
                              <a
                                href={normalizeUrl(project.liveUrl) || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                                style={{ color: colors.primary }}
                              >
                                Live Demo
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
                                Source Code
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })}

        {/* Right Custom Sections */}
        {customSections
          .filter((cs) => cs.visible && (!cs.placement || cs.placement === 'right'))
          .map((cs) => (
            <section key={cs.id} className="page-break-inside-avoid">
              <MainSectionBar title={cs.title} />
              <div className="px-1">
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
            </section>
          ))}
      </main>
    </div>
  );
};
