import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Github,
  Link2,
  Linkedin,
  Mail,
  MapPin,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import '../styles/professional.css';
import { PixelBanner } from './PixelBanner';
import { useApp } from './AppContext';
import { type Lang, proPath, villagePath } from '../data/i18n';
import {
  ABOUT,
  FEATURED_PROJECTS,
  type FeaturedProject,
  getLinkHref,
  getOrderedProjects,
  getProjectImage,
  getText,
  MEDIA,
  MORE_PROJECTS,
  PRO_UI,
  PROFILE,
  SKILLS,
  STORE_APPS,
} from '../data/portfolioData';

const THEME_KEY = 'pro-theme';

const parseProPath = (pathname: string): { lang: Lang; slug: string | null } => {
  const clean = pathname.replace(/\/+$/, '');
  const m = clean.match(/^\/professional(\/en)?(?:\/projects\/([a-z0-9-]+))?$/);
  const lang: Lang = /^\/professional\/en(\/|$)/.test(clean) ? 'en' : 'tr';
  const slug = m?.[2] && FEATURED_PROJECTS.some((p) => p.slug === m[2]) ? m[2] : null;
  return { lang, slug };
};

const switchProPath = (lang: Lang, slug: string | null) => {
  const next = lang === 'en' ? 'tr' : 'en';
  return slug ? `${proPath(next)}/projects/${slug}` : proPath(next);
};

export const getProMeta = (lang: Lang, slug: string | null) => {
  const proj = slug ? FEATURED_PROJECTS.find((p) => p.slug === slug) : undefined;
  return proj
    ? { title: `${proj.name}: ${proj.kind[lang]} | Özgür Güler` }
    : { title: `Özgür Güler | ${PROFILE.role[lang]}` };
};

const MarkedSpan: React.FC<{ children: React.ReactNode; delay?: string }> = ({
  children,
  delay,
}) => (
  <span className="pro-marked">
    <span>{children}</span>
    <svg
      className="pro-mark"
      viewBox="0 0 200 18"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={delay ? ({ '--rd': delay } as React.CSSProperties) : undefined}
    >
      <path pathLength={1} d="M5 11 C 54 4, 118 3, 196 8" />
      <path pathLength={1} d="M16 16 C 68 11, 134 10, 188 13" />
    </svg>
  </span>
);

const ProEyebrow: React.FC<{ n: string; children: React.ReactNode }> = ({ n, children }) => (
  <p className="pro-eyebrow">
    <b>{n}</b>
    <i>/</i>
    {children}
  </p>
);

const NoteArrow: React.FC = () => (
  <svg className="pro-note-arrow" viewBox="0 0 110 76" aria-hidden="true">
    <path d="M7 11 C 44 5, 84 21, 97 60" />
    <path d="M82 50 L99 66 L101 44" />
  </svg>
);

const LinkKindIcon: React.FC<{ kind?: string }> = ({ kind }) =>
  kind === 'github' ? (
    <Github size={15} aria-hidden="true" />
  ) : kind === 'store' ? (
    <Smartphone size={15} aria-hidden="true" />
  ) : (
    <ExternalLink size={15} aria-hidden="true" />
  );

const ExtLink: React.FC<{
  href: string;
  className?: string;
  newTabLabel: string;
  children: React.ReactNode;
}> = ({ href, className, newTabLabel, children }) => (
  <a href={href} className={className} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="pro-sr"> {newTabLabel}</span>
  </a>
);

const ProjectArticle: React.FC<{
  project: FeaturedProject;
  lang: Lang;
  active: boolean;
  onCopy: (p: FeaturedProject) => void;
}> = ({ project, lang, active, onCopy }) => {
  const t = PRO_UI[lang];
  const [open, setOpen] = useState(active);
  const storyId = `${project.slug}-story`;
  const imgBase = getProjectImage(project, lang);

  return (
    <article
      id={project.slug}
      className={`pro-project${active ? ' is-active' : ''}${open ? ' is-open' : ''}`}
      aria-labelledby={`${project.slug}-title`}
    >
      <div className="pro-project-media" style={{ background: project.image.bg }}>
        <img
          src={`${imgBase}.webp`}
          srcSet={`${imgBase}-720.webp 720w, ${imgBase}.webp 1200w`}
          sizes="(min-width: 900px) 520px, 100vw"
          width={1200}
          height={750}
          alt={project.image.alt[lang]}
          loading={active ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>

      <div className="pro-project-body">
        <div className="pro-project-title">
          {project.icon && (
            <img
              className="pro-app-icon"
              src={project.icon}
              width={40}
              height={40}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <div>
            <h3 id={`${project.slug}-title`}>{project.name}</h3>
            <p className="pro-project-meta">
              <span className="pro-kind">{project.kind[lang]}</span>
              <span className="pro-status">{project.status[lang]}</span>
            </p>
          </div>
          <button
            type="button"
            className="pro-copy"
            onClick={() => onCopy(project)}
            title={t.copyLink}
          >
            <Link2 size={15} aria-hidden="true" />
            <span className="pro-copy-label">{t.copyLink}</span>
            <span className="pro-sr"> ({project.name})</span>
          </button>
        </div>

        <p className="pro-project-summary">{project.summary[lang]}</p>

        <ul className="pro-project-links">
          {project.links.map((l) => (
            <li key={l.href}>
              <ExtLink href={getLinkHref(l, lang)} newTabLabel={t.newTab}>
                <LinkKindIcon kind={l.kind} />
                {getText(l.label, lang)}
              </ExtLink>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="pro-details-toggle"
          aria-expanded={open}
          aria-controls={storyId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? t.hideDetails : t.details}
          <ChevronDown size={16} aria-hidden="true" />
        </button>

        <dl className="pro-story" id={storyId}>
          <div>
            <dt>{t.goal}</dt>
            <dd>{project.goal[lang]}</dd>
          </div>
          <div>
            <dt>{t.built}</dt>
            <dd>
              <ul className="pro-built">
                {project.built[lang].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt>{t.result}</dt>
            <dd>{project.result[lang]}</dd>
          </div>
          <div>
            <dt>{t.stack}</dt>
            <dd className="pro-stack">{project.stack.join(' · ')}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
};

export const ProfessionalPage: React.FC<{
  mode: 'page' | 'overlay';
  path?: string;
  onBackToVillage?: () => void;
}> = ({ mode, path, onBackToVillage }) => {
  const { setLang } = useApp();
  const initialPath = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/professional');
  const parsed = parseProPath(initialPath);
  const lang = parsed.lang;
  const activeSlug = parsed.slug;
  const t = PRO_UI[lang];

  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);
  const [toast, setToast] = useState('');
  const [activeNav, setActiveNav] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const progressRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      // ignore
    }
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
      setTheme(saved);
    } else {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
  }, []);

  useEffect(() => {
    const targetId =
      activeSlug ?? (window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : null);
    if (!targetId) return;
    const el = document.getElementById(targetId);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [activeSlug]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const container = rootRef.current?.closest('.pro-overlay') ?? null;
    const scrollTarget = container ?? window;
    let raf = 0;
    const updateProgress = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = (container as HTMLElement | null) ?? document.documentElement;
        const max = el.scrollHeight - el.clientHeight;
        progressRef.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, el.scrollTop / max) : 0));
      });
    };
    updateProgress();
    scrollTarget.addEventListener('scroll', updateProgress, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActiveNav(hit.target.id);
      },
      { root: container as Element | null, rootMargin: '-38% 0px -55% 0px' },
    );

    for (const id of ['projects', 'skills', 'about', 'contact']) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(raf);
      scrollTarget.removeEventListener('scroll', updateProgress);
      observer.disconnect();
    };
  }, [lang]);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
    setTheme(next);
  }, [theme]);

  const copyLink = async (proj: FeaturedProject) => {
    const url = `${window.location.origin}${proPath(lang)}/projects/${proj.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast(t.copied(proj.name));
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(''), 2200);
    } catch {
      window.prompt(t.linkPrompt, url);
    }
  };

  const delayStyle = (sec: number) => ({ '--rd': `${sec}s` }) as React.CSSProperties;
  const roleParts = PROFILE.role[lang].split(' ');
  const roleLast = roleParts[roleParts.length - 1];
  const roleRest = roleParts.slice(0, -1).join(' ') + (roleParts.length > 1 ? ' ' : '');
  const otherLang: Lang = lang === 'en' ? 'tr' : 'en';
  const backHandler = mode === 'overlay' ? onBackToVillage : undefined;

  const handleLangSwitch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const nextUrl = switchProPath(lang, activeSlug);
    window.history.pushState({ pro: true }, '', nextUrl);
    window.dispatchEvent(new PopStateEvent('popstate', { state: { pro: true } }));
    setLang(otherLang);
  };

  return (
    <div className="pro" lang={lang} ref={rootRef}>
      <a className="pro-skip" href="#main">
        {t.skip}
      </a>
      <PixelBanner className="pro-banner" />

      <header className="pro-header">
        <div className="pro-progress" ref={progressRef} aria-hidden="true" />
        <div className="pro-container pro-header-inner">
          <a className="pro-brand" href="#main" aria-label={`${PROFILE.name}, ${t.toTop}`}>
            <img src={PROFILE.avatar} width={30} height={30} alt="" />
            <span className="pro-brand-name">{PROFILE.name}</span>
          </a>

          <nav className="pro-nav" aria-label={t.navLabel}>
            {(['projects', 'skills', 'about', 'contact'] as const).map((sec) => (
              <a
                key={sec}
                href={`#${sec}`}
                aria-current={activeNav === sec ? 'true' : undefined}
              >
                {t.nav[sec]}
              </a>
            ))}
          </nav>

          <div className="pro-header-actions">
            <div className="pro-langs" role="group" aria-label="Dil / Language">
              {(['tr', 'en'] as const).map((code) =>
                code === lang ? (
                  <span key={code} className="is-current" aria-current="true">
                    {code.toUpperCase()}
                  </span>
                ) : (
                  <a
                    key={code}
                    href={switchProPath(lang, activeSlug)}
                    hrefLang={otherLang}
                    lang={otherLang}
                    aria-label={t.langSwitchAria}
                    onClick={handleLangSwitch}
                  >
                    {code.toUpperCase()}
                  </a>
                ),
              )}
            </div>

            <button
              type="button"
              className="pro-icon-btn pro-theme-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
              title={theme === 'dark' ? t.themeToLight : t.themeToDark}
            >
              {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>

            <a
              href={villagePath(lang)}
              className="pro-village-btn"
              aria-label={t.villageAria}
              onClick={(e) => {
                if (backHandler) {
                  e.preventDefault();
                  backHandler();
                }
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span className="pro-village-label">{t.village}</span>
              <span className="pro-village-short" aria-hidden="true">
                {t.villageShort}
              </span>
            </a>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="pro-hero" aria-labelledby="pro-name">
          <div className="pro-container">
            <div className="pro-hero-grid">
              <img
                className="pro-avatar pro-rise"
                src={PROFILE.avatar}
                width={132}
                height={132}
                alt=""
                fetchPriority="high"
              />
              <div className="pro-hero-head pro-rise" style={delayStyle(0.07)}>
                <h1 id="pro-name">{PROFILE.name}</h1>
                <p className="pro-role">
                  <span>
                    {roleRest}
                    <MarkedSpan delay="0.2s">{roleLast}</MarkedSpan>
                  </span>
                  <span className="pro-location">
                    <MapPin size={15} aria-hidden="true" />
                    {PROFILE.location[lang]}
                  </span>
                </p>
              </div>

              <div className="pro-hero-body">
                {PROFILE.intro[lang].map((line, i) => (
                  <p key={line} className="pro-intro pro-rise" style={delayStyle(0.14 + i * 0.05)}>
                    {line}
                  </p>
                ))}

                <div className="pro-cta pro-rise" style={delayStyle(0.26)}>
                  <a className="pro-btn pro-btn-primary" href="#projects">
                    {t.seeProjects} <ArrowDown size={17} aria-hidden="true" />
                  </a>
                  <span className="pro-cv-group">
                    <span className="pro-cv-row">
                      <a className="pro-btn" href={PROFILE.cv[lang]} target="_blank" rel="noopener">
                        <FileText size={17} aria-hidden="true" /> {t.cv}
                      </a>
                      <a
                        className="pro-btn pro-btn-icon"
                        href={PROFILE.cv[lang]}
                        download
                        aria-label={t.cvDownload}
                        title={t.cvDownload}
                      >
                        <Download size={17} aria-hidden="true" />
                      </a>
                    </span>
                    <span className="pro-cv-note">
                      <NoteArrow />
                      <span className="pro-note">{t.heroNote}</span>
                    </span>
                  </span>
                </div>

                <ul className="pro-links pro-rise" style={delayStyle(0.38)}>
                  <li>
                    <ExtLink href={PROFILE.links.github} newTabLabel={t.newTab}>
                      <Github size={16} aria-hidden="true" /> GitHub
                    </ExtLink>
                  </li>
                  <li>
                    <ExtLink href={PROFILE.links.linkedin} newTabLabel={t.newTab}>
                      <Linkedin size={16} aria-hidden="true" /> LinkedIn
                    </ExtLink>
                  </li>
                  <li>
                    <a href={`mailto:${PROFILE.email}`}>
                      <Mail size={16} aria-hidden="true" /> {t.email}
                    </a>
                  </li>
                  <li>
                    <a
                      href={villagePath(lang)}
                      className="pro-link-village"
                      aria-label={t.villageAria}
                      onClick={(e) => {
                        if (backHandler) {
                          e.preventDefault();
                          backHandler();
                        }
                      }}
                    >
                      {t.exploreVillage}
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pro-stores pro-rise" style={delayStyle(0.45)}>
              <h2 className="pro-label">{t.storesTitle}</h2>
              <ul>
                {STORE_APPS.map((app) => {
                  const inner = (
                    <>
                      <img
                        className="pro-app-icon"
                        src={app.icon}
                        width={36}
                        height={36}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <span>
                        <strong>{app.name}</strong>
                        <small>{app.note[lang]}</small>
                      </span>
                    </>
                  );
                  return (
                    <li key={app.name}>
                      {app.href.startsWith('#') ? (
                        <a href={app.href}>{inner}</a>
                      ) : (
                        <ExtLink href={app.href} newTabLabel={t.newTab}>
                          {inner}
                        </ExtLink>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <hr className="pro-rule" />

        <section id="projects" className="pro-section pro-in" aria-labelledby="projects-title">
          <div className="pro-container">
            <ProEyebrow n="01">{t.eyebrows.projects}</ProEyebrow>
            <h2 id="projects-title">{t.projectsTitle}</h2>
            <p className="pro-section-sub">{t.projectsSub}</p>

            <div className="pro-projects">
              {getOrderedProjects(lang).map((proj) => (
                <ProjectArticle
                  key={proj.slug}
                  project={proj}
                  lang={lang}
                  active={proj.slug === activeSlug}
                  onCopy={copyLink}
                />
              ))}
            </div>

            <h3 className="pro-subhead">{t.moreTitle}</h3>
            <ul className="pro-more">
              {MORE_PROJECTS.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <p>{item.text[lang]}</p>
                  <p className="pro-more-links">
                    {item.links.map((l, idx) => (
                      <React.Fragment key={l.href}>
                        {idx > 0 && ' · '}
                        <ExtLink href={l.href} newTabLabel={t.newTab}>
                          {getText(l.label, lang)}
                        </ExtLink>
                      </React.Fragment>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <hr className="pro-rule" />

        <section id="skills" className="pro-section pro-in" aria-labelledby="skills-title">
          <div className="pro-container">
            <ProEyebrow n="02">{t.eyebrows.skills}</ProEyebrow>
            <h2 id="skills-title">{t.skillsTitle}</h2>
            <p className="pro-section-sub">{t.skillsSub}</p>
            <dl className="pro-skills">
              {SKILLS.map((group) => (
                <div key={group.title} className="pro-in">
                  <dt>{group.title}</dt>
                  <dd>
                    <ul className="pro-chips">
                      {group.primary.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    {group.also && (
                      <p className="pro-skill-also">
                        {t.alsoLabel}: {group.also[lang]}
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <hr className="pro-rule" />

        <section id="about" className="pro-section pro-in" aria-labelledby="about-title">
          <div className="pro-container pro-prose">
            <ProEyebrow n="03">{t.eyebrows.about}</ProEyebrow>
            <h2 id="about-title">{t.aboutTitle}</h2>
            {ABOUT[lang].map((p) => (
              <p key={p}>{p}</p>
            ))}

            <h3 className="pro-subhead">{t.mediaTitle}</h3>
            <p>{MEDIA.intro[lang]}</p>
            <ul className="pro-media">
              {MEDIA.items.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>: {item.text[lang]}
                  <span className="pro-media-links">
                    {item.links.map((l) => (
                      <ExtLink key={l.href} href={l.href} newTabLabel={t.newTab}>
                        {l.label}
                      </ExtLink>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <hr className="pro-rule" />

        <section id="contact" className="pro-section pro-in" aria-labelledby="contact-title">
          <div className="pro-container pro-contact">
            <div>
              <ProEyebrow n="04">{t.eyebrows.contact}</ProEyebrow>
              <h2 id="contact-title">{t.contactTitle}</h2>
              <p className="pro-section-sub">{t.contactText}</p>
              <a className="pro-mail" href={`mailto:${PROFILE.email}`}>
                {PROFILE.email}
              </a>
              <ul className="pro-contact-list">
                <li>
                  <ExtLink href={PROFILE.links.linkedin} newTabLabel={t.newTab}>
                    <Linkedin size={16} aria-hidden="true" /> LinkedIn
                  </ExtLink>
                </li>
                <li>
                  <ExtLink href={PROFILE.links.github} newTabLabel={t.newTab}>
                    <Github size={16} aria-hidden="true" /> GitHub
                  </ExtLink>
                </li>
                <li>
                  <ExtLink href={PROFILE.links.x} newTabLabel={t.newTab}>
                    X (@ozguramdin)
                  </ExtLink>
                </li>
                <li>
                  <a href={PROFILE.cv.tr} target="_blank" rel="noopener" hrefLang="tr">
                    <FileText size={16} aria-hidden="true" /> {t.cvTr}
                  </a>
                </li>
                <li>
                  <a href={PROFILE.cv.en} target="_blank" rel="noopener" hrefLang="en">
                    <FileText size={16} aria-hidden="true" /> {t.cvEn}
                  </a>
                </li>
              </ul>
            </div>

            <aside className="pro-village-card" aria-label={t.village}>
              <p className="pro-village-title">{t.village}</p>
              <p>{t.villageNote}</p>
              <a
                href={villagePath(lang)}
                className="pro-village-btn"
                aria-label={t.villageAria}
                onClick={(e) => {
                  if (backHandler) {
                    e.preventDefault();
                    backHandler();
                  }
                }}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                <span>{t.villageCta}</span>
              </a>
            </aside>
          </div>
        </section>
      </main>

      <footer className="pro-footer">
        <div className="pro-container pro-footer-inner">
          <span className="pro-sign">{t.signOff} — Özgür</span>
          <span>
            © {new Date().getFullYear()} Özgür Güler ·{' '}
            <a
              href="https://cupnooble.itch.io/sprout-lands-asset-pack"
              target="_blank"
              rel="noopener noreferrer"
              className="pro-credit"
            >
              {t.credit}
            </a>
          </span>
          <button type="button" className="pro-footer-theme" onClick={toggleTheme}>
            {theme === 'dark' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Moon size={15} aria-hidden="true" />
            )}
            {theme === 'dark' ? t.themeToLight : t.themeToDark}
          </button>
        </div>
      </footer>

      <div aria-live="polite" role="status">
        {toast && <div className="pro-toast">{toast}</div>}
      </div>
    </div>
  );
};
