import React from 'react';
import { ResumeData } from '../../../types/resume';
import {
  Award,
  Briefcase,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import {
  formatResumeDate,
  getInitials,
  getTemplateSizeClasses,
  normalizeUrl,
  parseBulletPoints,
  resolveCssFontFamily,
} from '../../../utils/resumeHelpers';

interface TemplateProps {
  data: ResumeData;
}

export const TechSidebarTemplate: React.FC<TemplateProps> = ({ data }) => {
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
  const sidebarSections = ['education', 'skills'];
  const mainSections = ['summary', 'experience', 'projects'];

  const websiteHref = normalizeUrl(personalInfo.website);
  const linkedinHref = normalizeUrl(personalInfo.linkedin);
  const githubHref = normalizeUrl(personalInfo.github);
  const hasSkills =
    skills &&
    ((skills.mode === 'simple' && skills.simple.length > 0) ||
      (skills.mode === 'categorized' && skills.categorized.length > 0));

  const SidebarHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({
    icon,
    title,
  }) => (
    <div className="flex items-center gap-2.5 mb-2.5">
      <div
        className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0"
        style={{ color: colors.primary }}
      >
        {icon}
      </div>
      <h3 className={`${sz.heading} font-bold uppercase tracking-[0.14em] text-white`}>
        {title}
      </h3>
    </div>
  );

  const MainHeader: React.FC<{ icon: React.ReactNode; title: string }> = ({
    icon,
    title,
  }) => (
    <div className="flex items-center gap-2.5 mb-3">
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-white"
        style={{ backgroundColor: colors.primary }}
      >
        {icon}
      </div>
      <h3
        className={`${sz.heading} font-bold uppercase tracking-[0.14em]`}
        style={{ color: colors.primary }}
      >
        {title}
      </h3>
    </div>
  );

  return (
    <div
      className={`w-full min-h-full flex ${sz.body}`}
      style={{
        color: colors.text,
        fontFamily: resolveCssFontFamily(fontFamily || 'Inter'),
      }}
    >
      {/* Left Full-Bleed Navy Sidebar */}
      <aside
        className="w-[34%] px-6 py-8 text-white flex flex-col gap-6 flex-shrink-0"
        style={{ backgroundColor: colors.primary }}
      >
        {/* Circular Profile Portrait / Monogram */}
        <div className="flex justify-center">
          {personalInfo.profileImage ? (
            <img
              src={personalInfo.profileImage}
              alt={personalInfo.fullName || 'Profile'}
              className="w-28 h-28 rounded-full object-cover border-[3px] border-white shadow-sm"
            />
          ) : (
            <div className="w-28 h-28 rounded-full border-[3px] border-white/90 bg-white/15 flex items-center justify-center text-2xl font-bold tracking-wider text-white">
              {getInitials(personalInfo.fullName)}
            </div>
          )}
        </div>

        {/* Contact */}
        <div>
          <SidebarHeader icon={<Phone className="w-3.5 h-3.5" />} title="Contact" />
          <div className={`space-y-2 ${sz.meta} text-white/90`}>
            {personalInfo.phone && (
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <span className="break-words">{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo.email && (
              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <a
                  href={`mailto:${personalInfo.email.trim()}`}
                  className="break-all hover:underline text-white/90"
                >
                  {personalInfo.email}
                </a>
              </div>
            )}
            {personalInfo.location && (
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <span>{personalInfo.location}</span>
              </div>
            )}
            {websiteHref && (
              <div className="flex items-start gap-2">
                <Globe className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-white/90 break-all"
                >
                  Portfolio
                </a>
              </div>
            )}
            {linkedinHref && (
              <div className="flex items-start gap-2">
                <Linkedin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-white/90"
                >
                  LinkedIn
                </a>
              </div>
            )}
            {githubHref && (
              <div className="flex items-start gap-2">
                <Github className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-white/80" />
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline text-white/90"
                >
                  GitHub
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Sections (Education & Skills) */}
        {visibleSections
          .filter((s) => sidebarSections.includes(s.id))
          .map((section) => {
            if (section.id === 'education' && education.length > 0) {
              return (
                <div key={section.id}>
                  <SidebarHeader
                    icon={<GraduationCap className="w-3.5 h-3.5" />}
                    title="Education"
                  />
                  <div className="space-y-3">
                    {education.map((edu) => (
                      <div key={edu.id} className="page-break-inside-avoid">
                        <div className={`${sz.meta} font-bold text-white`}>
                          {edu.institution}
                        </div>
                        <div className={`${sz.meta} text-white/90`}>{edu.degree}</div>
                        <div className={`${sz.meta} text-white/75`}>
                          {edu.graduationYear}
                          {edu.gpa ? ` • GPA: ${edu.gpa}` : ''}
                        </div>
                        {edu.honors && (
                          <div className={`${sz.meta} italic text-white/75`}>{edu.honors}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            if (section.id === 'skills' && hasSkills) {
              return (
                <div key={section.id} className="page-break-inside-avoid">
                  <SidebarHeader icon={<Sparkles className="w-3.5 h-3.5" />} title="Skills" />
                  {skills.mode === 'simple' ? (
                    <ul className="space-y-1 text-white/90">
                      {skills.simple.map((skill, idx) => (
                        <li key={`${skill}-${idx}`} className={sz.meta}>
                          • {skill}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="space-y-2.5">
                      {skills.categorized.map((cat) => (
                        <div key={cat.id}>
                          <div className={`${sz.meta} font-semibold text-white mb-0.5`}>
                            {cat.name}
                          </div>
                          <div className={`${sz.meta} text-white/85`}>
                            {cat.skills.join(' • ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return null;
          })}

        {/* Left Custom Sections */}
        {customSections
          .filter((cs) => cs.visible && (!cs.placement || cs.placement === 'left'))
          .map((cs) => (
            <div key={cs.id} className="page-break-inside-avoid">
              <SidebarHeader icon={<Award className="w-3.5 h-3.5" />} title={cs.title} />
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
      </aside>

      {/* Right Main White Column */}
      <main className="w-[66%] px-8 py-9 bg-white space-y-6">
        {/* Bold Uppercase Name + Tracked Job Title */}
        <header className="pt-1 pb-2">
          <h1
            className="text-[28px] leading-[1.12] font-extrabold uppercase tracking-[0.04em] mb-1"
            style={{ color: colors.text }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          <h2
            className={`${sz.title} font-normal tracking-[0.04em]`}
            style={{ color: colors.secondary }}
          >
            {personalInfo.jobTitle || 'Your Job Title'}
          </h2>
        </header>

        {visibleSections
          .filter((s) => mainSections.includes(s.id))
          .map((section) => {
            if (section.id === 'summary' && summary) {
              return (
                <section key={section.id} className="page-break-inside-avoid">
                  <MainHeader icon={<User className="w-3.5 h-3.5" />} title="About Me" />
                  <p style={{ color: colors.secondary }}>{summary}</p>
                </section>
              );
            }

            if (section.id === 'experience' && experience.length > 0) {
              return (
                <section key={section.id}>
                  <MainHeader icon={<Briefcase className="w-3.5 h-3.5" />} title="Experience" />
                  <div
                    className="relative border-l-[1.5px] ml-3 pl-5 space-y-4"
                    style={{ borderColor: `${colors.primary}55` }}
                  >
                    {experience.map((exp) => (
                      <div key={exp.id} className="relative page-break-inside-avoid">
                        <div
                          className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: colors.primary }}
                        />
                        <div className="flex justify-between items-baseline gap-2">
                          <h4 className={`${sz.subHeading} font-bold`}>{exp.jobTitle}</h4>
                          <span
                            className={`${sz.meta} whitespace-nowrap`}
                            style={{ color: colors.secondary }}
                          >
                            {formatResumeDate(exp.startDate)} –{' '}
                            {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                          </span>
                        </div>
                        <div
                          className={`${sz.meta} italic mb-1`}
                          style={{ color: colors.secondary }}
                        >
                          {exp.company}
                          {exp.location ? ` • ${exp.location}` : ''}
                        </div>
                        {exp.description && <p className="mb-1.5">{exp.description}</p>}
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
                </section>
              );
            }

            if (section.id === 'projects' && projects.length > 0) {
              return (
                <section key={section.id}>
                  <MainHeader icon={<FolderKanban className="w-3.5 h-3.5" />} title="Projects" />
                  <div className="space-y-3 pl-1">
                    {projects.map((project) => (
                      <div key={project.id} className="page-break-inside-avoid">
                        <div className="flex justify-between items-baseline gap-2 mb-0.5">
                          <h4 className={`${sz.subHeading} font-bold`}>{project.title}</h4>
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
                            {project.technologies.join(' • ')}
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
          .filter((cs) => cs.visible && cs.placement === 'right')
          .map((cs) => (
            <section key={cs.id} className="page-break-inside-avoid">
              <MainHeader icon={<Award className="w-3.5 h-3.5" />} title={cs.title} />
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
            </section>
          ))}
      </main>
    </div>
  );
};
