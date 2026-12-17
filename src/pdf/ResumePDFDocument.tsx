import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  Link,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import { ResumeData, CustomSection } from '../types/resume';
import {
  formatResumeDate,
  getInitials,
  mixHexWithWhite,
  normalizeHexColor,
  normalizeUrl,
  parseBulletPoints,
} from '../utils/resumeHelpers';
import { ensurePdfFontsRegistered, resolvePdfFontFamily } from './pdfFonts';
import { PdfIcon, PdfIconName } from './pdfIcons';

ensurePdfFontsRegistered();

interface ResumePDFDocumentProps {
  data: ResumeData;
}

function getPdfScale(fontSize: ResumeData['fontSize'], isSerif: boolean) {
  const serifBoost = isSerif ? 0.6 : 0;
  switch (fontSize) {
    case 'small':
      return {
        body: 9 + serifBoost,
        meta: 8 + serifBoost * 0.5,
        subHeading: 9.8 + serifBoost,
        sectionTitle: 10.5 + serifBoost,
        name: 20 + serifBoost,
        jobTitle: 11 + serifBoost,
        lineHeight: 1.38,
      };
    case 'large':
      return {
        body: 10.5 + serifBoost,
        meta: 9.2 + serifBoost * 0.5,
        subHeading: 11.4 + serifBoost,
        sectionTitle: 12 + serifBoost,
        name: 23 + serifBoost,
        jobTitle: 13 + serifBoost,
        lineHeight: 1.42,
      };
    case 'medium':
    default:
      return {
        body: 9.6 + serifBoost,
        meta: 8.6 + serifBoost * 0.5,
        subHeading: 10.4 + serifBoost,
        sectionTitle: 11.2 + serifBoost,
        name: 21.5 + serifBoost,
        jobTitle: 12 + serifBoost,
        lineHeight: 1.4,
      };
  }
}

function sanitizePdfText(value?: string): string {
  if (!value) return '';
  return value
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/[\u00A0\u202F\u2009]/g, ' ')
    .replace(/\t+/g, '  ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[\u2192\u21D2]/g, '->')
    .replace(/[\u2010-\u2012\u2212]/g, '-')
    .replace(/[\u2022\u25AA\u25AB\u2023\u2043\u25E6\u25CF\u25C6]/g, '•')
    .replace(/[^\x20-\xFF\n\r•–—]/g, '');
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = normalizeHexColor(hex, '#1e3a8a').slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const ResumePDFDocument: React.FC<ResumePDFDocumentProps> = ({ data }) => {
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
    template,
    pageFormat,
    fontSize,
    fontFamily,
  } = data;

  const defaultFontForTemplate =
    template === 'jake-classic' || template === 'harvard-executive'
      ? 'EB Garamond'
      : template === 'elegant-timeline'
      ? 'Lato'
      : template === 'business-professional'
      ? 'Source Sans 3'
      : 'Inter';

  const resolvedFont = resolvePdfFontFamily(fontFamily || defaultFontForTemplate);
  const isSerif = resolvedFont === 'EB Garamond';
  const sz = getPdfScale(fontSize, isSerif);

  const primary = normalizeHexColor(colors.primary, '#1e3a8a');
  const secondary = normalizeHexColor(colors.secondary, '#475569');
  const accent = normalizeHexColor(colors.accent, '#2563eb');
  const textColor = normalizeHexColor(colors.text, '#111827');

  const visibleSections = [...sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const isFullBleed =
    template === 'tech-sidebar' || template === 'creative-modern';
  const softTint = mixHexWithWhite(primary, 0.45, '#1b4325');

  const styles = StyleSheet.create({
    page: {
      paddingTop: isFullBleed ? 32 : 42,
      paddingBottom: isFullBleed ? 38 : 44,
      paddingLeft: isFullBleed ? 0 : 44,
      paddingRight: isFullBleed ? 0 : 44,
      fontFamily: resolvedFont,
      fontWeight: 400,
      fontSize: sz.body,
      color: textColor,
      backgroundColor: '#ffffff',
    },
    pageFooter: {
      position: 'absolute',
      bottom: 18,
      left: 44,
      right: 44,
      textAlign: 'right',
      fontSize: 8,
      color: secondary,
      fontFamily: resolvedFont,
    },
    name: {
      fontFamily: resolvedFont,
      fontWeight: 700,
      fontSize: sz.name,
      lineHeight: 1.18,
      color: primary,
      marginBottom: 2,
    },
    jobTitle: {
      fontFamily: resolvedFont,
      fontWeight: 400,
      fontSize: sz.jobTitle,
      lineHeight: 1.25,
      color: secondary,
      marginBottom: 6,
    },
    contactRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      fontSize: sz.meta,
      lineHeight: 1.3,
      color: textColor,
    },
    link: {
      color: accent,
      textDecoration: 'none',
    },
    sectionBlock: {
      marginBottom: 11,
    },
    sectionHeading: {
      fontFamily: resolvedFont,
      fontWeight: 700,
      fontSize: sz.sectionTitle,
      lineHeight: 1.22,
      color: primary,
      borderBottomWidth: 0.8,
      borderBottomColor: primary,
      paddingBottom: 2.5,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    itemBlock: {
      marginBottom: 8,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },
    rowTitleLeft: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      paddingRight: 8,
    },
    rowDateRight: {
      flexShrink: 0,
      textAlign: 'right',
    },
    itemTitle: {
      fontFamily: resolvedFont,
      fontWeight: 700,
      fontSize: sz.subHeading,
      lineHeight: 1.28,
      color: textColor,
    },
    itemSubtitle: {
      fontFamily: resolvedFont,
      fontWeight: 400,
      fontSize: sz.body,
      lineHeight: 1.32,
      color: secondary,
    },
    itemMeta: {
      fontSize: sz.meta,
      lineHeight: 1.3,
      color: secondary,
    },
    bodyText: {
      fontSize: sz.body,
      lineHeight: sz.lineHeight,
      color: textColor,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 2,
      paddingLeft: 4,
    },
    bulletGlyph: {
      width: 9,
      fontSize: sz.body,
      lineHeight: sz.lineHeight,
      color: textColor,
    },
    bulletText: {
      flex: 1,
      minWidth: 0,
      fontSize: sz.body,
      lineHeight: sz.lineHeight,
      color: textColor,
    },
  });

  const buildContacts = (includeLocationFirst = false) => {
    const items: Array<{ label: string; href?: string }> = [];
    if (includeLocationFirst && personalInfo.location) {
      items.push({ label: sanitizePdfText(personalInfo.location) });
    }
    if (personalInfo.phone) items.push({ label: sanitizePdfText(personalInfo.phone) });
    if (personalInfo.email) {
      items.push({
        label: sanitizePdfText(personalInfo.email),
        href: `mailto:${personalInfo.email.trim()}`,
      });
    }
    if (!includeLocationFirst && personalInfo.location) {
      items.push({ label: sanitizePdfText(personalInfo.location) });
    }
    const linkedinUrl = normalizeUrl(personalInfo.linkedin);
    if (linkedinUrl) items.push({ label: 'LinkedIn', href: linkedinUrl });
    const githubUrl = normalizeUrl(personalInfo.github);
    if (githubUrl) items.push({ label: 'GitHub', href: githubUrl });
    const websiteUrl = normalizeUrl(personalInfo.website);
    if (websiteUrl) items.push({ label: 'Portfolio', href: websiteUrl });
    return items;
  };

  const renderSeparatedContacts = (
    items: Array<{ label: string; href?: string }>,
    separator: string,
    centered: boolean,
    textClr = textColor,
    linkClr = textColor,
    underlineLinks = false
  ) => (
    <View
      style={[
        styles.contactRow,
        centered ? { justifyContent: 'center' } : {},
      ]}
    >
      {items.map((item, idx) => (
        <React.Fragment key={`c-${idx}`}>
          {idx > 0 ? (
            <Text style={{ color: secondary, fontSize: sz.meta, opacity: 0.6 }}>
              {separator}
            </Text>
          ) : null}
          {item.href ? (
            <Link
              src={item.href}
              style={{
                color: linkClr,
                textDecoration: underlineLinks ? 'underline' : 'none',
                fontSize: sz.meta,
              }}
            >
              {item.label}
            </Link>
          ) : (
            <Text style={{ color: textClr, fontSize: sz.meta }}>{item.label}</Text>
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const renderBullets = (points: string[], preventSplit = true) =>
    points.map((point, idx) => (
      <View key={`pt-${idx}`} style={styles.bulletRow} wrap={!preventSplit ? true : false}>
        <Text style={styles.bulletGlyph}>•</Text>
        <Text style={styles.bulletText}>{sanitizePdfText(point)}</Text>
      </View>
    ));

  const renderSectionList = (items: Array<React.ReactElement | null | React.ReactElement[]>) => {
    const valid = items
      .flat()
      .filter((item): item is React.ReactElement => item !== null && React.isValidElement(item));
    return valid.map((item, idx) =>
      idx === valid.length - 1
        ? React.cloneElement(item, {
            style: [item.props?.style, { marginBottom: 0 }],
          })
        : item
    );
  };

  const renderCustom = (
    cs: CustomSection,
    headingStyle = styles.sectionHeading
  ) => {
    const points = cs.type === 'bullets' ? parseBulletPoints(cs.content) : [];
    const firstPoint = points.length > 0 ? [points[0]] : [];
    const restPoints = points.length > 1 ? points.slice(1) : [];
    const isShortParagraph = cs.type !== 'bullets' && cs.content.length <= 450;

    if (cs.type === 'bullets') {
      return (
        <View key={cs.id} style={styles.sectionBlock}>
          <View wrap={false}>
            <Text style={headingStyle}>{sanitizePdfText(cs.title)}</Text>
            {firstPoint.length > 0 ? renderBullets(firstPoint, false) : null}
          </View>
          {restPoints.length > 0 ? renderBullets(restPoints, true) : null}
        </View>
      );
    }

    return (
      <View key={cs.id} style={styles.sectionBlock} wrap={isShortParagraph}>
        <Text style={headingStyle}>{sanitizePdfText(cs.title)}</Text>
        <Text style={styles.bodyText}>{sanitizePdfText(cs.content)}</Text>
      </View>
    );
  };

  const hasSkills =
    skills.mode === 'simple'
      ? skills.simple.length > 0
      : skills.categorized.length > 0;

  // ==================== 1. JAKE'S TECH CLASSIC ====================
  const renderJakeClassic = () => (
    <>
      <View style={{ alignItems: 'center', marginBottom: 12 }}>
        <Text style={[styles.name, { textAlign: 'center' }]}>
          {sanitizePdfText(personalInfo.fullName || 'Your Name')}
        </Text>
        {personalInfo.jobTitle ? (
          <Text
            style={{
              fontSize: sz.subHeading,
              color: secondary,
              marginBottom: 4,
              textAlign: 'center',
            }}
          >
            {sanitizePdfText(personalInfo.jobTitle)}
          </Text>
        ) : null}
        {renderSeparatedContacts(buildContacts(false), '|', true, textColor, textColor, true)}
      </View>

      {renderSectionList(
        visibleSections.map((section) => {
          if (section.id === 'summary' && summary) {
          return (
            <View key={section.id} style={styles.sectionBlock} wrap={summary.length <= 500}>
              <Text style={styles.sectionHeading}>Summary</Text>
              <Text style={styles.bodyText}>{sanitizePdfText(summary)}</Text>
            </View>
          );
        }
        if (section.id === 'education' && education.length > 0) {
          const renderEduRow = (edu: (typeof education)[number], isLast: boolean) => (
            <View key={edu.id} wrap={false} style={{ marginBottom: isLast ? 0 : 6 }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                  {sanitizePdfText(edu.institution)}
                </Text>
                <Text style={[styles.itemMeta, styles.rowDateRight]}>
                  {sanitizePdfText(edu.location)}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={[styles.bodyText, styles.rowTitleLeft, { fontStyle: 'italic' }]}>
                  {sanitizePdfText(edu.degree)}
                  {edu.gpa ? ` • GPA: ${sanitizePdfText(edu.gpa)}` : ''}
                  {edu.honors ? ` • ${sanitizePdfText(edu.honors)}` : ''}
                </Text>
                <Text style={[styles.itemMeta, styles.rowDateRight]}>
                  {sanitizePdfText(edu.graduationYear)}
                </Text>
              </View>
            </View>
          );
          return (
            <View key={section.id} style={styles.sectionBlock}>
              <View wrap={false}>
                <Text style={styles.sectionHeading}>Education</Text>
                {renderEduRow(education[0], education.length === 1)}
              </View>
              {education.slice(1).map((edu, idx) => renderEduRow(edu, idx === education.length - 2))}
            </View>
          );
        }
        if (section.id === 'experience' && experience.length > 0) {
          return (
            <View key={section.id} style={styles.sectionBlock}>
              {experience.map((exp, expIdx) => {
                const points = exp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                const hasDesc = Boolean(exp.description);
                const firstBullet = !hasDesc && points.length > 0 ? [points[0]] : [];
                const remainingBullets = !hasDesc && points.length > 1 ? points.slice(1) : hasDesc ? points : [];
                return (
                  <View
                    key={exp.id}
                    style={{ marginBottom: expIdx === experience.length - 1 ? 0 : 8 }}
                  >
                    <View wrap={false}>
                      {expIdx === 0 ? <Text style={styles.sectionHeading}>Experience</Text> : null}
                      <View style={styles.rowBetween}>
                        <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                          {sanitizePdfText(exp.jobTitle)}
                        </Text>
                        <Text style={[styles.itemMeta, styles.rowDateRight]}>
                          {formatResumeDate(exp.startDate)} -{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </Text>
                      </View>
                      <View style={[styles.rowBetween, { marginBottom: 3 }]}>
                        <Text style={[styles.itemSubtitle, styles.rowTitleLeft, { fontStyle: 'italic' }]}>
                          {sanitizePdfText(exp.company)}
                        </Text>
                        {exp.location ? (
                          <Text style={[styles.itemMeta, styles.rowDateRight, { fontStyle: 'italic' }]}>
                            {sanitizePdfText(exp.location)}
                          </Text>
                        ) : null}
                      </View>
                      {exp.description ? (
                        <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                          {sanitizePdfText(exp.description)}
                        </Text>
                      ) : null}
                      {firstBullet.length > 0 ? renderBullets(firstBullet, false) : null}
                    </View>
                    {remainingBullets.length > 0 ? renderBullets(remainingBullets) : null}
                  </View>
                );
              })}
            </View>
          );
        }
        if (section.id === 'projects' && projects.length > 0) {
          return (
            <View key={section.id} style={styles.sectionBlock}>
              {projects.map((proj, projIdx) => {
                const live = normalizeUrl(proj.liveUrl);
                const git = normalizeUrl(proj.githubUrl);
                return (
                  <View
                    key={proj.id}
                    style={{ marginBottom: projIdx === projects.length - 1 ? 0 : 8 }}
                  >
                    <View wrap={false}>
                      {projIdx === 0 ? <Text style={styles.sectionHeading}>Projects</Text> : null}
                      <View style={[styles.rowBetween, { marginBottom: 2 }]}>
                        <View
                          style={{
                            flex: 1,
                            minWidth: 0,
                            paddingRight: 8,
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                          }}
                        >
                          <Text style={styles.itemTitle}>{sanitizePdfText(proj.title)}</Text>
                          {proj.technologies.length > 0 ? (
                            <Text style={[styles.itemMeta, { fontStyle: 'italic' }]}>
                              {' '}
                              | {proj.technologies.map((t) => sanitizePdfText(t)).join(', ')}
                            </Text>
                          ) : null}
                        </View>
                        {(proj.startDate || proj.endDate) ? (
                          <Text style={[styles.itemMeta, styles.rowDateRight]}>
                            {formatResumeDate(proj.startDate)}
                            {proj.endDate ? ` - ${formatResumeDate(proj.endDate)}` : ''}
                          </Text>
                        ) : null}
                      </View>
                      {proj.description ? (
                        <Text style={styles.bodyText}>{sanitizePdfText(proj.description)}</Text>
                      ) : null}
                    </View>
                    {(live || git) ? (
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 2 }}>
                        {live ? (
                          <Link src={live} style={[styles.link, { fontSize: sz.meta }]}>
                            Live Demo
                          </Link>
                        ) : null}
                        {git ? (
                          <Link src={git} style={[styles.link, { fontSize: sz.meta }]}>
                            Source Code
                          </Link>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          );
        }
        if (section.id === 'skills' && hasSkills) {
          return (
            <View key={section.id} style={styles.sectionBlock}>
              {skills.mode === 'simple' ? (
                <View wrap={false}>
                  <Text style={styles.sectionHeading}>Technical Skills</Text>
                  <Text style={styles.bodyText}>
                    <Text style={{ fontWeight: 700 }}>Skills: </Text>
                    {skills.simple.map((s) => sanitizePdfText(s)).join(', ')}
                  </Text>
                </View>
              ) : (
                <>
                  {skills.categorized.map((cat, catIdx) => (
                    <View key={cat.id} wrap={false} style={{ marginBottom: 2 }}>
                      {catIdx === 0 ? <Text style={styles.sectionHeading}>Technical Skills</Text> : null}
                      <Text style={styles.bodyText}>
                        <Text style={{ fontWeight: 700 }}>{sanitizePdfText(cat.name)}: </Text>
                        {cat.skills.map((s) => sanitizePdfText(s)).join(', ')}
                      </Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          );
        }
        if (section.id === 'custom' && customSections.some((cs) => cs.visible)) {
          return customSections
            .filter((cs) => cs.visible)
            .map((cs) => renderCustom(cs, styles.sectionHeading));
        }
        return null;
      })
      )}
    </>
  );

  // ==================== 2. HARVARD EXECUTIVE ====================
  const renderHarvardExecutive = () => {
    const harvardHeading = {
      ...styles.sectionHeading,
      textAlign: 'center' as const,
      borderBottomColor: hexToRgba(primary, 0.45),
      letterSpacing: 0.9,
    };

    return (
      <>
        <View
          style={{
            alignItems: 'center',
            paddingBottom: 9,
            marginBottom: 12,
            borderBottomWidth: 1.4,
            borderBottomColor: primary,
          }}
        >
          <Text
            style={[
              styles.name,
              { textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.8 },
            ]}
          >
            {sanitizePdfText(personalInfo.fullName || 'Your Name')}
          </Text>
          {personalInfo.jobTitle ? (
            <Text
              style={{
                fontSize: sz.subHeading,
                fontStyle: 'italic',
                color: secondary,
                marginBottom: 4,
              }}
            >
              {sanitizePdfText(personalInfo.jobTitle)}
            </Text>
          ) : null}
          {renderSeparatedContacts(buildContacts(true), '•', true, textColor, textColor, false)}
        </View>

        {renderSectionList(
          visibleSections.map((section) => {
            if (section.id === 'summary' && summary) {
            return (
              <View key={section.id} style={styles.sectionBlock} wrap={summary.length <= 500}>
                <Text style={harvardHeading}>Executive Profile</Text>
                <Text style={styles.bodyText}>{sanitizePdfText(summary)}</Text>
              </View>
            );
          }
          if (section.id === 'experience' && experience.length > 0) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {experience.map((exp, expIdx) => {
                  const points = exp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                  const hasDesc = Boolean(exp.description);
                  const firstBullet = !hasDesc && points.length > 0 ? [points[0]] : [];
                  const remainingBullets = !hasDesc && points.length > 1 ? points.slice(1) : hasDesc ? points : [];
                  return (
                    <View
                      key={exp.id}
                      style={{ marginBottom: expIdx === experience.length - 1 ? 0 : 8 }}
                    >
                      <View wrap={false}>
                        {expIdx === 0 ? <Text style={harvardHeading}>Professional Experience</Text> : null}
                        <View style={styles.rowBetween}>
                          <Text style={[styles.itemTitle, styles.rowTitleLeft, { textTransform: 'uppercase' }]}>
                            {sanitizePdfText(exp.company)}
                          </Text>
                          <Text style={[styles.itemMeta, styles.rowDateRight]}>
                            {sanitizePdfText(exp.location)}
                          </Text>
                        </View>
                        <View style={[styles.rowBetween, { marginBottom: 3 }]}>
                          <Text
                            style={[
                              styles.itemSubtitle,
                              styles.rowTitleLeft,
                              { fontStyle: 'italic', fontWeight: 700 },
                            ]}
                          >
                            {sanitizePdfText(exp.jobTitle)}
                          </Text>
                          <Text style={[styles.itemMeta, styles.rowDateRight]}>
                            {formatResumeDate(exp.startDate)} -{' '}
                            {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                          </Text>
                        </View>
                        {exp.description ? (
                          <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                            {sanitizePdfText(exp.description)}
                          </Text>
                        ) : null}
                        {firstBullet.length > 0 ? renderBullets(firstBullet, false) : null}
                      </View>
                      {remainingBullets.length > 0 ? renderBullets(remainingBullets) : null}
                    </View>
                  );
                })}
              </View>
            );
          }
          if (section.id === 'education' && education.length > 0) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {education.map((edu, eduIdx) => (
                  <View
                    key={edu.id}
                    wrap={false}
                    style={{ marginBottom: eduIdx === education.length - 1 ? 0 : 6 }}
                  >
                    {eduIdx === 0 ? <Text style={harvardHeading}>Education</Text> : null}
                    <View style={styles.rowBetween}>
                      <Text style={[styles.itemTitle, styles.rowTitleLeft, { textTransform: 'uppercase' }]}>
                        {sanitizePdfText(edu.institution)}
                      </Text>
                      <Text style={[styles.itemMeta, styles.rowDateRight]}>
                        {sanitizePdfText(edu.location)}
                      </Text>
                    </View>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.bodyText, styles.rowTitleLeft, { fontStyle: 'italic' }]}>
                        {sanitizePdfText(edu.degree)}
                        {edu.gpa ? `, GPA: ${sanitizePdfText(edu.gpa)}` : ''}
                        {edu.honors ? ` -- ${sanitizePdfText(edu.honors)}` : ''}
                      </Text>
                      <Text style={[styles.itemMeta, styles.rowDateRight]}>
                        {sanitizePdfText(edu.graduationYear)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          }
          if (section.id === 'projects' && projects.length > 0) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {projects.map((proj, projIdx) => (
                  <View
                    key={proj.id}
                    style={{ marginBottom: projIdx === projects.length - 1 ? 0 : 8 }}
                  >
                    <View wrap={false}>
                      {projIdx === 0 ? (
                        <Text style={harvardHeading}>Selected Initiatives & Projects</Text>
                      ) : null}
                      <View style={styles.rowBetween}>
                        <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                          {sanitizePdfText(proj.title)}
                        </Text>
                        {(proj.startDate || proj.endDate) ? (
                          <Text style={[styles.itemMeta, styles.rowDateRight]}>
                            {formatResumeDate(proj.startDate)}
                            {proj.endDate ? ` - ${formatResumeDate(proj.endDate)}` : ''}
                          </Text>
                        ) : null}
                      </View>
                      {proj.description ? (
                        <Text style={styles.bodyText}>{sanitizePdfText(proj.description)}</Text>
                      ) : null}
                    </View>
                    {proj.technologies.length > 0 ? (
                      <Text style={[styles.itemMeta, { fontStyle: 'italic' }]}>
                        Technologies: {proj.technologies.map((t) => sanitizePdfText(t)).join(', ')}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </View>
            );
          }
          if (section.id === 'skills' && hasSkills) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {skills.mode === 'simple' ? (
                  <View wrap={false}>
                    <Text style={harvardHeading}>Core Competencies & Technical Skills</Text>
                    <Text style={[styles.bodyText, { textAlign: 'center' }]}>
                      {skills.simple.map((s) => sanitizePdfText(s)).join(' • ')}
                    </Text>
                  </View>
                ) : (
                  <>
                    {skills.categorized.map((cat, catIdx) => (
                      <View key={cat.id} wrap={false} style={{ marginBottom: 2 }}>
                        {catIdx === 0 ? (
                          <Text style={harvardHeading}>Core Competencies & Technical Skills</Text>
                        ) : null}
                        <Text style={styles.bodyText}>
                          <Text style={{ fontWeight: 700 }}>{sanitizePdfText(cat.name)}: </Text>
                          {cat.skills.map((s) => sanitizePdfText(s)).join(', ')}
                        </Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            );
          }
          if (section.id === 'custom' && customSections.some((cs) => cs.visible)) {
            return customSections
              .filter((cs) => cs.visible)
              .map((cs) => renderCustom(cs, harvardHeading));
          }
          return null;
        })
        )}
      </>
    );
  };

  // ==================== 3. SINGLE COLUMN (MODERN MINIMAL, CORPORATE, EDITORIAL) ====================
  const renderSingleColumn = (variant: 'modern-minimal' | 'business-professional' | 'elegant-timeline') => {
    const isMinimal = variant === 'modern-minimal';
    const isEditorial = variant === 'elegant-timeline';
    const headingStyle = isMinimal
      ? {
          ...styles.sectionHeading,
          borderBottomColor: '#e5e7eb',
        }
      : isEditorial
      ? {
          ...styles.sectionHeading,
          borderBottomWidth: 0,
          marginBottom: 4,
        }
      : styles.sectionHeading;

    return (
      <>
        {variant === 'business-professional' ? (
          <View
            style={{
              alignItems: 'center',
              marginBottom: 14,
              paddingBottom: 10,
              borderBottomWidth: 1.5,
              borderBottomColor: primary,
            }}
          >
            <Text style={[styles.name, { textAlign: 'center' }]}>
              {sanitizePdfText(personalInfo.fullName || 'Your Name')}
            </Text>
            <Text style={[styles.jobTitle, { textAlign: 'center' }]}>
              {sanitizePdfText(personalInfo.jobTitle || 'Your Job Title')}
            </Text>
            {renderSeparatedContacts(buildContacts(false), '|', true, secondary, primary, false)}
          </View>
        ) : (
          <View
            style={[
              { marginBottom: 14 },
              isMinimal
                ? { borderLeftWidth: 2.5, borderLeftColor: accent, paddingLeft: 10 }
                : { borderBottomWidth: 0.8, borderBottomColor: '#e5e7eb', paddingBottom: 10 },
            ]}
          >
            <Text style={styles.name}>
              {sanitizePdfText(personalInfo.fullName || 'Your Name')}
            </Text>
            <Text style={styles.jobTitle}>
              {sanitizePdfText(personalInfo.jobTitle || 'Your Job Title')}
            </Text>
            {renderSeparatedContacts(buildContacts(false), '•', false, secondary, accent, false)}
          </View>
        )}

        {renderSectionList(
          visibleSections.map((section) => {
            if (section.id === 'summary' && summary) {
            return (
              <View key={section.id} style={styles.sectionBlock} wrap={summary.length <= 500}>
                <Text style={headingStyle}>
                  {isMinimal ? 'Profile' : 'Professional Summary'}
                </Text>
                <Text style={styles.bodyText}>{sanitizePdfText(summary)}</Text>
              </View>
            );
          }
          if (section.id === 'experience' && experience.length > 0) {
            const expTitle = variant === 'business-professional' ? 'Professional Experience' : 'Experience';
            const renderExpHeader = (exp: (typeof experience)[number], firstBullet: string[]) => (
              <View wrap={false}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                    {sanitizePdfText(exp.jobTitle)}
                  </Text>
                  <Text style={[styles.itemMeta, styles.rowDateRight]}>
                    {formatResumeDate(exp.startDate)} -{' '}
                    {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                  </Text>
                </View>
                <Text style={[styles.itemSubtitle, { marginBottom: 3 }]}>
                  {sanitizePdfText(exp.company)}
                  {exp.location ? ` • ${sanitizePdfText(exp.location)}` : ''}
                </Text>
                {exp.description ? (
                  <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                    {sanitizePdfText(exp.description)}
                  </Text>
                ) : null}
                {firstBullet.length > 0 ? renderBullets(firstBullet, false) : null}
              </View>
            );
            const firstExp = experience[0];
            const firstPoints = firstExp.bulletPoints.map((p) => p.trim()).filter(Boolean);
            const firstHasDesc = Boolean(firstExp.description);
            const firstFirstBullet = !firstHasDesc && firstPoints.length > 0 ? [firstPoints[0]] : [];
            const firstRestBullets =
              !firstHasDesc && firstPoints.length > 1 ? firstPoints.slice(1) : firstHasDesc ? firstPoints : [];

            return (
              <View key={section.id} style={styles.sectionBlock}>
                <View wrap={false}>
                  <Text style={headingStyle}>{expTitle}</Text>
                  <View
                    style={
                      isEditorial
                        ? {
                            borderLeftWidth: 1.5,
                            borderLeftColor: hexToRgba(accent, 0.45),
                            paddingLeft: 10,
                            marginLeft: 2,
                            marginBottom: firstRestBullets.length === 0 && experience.length > 1 ? 8 : 0,
                          }
                        : {
                            marginBottom: firstRestBullets.length === 0 && experience.length > 1 ? 8 : 0,
                          }
                    }
                  >
                    {renderExpHeader(firstExp, firstFirstBullet)}
                  </View>
                </View>
                <View
                  style={
                    isEditorial
                      ? {
                          borderLeftWidth: 1.5,
                          borderLeftColor: hexToRgba(accent, 0.45),
                          paddingLeft: 10,
                          marginLeft: 2,
                        }
                      : {}
                  }
                >
                  {firstRestBullets.length > 0 ? (
                    <View style={{ marginBottom: experience.length > 1 ? 8 : 0 }}>
                      {renderBullets(firstRestBullets)}
                    </View>
                  ) : null}
                  {experience.slice(1).map((exp, expIdx) => {
                    const points = exp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                    const hasDesc = Boolean(exp.description);
                    const firstBullet = !hasDesc && points.length > 0 ? [points[0]] : [];
                    const remainingBullets =
                      !hasDesc && points.length > 1 ? points.slice(1) : hasDesc ? points : [];
                    return (
                      <View
                        key={exp.id}
                        style={{ marginBottom: expIdx === experience.length - 2 ? 0 : 8 }}
                      >
                        {renderExpHeader(exp, firstBullet)}
                        {remainingBullets.length > 0 ? renderBullets(remainingBullets) : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          }
          if (section.id === 'projects' && projects.length > 0) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {projects.map((proj, projIdx) => {
                  const live = normalizeUrl(proj.liveUrl);
                  const git = normalizeUrl(proj.githubUrl);
                  return (
                    <View
                      key={proj.id}
                      style={{ marginBottom: projIdx === projects.length - 1 ? 0 : 8 }}
                    >
                      <View wrap={false}>
                        {projIdx === 0 ? (
                          <Text style={headingStyle}>
                            {isMinimal ? 'Projects' : 'Key Projects'}
                          </Text>
                        ) : null}
                        <View style={styles.rowBetween}>
                          <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                            {sanitizePdfText(proj.title)}
                          </Text>
                          {(proj.startDate || proj.endDate) ? (
                            <Text style={[styles.itemMeta, styles.rowDateRight]}>
                              {formatResumeDate(proj.startDate)}
                              {proj.endDate ? ` - ${formatResumeDate(proj.endDate)}` : ''}
                            </Text>
                          ) : null}
                        </View>
                        {proj.description ? (
                          <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                            {sanitizePdfText(proj.description)}
                          </Text>
                        ) : null}
                      </View>
                      {proj.technologies.length > 0 ? (
                        <Text style={styles.itemMeta}>
                          Stack: {proj.technologies.map((t) => sanitizePdfText(t)).join(' • ')}
                        </Text>
                      ) : null}
                      {(live || git) ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 }}>
                          {live ? (
                            <Link src={live} style={[styles.link, { fontSize: sz.meta }]}>
                              Live: {sanitizePdfText(proj.liveUrl)}
                            </Link>
                          ) : null}
                          {git ? (
                            <Link src={git} style={[styles.link, { fontSize: sz.meta }]}>
                              Code: {sanitizePdfText(proj.githubUrl)}
                            </Link>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            );
          }
          if (section.id === 'education' && education.length > 0) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {education.map((edu, eduIdx) => (
                  <View
                    key={edu.id}
                    wrap={false}
                    style={{ marginBottom: eduIdx === education.length - 1 ? 0 : 6 }}
                  >
                    {eduIdx === 0 ? <Text style={headingStyle}>Education</Text> : null}
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                        <Text style={styles.itemTitle}>{sanitizePdfText(edu.degree)}</Text>
                        <Text style={styles.itemMeta}>
                          {sanitizePdfText(edu.institution)}
                          {edu.location ? ` • ${sanitizePdfText(edu.location)}` : ''}
                          {edu.honors ? ` • ${sanitizePdfText(edu.honors)}` : ''}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', flexShrink: 0 }}>
                        <Text style={styles.itemMeta}>{sanitizePdfText(edu.graduationYear)}</Text>
                        {edu.gpa ? <Text style={styles.itemMeta}>GPA: {sanitizePdfText(edu.gpa)}</Text> : null}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            );
          }
          if (section.id === 'skills' && hasSkills) {
            return (
              <View key={section.id} style={styles.sectionBlock}>
                {skills.mode === 'simple' ? (
                  <View wrap={false}>
                    <Text style={headingStyle}>
                      {variant === 'business-professional' ? 'Core Competencies' : 'Skills'}
                    </Text>
                    <Text style={styles.bodyText}>
                      {skills.simple.map((s) => sanitizePdfText(s)).join(' • ')}
                    </Text>
                  </View>
                ) : (
                  <>
                    {skills.categorized.map((cat, catIdx) => (
                      <View key={cat.id} wrap={false} style={{ marginBottom: 2 }}>
                        {catIdx === 0 ? (
                          <Text style={headingStyle}>
                            {variant === 'business-professional' ? 'Core Competencies' : 'Skills'}
                          </Text>
                        ) : null}
                        <Text style={styles.bodyText}>
                          <Text style={{ fontWeight: 700 }}>{sanitizePdfText(cat.name)}: </Text>
                          {cat.skills.map((s) => sanitizePdfText(s)).join(', ')}
                        </Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            );
          }
          if (section.id === 'custom' && customSections.some((cs) => cs.visible)) {
            return customSections
              .filter((cs) => cs.visible)
              .map((cs) => renderCustom(cs, headingStyle));
          }
          return null;
        })
        )}
      </>
    );
  };

  // ==================== 4. FULL-BLEED SIDEBAR TEMPLATES (LORNA & JESSICA) ====================
  const renderExecutiveNavySidebar = () => {
    const leftCustom = customSections.filter(
      (cs) => cs.visible && (!cs.placement || cs.placement === 'left')
    );
    const rightCustom = customSections.filter(
      (cs) => cs.visible && cs.placement === 'right'
    );

    const SidebarBadgeHeader = (icon: PdfIconName, title: string) => (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 7 }}>
        <View
          style={{
            width: 17,
            height: 17,
            borderRadius: 8.5,
            backgroundColor: '#ffffff',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PdfIcon name={icon} color={primary} size={9.5} />
        </View>
        <Text
          style={{
            fontWeight: 700,
            fontSize: sz.sectionTitle - 0.5,
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {sanitizePdfText(title)}
        </Text>
      </View>
    );

    const MainBadgeHeader = (icon: PdfIconName, title: string) => (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PdfIcon name={icon} color="#ffffff" size={10} />
        </View>
        <Text
          style={{
            fontWeight: 700,
            fontSize: sz.sectionTitle,
            color: primary,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {sanitizePdfText(title)}
        </Text>
      </View>
    );

    return (
      <View style={{ flexDirection: 'row', width: '100%' }}>
        {/* Left Sidebar Content (34%) */}
        <View style={{ width: '34%', minWidth: 0, paddingHorizontal: 20, paddingTop: 2 }}>
          {/* Circular Portrait or Monogram */}
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            {personalInfo.profileImage ? (
              <Image
                src={personalInfo.profileImage}
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 41,
                  objectFit: 'cover',
                  borderWidth: 2.5,
                  borderColor: '#ffffff',
                }}
              />
            ) : (
              <View
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: 41,
                  borderWidth: 2.5,
                  borderColor: '#ffffff',
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: 700, fontSize: 20, letterSpacing: 1 }}>
                  {getInitials(personalInfo.fullName)}
                </Text>
              </View>
            )}
          </View>

          {/* Contact */}
          <View style={{ marginBottom: 14 }} wrap={false}>
            {SidebarBadgeHeader('phone', 'Contact')}
            <View style={{ gap: 5 }}>
              {personalInfo.phone ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="phone" color="#ffffff" size={8.5} />
                  <Text style={{ color: '#f1f5f9', fontSize: sz.meta, flex: 1, minWidth: 0 }}>
                    {sanitizePdfText(personalInfo.phone)}
                  </Text>
                </View>
              ) : null}
              {personalInfo.email ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="mail" color="#ffffff" size={8.5} />
                  <Link
                    src={`mailto:${personalInfo.email.trim()}`}
                    style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none', flex: 1, minWidth: 0 }}
                  >
                    {sanitizePdfText(personalInfo.email)}
                  </Link>
                </View>
              ) : null}
              {personalInfo.location ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="mapPin" color="#ffffff" size={8.5} />
                  <Text style={{ color: '#f1f5f9', fontSize: sz.meta, flex: 1, minWidth: 0 }}>
                    {sanitizePdfText(personalInfo.location)}
                  </Text>
                </View>
              ) : null}
              {normalizeUrl(personalInfo.website) ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="globe" color="#ffffff" size={8.5} />
                  <Link
                    src={normalizeUrl(personalInfo.website)!}
                    style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                  >
                    Portfolio
                  </Link>
                </View>
              ) : null}
              {normalizeUrl(personalInfo.linkedin) ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="globe" color="#ffffff" size={8.5} />
                  <Link
                    src={normalizeUrl(personalInfo.linkedin)!}
                    style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                  >
                    LinkedIn
                  </Link>
                </View>
              ) : null}
              {normalizeUrl(personalInfo.github) ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PdfIcon name="globe" color="#ffffff" size={8.5} />
                  <Link
                    src={normalizeUrl(personalInfo.github)!}
                    style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                  >
                    GitHub
                  </Link>
                </View>
              ) : null}
            </View>
          </View>

          {/* Education, Skills & Left Custom */}
          {renderSectionList([
            ...visibleSections
              .filter((s) => ['education', 'skills'].includes(s.id))
              .map((section) => {
                if (section.id === 'education' && education.length > 0) {
                  return (
                    <View key={section.id} style={{ marginBottom: 11 }}>
                      {education.map((edu, eduIdx) => (
                        <View
                          key={edu.id}
                          wrap={false}
                          style={{ marginBottom: eduIdx === education.length - 1 ? 0 : 6 }}
                        >
                          {eduIdx === 0 ? SidebarBadgeHeader('education', 'Education') : null}
                          <Text style={{ color: '#ffffff', fontWeight: 700, fontSize: sz.meta }}>
                            {sanitizePdfText(edu.institution)}
                          </Text>
                          <Text style={{ color: '#e2e8f0', fontSize: sz.meta, lineHeight: 1.3 }}>
                            {sanitizePdfText(edu.degree)}
                          </Text>
                          <Text style={{ color: '#cbd5e1', fontSize: sz.meta - 0.5 }}>
                            {sanitizePdfText(edu.graduationYear)}
                            {edu.gpa ? ` • GPA: ${sanitizePdfText(edu.gpa)}` : ''}
                          </Text>
                        </View>
                      ))}
                    </View>
                  );
                }
                if (section.id === 'skills' && hasSkills) {
                  return (
                    <View key={section.id} style={{ marginBottom: 11 }}>
                      {skills.mode === 'simple' ? (
                        <>
                          {skills.simple.length > 0 ? (
                            <View wrap={false}>
                              {SidebarBadgeHeader('skills', 'Skills')}
                              <Text style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5 }}>
                                • {sanitizePdfText(skills.simple[0])}
                              </Text>
                            </View>
                          ) : null}
                          {skills.simple.slice(1).map((skill, idx) => (
                            <Text
                              key={`${skill}-${idx}`}
                              style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5 }}
                            >
                              • {sanitizePdfText(skill)}
                            </Text>
                          ))}
                        </>
                      ) : (
                        skills.categorized.map((cat, catIdx) => (
                          <View key={cat.id} wrap={false} style={{ marginBottom: 5 }}>
                            {catIdx === 0 ? SidebarBadgeHeader('skills', 'Skills') : null}
                            <Text style={{ color: '#ffffff', fontWeight: 700, fontSize: sz.meta }}>
                              {sanitizePdfText(cat.name)}
                            </Text>
                            <Text style={{ color: '#e2e8f0', fontSize: sz.meta - 0.3, lineHeight: 1.35 }}>
                              {cat.skills.map((s) => sanitizePdfText(s)).join(' • ')}
                            </Text>
                          </View>
                        ))
                      )}
                    </View>
                  );
                }
                return null;
              }),
            ...leftCustom.map((cs) => {
              const pts = cs.type === 'bullets' ? parseBulletPoints(cs.content) : [];
              return (
                <View key={cs.id} style={{ marginBottom: 10 }}>
                  {cs.type === 'bullets' ? (
                    <>
                      <View wrap={false}>
                        {SidebarBadgeHeader('award', cs.title)}
                        {pts.length > 0 ? (
                          <Text
                            style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5, lineHeight: 1.35 }}
                          >
                            • {sanitizePdfText(pts[0])}
                          </Text>
                        ) : null}
                      </View>
                      {pts.slice(1).map((pt, idx) => (
                        <Text
                          key={idx}
                          style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5, lineHeight: 1.35 }}
                        >
                          • {sanitizePdfText(pt)}
                        </Text>
                      ))}
                    </>
                  ) : (
                    <View wrap={cs.content.length <= 400}>
                      {SidebarBadgeHeader('award', cs.title)}
                      <Text style={{ color: '#f1f5f9', fontSize: sz.meta, lineHeight: 1.35 }}>
                        {sanitizePdfText(cs.content)}
                      </Text>
                    </View>
                  )}
                </View>
              );
            }),
          ])}
        </View>

        {/* Right Main White Column (66%) */}
        <View style={{ width: '66%', minWidth: 0, paddingHorizontal: 26, paddingTop: 4 }}>
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontWeight: 700,
                fontSize: sz.name + 2,
                lineHeight: 1.12,
                color: textColor,
                textTransform: 'uppercase',
                letterSpacing: 0.7,
                marginBottom: 3,
              }}
            >
              {sanitizePdfText(personalInfo.fullName || 'Your Name')}
            </Text>
            <Text
              style={{
                fontSize: sz.jobTitle,
                color: secondary,
                letterSpacing: 0.5,
              }}
            >
              {sanitizePdfText(personalInfo.jobTitle || 'Your Job Title')}
            </Text>
          </View>

          {renderSectionList([
            ...visibleSections
              .filter((s) => ['summary', 'experience', 'projects'].includes(s.id))
              .map((section) => {
                if (section.id === 'summary' && summary) {
                  return (
                    <View key={section.id} style={{ marginBottom: 11 }} wrap={summary.length <= 500}>
                      {MainBadgeHeader('user', 'About Me')}
                      <Text style={[styles.bodyText, { color: secondary }]}>
                        {sanitizePdfText(summary)}
                      </Text>
                    </View>
                  );
                }
                if (section.id === 'experience' && experience.length > 0) {
                  const railStyle = {
                    borderLeftWidth: 1.2,
                    borderLeftColor: hexToRgba(primary, 0.35),
                    marginLeft: 8,
                    paddingLeft: 14,
                  };
                  const renderNavyExpHeader = (exp: (typeof experience)[number], firstBullet: string[]) => (
                    <View wrap={false} style={{ position: 'relative' }}>
                      <View
                        style={{
                          position: 'absolute',
                          left: -17.5,
                          top: 3.5,
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: primary,
                        }}
                      />
                      <View style={styles.rowBetween}>
                        <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                          {sanitizePdfText(exp.jobTitle)}
                        </Text>
                        <Text style={[styles.itemMeta, styles.rowDateRight]}>
                          {formatResumeDate(exp.startDate)} -{' '}
                          {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                        </Text>
                      </View>
                      <Text style={[styles.itemSubtitle, { fontStyle: 'italic', marginBottom: 2.5 }]}>
                        {sanitizePdfText(exp.company)}
                        {exp.location ? ` • ${sanitizePdfText(exp.location)}` : ''}
                      </Text>
                      {exp.description ? (
                        <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                          {sanitizePdfText(exp.description)}
                        </Text>
                      ) : null}
                      {firstBullet.length > 0 ? renderBullets(firstBullet, false) : null}
                    </View>
                  );

                  const firstExp = experience[0];
                  const firstPoints = firstExp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                  const firstHasDesc = Boolean(firstExp.description);
                  const firstFirstBullet = !firstHasDesc && firstPoints.length > 0 ? [firstPoints[0]] : [];
                  const firstRestBullets =
                    !firstHasDesc && firstPoints.length > 1
                      ? firstPoints.slice(1)
                      : firstHasDesc
                      ? firstPoints
                      : [];

                  return (
                    <View key={section.id} style={{ marginBottom: 11 }}>
                      <View wrap={false}>
                        {MainBadgeHeader('briefcase', 'Experience')}
                        <View
                          style={{
                            ...railStyle,
                            marginBottom: firstRestBullets.length === 0 && experience.length > 1 ? 9 : 0,
                          }}
                        >
                          {renderNavyExpHeader(firstExp, firstFirstBullet)}
                        </View>
                      </View>
                      <View style={railStyle}>
                        {firstRestBullets.length > 0 ? (
                          <View style={{ marginBottom: experience.length > 1 ? 9 : 0 }}>
                            {renderBullets(firstRestBullets)}
                          </View>
                        ) : null}
                        {experience.slice(1).map((exp, expIdx) => {
                          const points = exp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                          const hasDesc = Boolean(exp.description);
                          const firstBullet = !hasDesc && points.length > 0 ? [points[0]] : [];
                          const remainingBullets =
                            !hasDesc && points.length > 1 ? points.slice(1) : hasDesc ? points : [];
                          return (
                            <View
                              key={exp.id}
                              style={{
                                marginBottom: expIdx === experience.length - 2 ? 0 : 9,
                              }}
                            >
                              {renderNavyExpHeader(exp, firstBullet)}
                              {remainingBullets.length > 0 ? renderBullets(remainingBullets) : null}
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  );
                }
                if (section.id === 'projects' && projects.length > 0) {
                  return (
                    <View key={section.id} style={{ marginBottom: 11 }}>
                      {projects.map((proj, projIdx) => {
                        const live = normalizeUrl(proj.liveUrl);
                        const git = normalizeUrl(proj.githubUrl);
                        return (
                          <View
                            key={proj.id}
                            style={{
                              marginBottom: projIdx === projects.length - 1 ? 0 : 8,
                            }}
                          >
                            <View wrap={false}>
                              {projIdx === 0 ? MainBadgeHeader('projects', 'Projects') : null}
                              <View style={styles.rowBetween}>
                                <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                                  {sanitizePdfText(proj.title)}
                                </Text>
                                {(proj.startDate || proj.endDate) ? (
                                  <Text style={[styles.itemMeta, styles.rowDateRight]}>
                                    {formatResumeDate(proj.startDate)}
                                    {proj.endDate ? ` - ${formatResumeDate(proj.endDate)}` : ''}
                                  </Text>
                                ) : null}
                              </View>
                              {proj.description ? (
                                <Text style={styles.bodyText}>{sanitizePdfText(proj.description)}</Text>
                              ) : null}
                            </View>
                            {proj.technologies.length > 0 ? (
                              <Text style={[styles.itemMeta, { fontStyle: 'italic' }]}>
                                {proj.technologies.map((t) => sanitizePdfText(t)).join(' • ')}
                              </Text>
                            ) : null}
                            {(live || git) ? (
                              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 }}>
                                {live ? (
                                  <Link src={live} style={[styles.link, { fontSize: sz.meta }]}>
                                    Live Demo
                                  </Link>
                                ) : null}
                                {git ? (
                                  <Link src={git} style={[styles.link, { fontSize: sz.meta }]}>
                                    Source Code
                                  </Link>
                                ) : null}
                              </View>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  );
                }
                return null;
              }),
            ...rightCustom.map((cs) => {
              const pts = cs.type === 'bullets' ? parseBulletPoints(cs.content) : [];
              return (
                <View key={cs.id} style={{ marginBottom: 10 }}>
                  {cs.type === 'bullets' ? (
                    <>
                      <View wrap={false}>
                        {MainBadgeHeader('award', cs.title)}
                        {pts.length > 0 ? renderBullets([pts[0]], false) : null}
                      </View>
                      {pts.length > 1 ? renderBullets(pts.slice(1)) : null}
                    </>
                  ) : (
                    <View wrap={cs.content.length <= 450}>
                      {MainBadgeHeader('award', cs.title)}
                      <Text style={styles.bodyText}>{sanitizePdfText(cs.content)}</Text>
                    </View>
                  )}
                </View>
              );
            }),
          ])}
        </View>
      </View>
    );
  };

  const renderForestBannerSidebar = () => {
    const leftCustom = customSections.filter(
      (cs) => cs.visible && cs.placement === 'left'
    );
    const rightCustom = customSections.filter(
      (cs) => cs.visible && (!cs.placement || cs.placement === 'right')
    );

    const BannerHeading = (title: string) => (
      <View
        style={{
          backgroundColor: softTint,
          paddingVertical: 4,
          paddingHorizontal: 8,
          marginBottom: 8,
        }}
      >
        <Text
          style={{
            color: '#ffffff',
            fontWeight: 700,
            fontSize: sz.sectionTitle - 0.5,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          {sanitizePdfText(title)}
        </Text>
      </View>
    );

    return (
      <View style={{ flexDirection: 'row', width: '100%' }}>
        {/* Left Forest Sidebar (34%) */}
        <View style={{ width: '34%', minWidth: 0 }}>
          {/* Top Tinted Photo Band touching top edge */}
          <View
            style={{
              backgroundColor: softTint,
              marginTop: -32,
              paddingTop: 26,
              paddingBottom: 18,
              paddingHorizontal: 18,
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            {personalInfo.profileImage ? (
              <Image
                src={personalInfo.profileImage}
                style={{
                  width: 96,
                  height: 106,
                  objectFit: 'cover',
                  borderRadius: 2,
                }}
              />
            ) : (
              <View
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 3,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.45)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: 700, fontSize: 24, letterSpacing: 1 }}>
                  {getInitials(personalInfo.fullName)}
                </Text>
              </View>
            )}
          </View>

          <View style={{ paddingHorizontal: 18 }}>
            {/* Contact Information */}
            <View style={{ marginBottom: 16 }} wrap={false}>
              <Text
                style={{
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: sz.sectionTitle - 0.5,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                Contact Information
              </Text>
              <View style={{ gap: 6 }}>
                {personalInfo.phone ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PdfIcon name="phone" color="#ffffff" size={8.5} />
                    <Text style={{ color: '#f1f5f9', fontSize: sz.meta, flex: 1, minWidth: 0 }}>
                      {sanitizePdfText(personalInfo.phone)}
                    </Text>
                  </View>
                ) : null}
                {personalInfo.email ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PdfIcon name="mail" color="#ffffff" size={8.5} />
                    <Link
                      src={`mailto:${personalInfo.email.trim()}`}
                      style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none', flex: 1, minWidth: 0 }}
                    >
                      {sanitizePdfText(personalInfo.email)}
                    </Link>
                  </View>
                ) : null}
                {(normalizeUrl(personalInfo.linkedin) || normalizeUrl(personalInfo.website) || normalizeUrl(personalInfo.github)) ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PdfIcon name="globe" color="#ffffff" size={8.5} />
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, flex: 1, minWidth: 0 }}>
                      {normalizeUrl(personalInfo.linkedin) ? (
                        <Link
                          src={normalizeUrl(personalInfo.linkedin)!}
                          style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                        >
                          LinkedIn
                        </Link>
                      ) : null}
                      {normalizeUrl(personalInfo.website) ? (
                        <Link
                          src={normalizeUrl(personalInfo.website)!}
                          style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                        >
                          Portfolio
                        </Link>
                      ) : null}
                      {normalizeUrl(personalInfo.github) ? (
                        <Link
                          src={normalizeUrl(personalInfo.github)!}
                          style={{ color: '#f1f5f9', fontSize: sz.meta, textDecoration: 'none' }}
                        >
                          GitHub
                        </Link>
                      ) : null}
                    </View>
                  </View>
                ) : null}
                {personalInfo.location ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <PdfIcon name="mapPin" color="#ffffff" size={8.5} />
                    <Text style={{ color: '#f1f5f9', fontSize: sz.meta, flex: 1, minWidth: 0 }}>
                      {sanitizePdfText(personalInfo.location)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Key Skills & Left Custom */}
            {renderSectionList([
              sections.find((s) => s.id === 'skills')?.visible !== false && hasSkills ? (
                <View key="skills-left" style={{ marginBottom: 12 }}>
                  {skills.mode === 'simple' ? (
                    <>
                      {skills.simple.length > 0 ? (
                        <View wrap={false}>
                          <Text
                            style={{
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: sz.sectionTitle - 0.5,
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              marginBottom: 8,
                            }}
                          >
                            Key Skills
                          </Text>
                          <Text style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 3 }}>
                            • {sanitizePdfText(skills.simple[0])}
                          </Text>
                        </View>
                      ) : null}
                      {skills.simple.slice(1).map((skill, idx) => (
                        <Text
                          key={`${skill}-${idx}`}
                          style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 3 }}
                        >
                          • {sanitizePdfText(skill)}
                        </Text>
                      ))}
                    </>
                  ) : (
                    skills.categorized.map((cat, catIdx) => (
                      <View key={cat.id} wrap={false} style={{ marginBottom: 6 }}>
                        {catIdx === 0 ? (
                          <Text
                            style={{
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: sz.sectionTitle - 0.5,
                              textTransform: 'uppercase',
                              letterSpacing: 0.5,
                              marginBottom: 8,
                            }}
                          >
                            Key Skills
                          </Text>
                        ) : null}
                        <Text style={{ color: '#ffffff', fontWeight: 700, fontSize: sz.meta }}>
                          {sanitizePdfText(cat.name)}
                        </Text>
                        {cat.skills.map((skill, idx) => (
                          <Text
                            key={`${skill}-${idx}`}
                            style={{ color: '#e2e8f0', fontSize: sz.meta - 0.2, marginBottom: 1.5 }}
                          >
                            • {sanitizePdfText(skill)}
                          </Text>
                        ))}
                      </View>
                    ))
                  )}
                </View>
              ) : null,
              ...leftCustom.map((cs) => {
                const pts = cs.type === 'bullets' ? parseBulletPoints(cs.content) : [];
                const customTitle = (
                  <Text
                    style={{
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: sz.sectionTitle - 0.5,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      marginBottom: 6,
                    }}
                  >
                    {sanitizePdfText(cs.title)}
                  </Text>
                );
                return (
                  <View key={cs.id} style={{ marginBottom: 12 }}>
                    {cs.type === 'bullets' ? (
                      <>
                        <View wrap={false}>
                          {customTitle}
                          {pts.length > 0 ? (
                            <Text style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5 }}>
                              • {sanitizePdfText(pts[0])}
                            </Text>
                          ) : null}
                        </View>
                        {pts.slice(1).map((pt, idx) => (
                          <Text
                            key={idx}
                            style={{ color: '#f1f5f9', fontSize: sz.meta, marginBottom: 2.5 }}
                          >
                            • {sanitizePdfText(pt)}
                          </Text>
                        ))}
                      </>
                    ) : (
                      <View wrap={cs.content.length <= 400}>
                        {customTitle}
                        <Text style={{ color: '#f1f5f9', fontSize: sz.meta, lineHeight: 1.35 }}>
                          {sanitizePdfText(cs.content)}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              }),
            ])}
          </View>
        </View>

        {/* Right White Column (66%) */}
        <View style={{ width: '66%', minWidth: 0, paddingHorizontal: 24, paddingTop: 2 }}>
          <View style={{ alignItems: 'center', marginBottom: 14 }}>
            <Text
              style={{
                fontWeight: 700,
                fontSize: sz.name + 3,
                lineHeight: 1.15,
                color: textColor,
                textAlign: 'center',
                marginBottom: 2,
              }}
            >
              {sanitizePdfText(personalInfo.fullName || 'Your Name')}
            </Text>
            {personalInfo.jobTitle ? (
              <Text
                style={{
                  fontSize: sz.subHeading,
                  color: primary,
                  fontWeight: 600,
                  marginBottom: 4,
                  textAlign: 'center',
                }}
              >
                {sanitizePdfText(personalInfo.jobTitle)}
              </Text>
            ) : null}
            {sections.find((s) => s.id === 'summary')?.visible !== false && summary ? (
              <Text
                style={{
                  fontSize: sz.meta,
                  lineHeight: 1.4,
                  color: secondary,
                  textAlign: 'center',
                }}
              >
                {sanitizePdfText(summary)}
              </Text>
            ) : null}
          </View>

          {renderSectionList([
            ...visibleSections
              .filter((s) => ['experience', 'education', 'projects'].includes(s.id))
              .map((section) => {
                if (section.id === 'experience' && experience.length > 0) {
                  return (
                    <View key={section.id} style={{ marginBottom: 10 }}>
                      {experience.map((exp, expIdx) => {
                        const points = exp.bulletPoints.map((p) => p.trim()).filter(Boolean);
                        const hasDesc = Boolean(exp.description);
                        const firstBullet = !hasDesc && points.length > 0 ? [points[0]] : [];
                        const remainingBullets =
                          !hasDesc && points.length > 1 ? points.slice(1) : hasDesc ? points : [];
                        return (
                          <View
                            key={exp.id}
                            style={{
                              marginBottom: expIdx === experience.length - 1 ? 0 : 8,
                              paddingHorizontal: 2,
                            }}
                          >
                            <View wrap={false}>
                              {expIdx === 0 ? BannerHeading('Professional Experience') : null}
                              <Text style={styles.itemMeta}>
                                {formatResumeDate(exp.startDate)} -{' '}
                                {exp.current ? 'Present' : formatResumeDate(exp.endDate)}
                              </Text>
                              <Text style={{ fontSize: sz.subHeading, marginBottom: 2.5 }}>
                                <Text style={{ fontWeight: 700 }}>{sanitizePdfText(exp.jobTitle)}</Text>
                                {exp.company ? ` | ${sanitizePdfText(exp.company)}` : ''}
                                {exp.location ? `, ${sanitizePdfText(exp.location)}` : ''}
                              </Text>
                              {exp.description ? (
                                <Text style={[styles.bodyText, { marginBottom: 2 }]}>
                                  {sanitizePdfText(exp.description)}
                                </Text>
                              ) : null}
                              {firstBullet.length > 0 ? renderBullets(firstBullet, false) : null}
                            </View>
                            {remainingBullets.length > 0 ? renderBullets(remainingBullets) : null}
                          </View>
                        );
                      })}
                    </View>
                  );
                }
                if (section.id === 'education' && education.length > 0) {
                  return (
                    <View key={section.id} style={{ marginBottom: 10 }}>
                      {education.map((edu, eduIdx) => (
                        <View
                          key={edu.id}
                          wrap={false}
                          style={{
                            marginBottom: eduIdx === education.length - 1 ? 0 : 6,
                            paddingHorizontal: 2,
                          }}
                        >
                          {eduIdx === 0 ? BannerHeading('Education') : null}
                          <Text style={styles.itemTitle}>{sanitizePdfText(edu.degree)}</Text>
                          <Text style={styles.itemMeta}>
                            {sanitizePdfText(edu.institution)}
                            {edu.location ? `, ${sanitizePdfText(edu.location)}` : ''} |{' '}
                            {sanitizePdfText(edu.graduationYear)}
                            {edu.gpa ? ` • GPA: ${sanitizePdfText(edu.gpa)}` : ''}
                          </Text>
                          {edu.honors ? (
                            <Text style={[styles.itemMeta, { fontStyle: 'italic' }]}>
                              {sanitizePdfText(edu.honors)}
                            </Text>
                          ) : null}
                        </View>
                      ))}
                    </View>
                  );
                }
                if (section.id === 'projects' && projects.length > 0) {
                  return (
                    <View key={section.id} style={{ marginBottom: 10 }}>
                      {projects.map((proj, projIdx) => {
                        const live = normalizeUrl(proj.liveUrl);
                        const git = normalizeUrl(proj.githubUrl);
                        return (
                          <View
                            key={proj.id}
                            style={{
                              marginBottom: projIdx === projects.length - 1 ? 0 : 8,
                              paddingHorizontal: 2,
                            }}
                          >
                            <View wrap={false}>
                              {projIdx === 0 ? BannerHeading('Projects') : null}
                              <View style={styles.rowBetween}>
                                <Text style={[styles.itemTitle, styles.rowTitleLeft]}>
                                  {sanitizePdfText(proj.title)}
                                </Text>
                                {(proj.startDate || proj.endDate) ? (
                                  <Text style={[styles.itemMeta, styles.rowDateRight]}>
                                    {formatResumeDate(proj.startDate)}
                                    {proj.endDate ? ` - ${formatResumeDate(proj.endDate)}` : ''}
                                  </Text>
                                ) : null}
                              </View>
                              {proj.description ? (
                                <Text style={styles.bodyText}>{sanitizePdfText(proj.description)}</Text>
                              ) : null}
                            </View>
                            {proj.technologies.length > 0 ? (
                              <Text style={[styles.itemMeta, { fontStyle: 'italic' }]}>
                                Technologies: {proj.technologies.map((t) => sanitizePdfText(t)).join(', ')}
                              </Text>
                            ) : null}
                            {(live || git) ? (
                              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 }}>
                                {live ? (
                                  <Link src={live} style={[styles.link, { fontSize: sz.meta }]}>
                                    Live Demo
                                  </Link>
                                ) : null}
                                {git ? (
                                  <Link src={git} style={[styles.link, { fontSize: sz.meta }]}>
                                    Source Code
                                  </Link>
                                ) : null}
                              </View>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  );
                }
                return null;
              }),
            ...rightCustom.map((cs) => {
              const pts = cs.type === 'bullets' ? parseBulletPoints(cs.content) : [];
              return (
                <View key={cs.id} style={{ marginBottom: 10 }}>
                  {cs.type === 'bullets' ? (
                    <>
                      <View wrap={false}>
                        {BannerHeading(cs.title)}
                        <View style={{ paddingHorizontal: 2 }}>
                          {pts.length > 0 ? renderBullets([pts[0]], false) : null}
                        </View>
                      </View>
                      {pts.length > 1 ? (
                        <View style={{ paddingHorizontal: 2 }}>{renderBullets(pts.slice(1))}</View>
                      ) : null}
                    </>
                  ) : (
                    <View wrap={cs.content.length <= 450}>
                      {BannerHeading(cs.title)}
                      <View style={{ paddingHorizontal: 2 }}>
                        <Text style={styles.bodyText}>{sanitizePdfText(cs.content)}</Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            }),
          ])}
        </View>
      </View>
    );
  };

  const renderBody = () => {
    switch (template) {
      case 'jake-classic':
        return renderJakeClassic();
      case 'harvard-executive':
        return renderHarvardExecutive();
      case 'modern-minimal':
        return renderSingleColumn('modern-minimal');
      case 'business-professional':
        return renderSingleColumn('business-professional');
      case 'elegant-timeline':
        return renderSingleColumn('elegant-timeline');
      case 'tech-sidebar':
        return renderExecutiveNavySidebar();
      case 'creative-modern':
        return renderForestBannerSidebar();
      default:
        return renderJakeClassic();
    }
  };

  return (
    <Document
      title={`${sanitizePdfText(personalInfo.fullName || 'Resume')} - Resume`}
      author={sanitizePdfText(personalInfo.fullName || 'Resumify')}
      creator="Resumify — Professional Resume & CV Studio"
    >
      <Page size={pageFormat === 'a4' ? 'A4' : 'LETTER'} style={styles.page}>
        {isFullBleed ? (
          <View
            fixed
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: '34%',
              backgroundColor: primary,
            }}
          />
        ) : null}
        {renderBody()}
        <Text
          fixed
          style={[
            styles.pageFooter,
            isFullBleed ? { right: 24 } : {},
          ]}
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `Page ${pageNumber} of ${totalPages}` : ''
          }
        />
      </Page>
    </Document>
  );
};
