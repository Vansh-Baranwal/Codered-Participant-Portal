import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Briefcase, ExternalLink, Github, Smartphone, X } from 'lucide-react';
import { useApp } from './AppContext';
import { type Lang, proPath, translations, ViewState } from '../data/i18n';
import {
  getLinkHref,
  getOrderedProjects,
  getProjectImage,
  getText,
  MORE_PROJECTS,
  type ProjectLink,
} from '../data/portfolioData';
import {
  CountUp,
  Eyebrow,
  HandDrawnSvg,
  InteriorShell,
  PAPER_CARD_CLASS,
  ScrollReveal,
} from './PixelDrawings';

type Category = 'all' | 'mobile' | 'web' | 'ai';

interface CardProject {
  id: string;
  name: string;
  categories: Category[];
  summary: { tr: string; en: string };
  status: { tr: string; en: string };
  image: { src: string; bg: string };
  icon?: string;
  metric?: { tr: string; en: string };
  stack?: string[];
  details?: {
    goal: { tr: string; en: string };
    built: { tr: string[]; en: string[] };
    result: { tr: string; en: string };
  };
  links: Array<{ label: string | { tr: string; en: string }; href: string; kind?: string }>;
  proSlug?: string;
}

const SLUG_CATEGORIES: Record<string, Category[]> = {
  cografist: ['mobile', 'web'],
  ahenk: ['ai', 'web'],
  'galaktik-uzay': ['web', 'ai'],
  donerci: ['mobile'],
  'print-fast': ['mobile'],
  'ofile-opaste': ['web', 'ai'],
  'whisper-web-scribe': ['web', 'ai'],
};

const getMore = (name: string) => MORE_PROJECTS.find((p) => p.name === name)!;

const LIVE_STATUS = { tr: 'Canlı', en: 'Live' };
const DARK_BG = '#262b44';

const EXTRA_PROJECTS: CardProject[] = [
  {
    id: 'wtf-yapay-zeka',
    name: 'WTF Yapay Zekâ',
    categories: ['mobile', 'web', 'ai'],
    summary: getMore('WTF Yapay Zekâ').text,
    status: { tr: 'Google Play · Web', en: 'Google Play · Web' },
    image: { src: '/pro/img/v-wtf', bg: DARK_BG },
    icon: '/pro/img/wtf-icon.webp',
    metric: { tr: '50.000+ indirme', en: '50,000+ downloads' },
    links: getMore('WTF Yapay Zekâ').links.map((l) => ({
      ...l,
      kind: l.href.includes('play.google') ? 'store' : 'live',
    })),
  },
  {
    id: 'llm-eval',
    name: 'LLM Evaluation Toolkit',
    categories: ['ai'],
    summary: getMore('LLM Evaluation Toolkit').text,
    status: { tr: 'Açık kaynak', en: 'Open source' },
    image: { src: '/pro/img/v-llmeval', bg: DARK_BG },
    links: getMore('LLM Evaluation Toolkit').links.map((l) => ({
      ...l,
      kind: l.href.includes('github') ? 'github' : 'live',
    })),
  },
  {
    id: 'onopo-ivricambi',
    name: 'ONOPO Store · Ivricambi',
    categories: ['web'],
    summary: getMore('ONOPO Store · Ivricambi').text,
    status: { tr: 'Müşteri projesi', en: 'Client work' },
    image: { src: '/pro/img/v-onopo', bg: DARK_BG },
    links: getMore('ONOPO Store · Ivricambi').links.map((l) => ({ ...l, kind: 'live' })),
  },
  {
    id: 'birlikte-izle',
    name: 'Birlikte İzle',
    categories: ['web'],
    summary: getMore('Birlikte İzle').text,
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-birlikteizle', bg: DARK_BG },
    links: getMore('Birlikte İzle').links.map((l) => ({ ...l, kind: 'live' })),
  },
  {
    id: 'foodlens',
    name: 'FoodLens',
    categories: ['web'],
    summary: getMore('FoodLens').text,
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-foodlens', bg: DARK_BG },
    links: getMore('FoodLens').links.map((l) => ({ ...l, kind: 'live' })),
  },
  {
    id: 'yatirim',
    name: 'Yatırım Zaman Makinesi',
    categories: ['web'],
    summary: getMore('Yatırım Zaman Makinesi').text,
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-yatirim', bg: DARK_BG },
    links: getMore('Yatırım Zaman Makinesi').links.map((l) => ({ ...l, kind: 'live' })),
  },
  {
    id: 'vsco-tr',
    name: 'VSCO TR',
    categories: ['web'],
    summary: {
      tr: 'Fotoğraf paylaşım topluluğu; ücretsiz bir VSCO alternatifi.',
      en: 'A photo-sharing community; a free VSCO alternative.',
    },
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-vscotr', bg: DARK_BG },
    links: [{ label: 'vscotr.vercel.app', href: 'https://vscotr.vercel.app/', kind: 'live' }],
  },
  {
    id: 'dosya-paylas',
    name: 'Dosya Paylaş',
    categories: ['web'],
    summary: {
      tr: 'Üyelik ve reklam olmadan dosya paylaşımı.',
      en: 'File sharing without sign-up or ads.',
    },
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-dosyapaylas', bg: DARK_BG },
    links: [{ label: 'dosyapaylas.vercel.app', href: 'https://dosyapaylas.vercel.app/', kind: 'live' }],
  },
  {
    id: 'kurdish-translate',
    name: 'Kurdish Translate',
    categories: ['web', 'ai'],
    summary: {
      tr: 'Türkçe, İngilizce ve Kürtçe arasında çeviri sitesi.',
      en: 'A translation site between Turkish, English and Kurdish.',
    },
    status: LIVE_STATUS,
    image: { src: '/pro/img/v-kurtceviri', bg: DARK_BG },
    links: [{ label: 'kurtceviri.netlify.app', href: 'https://kurtceviri.netlify.app/', kind: 'live' }],
  },
];

const buildAllProjects = (lang: Lang): CardProject[] => {
  const featured: CardProject[] = getOrderedProjects(lang).map((p) => ({
    id: p.slug,
    name: p.name,
    categories: SLUG_CATEGORIES[p.slug] ?? ['web'],
    summary: p.summary,
    status: p.status,
    image: { src: getProjectImage(p, lang), bg: p.image.bg },
    icon: p.icon,
    stack: p.stack,
    details: { goal: p.goal, built: p.built, result: p.result },
    links: p.links.map((l: ProjectLink) => ({ ...l, href: getLinkHref(l, lang) })),
    proSlug: p.slug,
  }));
  return [...featured, ...EXTRA_PROJECTS];
};

const LinkIcon: React.FC<{ kind?: string }> = ({ kind }) =>
  kind === 'github' ? (
    <Github size={15} aria-hidden="true" />
  ) : kind === 'store' ? (
    <Smartphone size={15} aria-hidden="true" />
  ) : (
    <ExternalLink size={15} aria-hidden="true" />
  );

const ProjectCard: React.FC<{
  project: CardProject;
  index: number;
  lang: Lang;
  onOpen: () => void;
}> = ({ project, index, lang, onOpen }) => {
  const [loaded, setLoaded] = useState(false);
  const t = translations[lang];
  const tilt = [(-0.55).toFixed(2), '0.45', '-0.35'][index % 3];

  return (
    <ScrollReveal slot={4} delay={(index % 3) * 0.05} className="h-full">
      <button
        type="button"
        onClick={onOpen}
        style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}
        className={`${PAPER_CARD_CLASS} flex h-full w-full flex-col overflow-hidden text-left [transform:rotate(var(--tilt))] hover:[transform:rotate(0deg)_translateY(-4px)]`}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ background: project.image.bg }}>
          <img
            src={`${project.image.src}-720.webp`}
            width={720}
            height={450}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <span className="absolute left-3 top-3 rounded bg-[#262b44]/75 px-1.5 py-1 font-pixel text-[8px] leading-none text-[#faf6ee]">
            {String(index + 1).padStart(2, '0')}
          </span>
          {project.metric && (
            <span className="absolute bottom-3 left-3 rounded-full bg-[#fffdf9]/95 px-2.5 py-1 text-[12px] font-bold text-[#4a2f22] shadow-sm ring-1 ring-black/5">
              {project.metric[lang]}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-3">
            {project.icon && (
              <img
                src={project.icon}
                width={36}
                height={36}
                alt=""
                className="h-9 w-9 rounded-[23%] ring-1 ring-black/5"
              />
            )}
            <div className="min-w-0">
              <h3 className="font-heading text-xl font-bold leading-tight tracking-tight">
                {project.name}
              </h3>
              <p className="text-[13px] text-[#5b6075]">{project.status[lang]}</p>
            </div>
          </div>

          <p className="mt-3 text-[15px] leading-relaxed text-[#3c4159]">{project.summary[lang]}</p>

          <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-[#9a5438]">
            {t.detailsCta}
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </button>
    </ScrollReveal>
  );
};

const ProjectDetailModal: React.FC<{
  project: CardProject;
  lang: Lang;
  onClose: () => void;
}> = ({ project, lang, onClose }) => {
  const reduced = useReducedMotion();
  const t = translations[lang];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const openInPro = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onClose();
    const url = `${proPath(lang)}/projects/${slug}`;
    window.history.pushState({ pro: true }, '', url);
    window.dispatchEvent(new PopStateEvent('popstate', { state: { pro: true } }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end justify-center bg-[#1b1f31]/70 backdrop-blur-sm md:items-center md:p-8"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        initial={reduced ? false : { y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduced ? undefined : { y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-[#fffdf9] text-[#262b44] shadow-2xl md:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-[#fffdf9]/90 text-[#262b44] shadow ring-1 ring-black/5 transition hover:bg-white active:scale-95"
        >
          <X size={20} />
        </button>

        <div className="overflow-y-auto">
          <div style={{ background: project.image.bg }}>
            <img src={`${project.image.src}.webp`} width={1200} height={750} alt="" className="w-full" />
          </div>

          <div className="p-6 md:p-8">
            <ScrollReveal slot={1} immediate className="flex items-center gap-3">
              {project.icon && (
                <img
                  src={project.icon}
                  width={44}
                  height={44}
                  alt=""
                  className="h-11 w-11 rounded-[23%] ring-1 ring-black/5"
                />
              )}
              <div>
                <h2
                  id="sheet-title"
                  className="font-heading text-3xl font-extrabold leading-tight tracking-tight"
                >
                  {project.name}
                </h2>
                <p className="text-sm text-[#5b6075]">{project.status[lang]}</p>
              </div>
            </ScrollReveal>

            <ScrollReveal slot={2} immediate>
              <p className="mt-4 text-[17px] font-medium leading-relaxed">{project.summary[lang]}</p>
            </ScrollReveal>

            <ScrollReveal slot={3} immediate className="mt-5 flex flex-wrap gap-2">
              {project.links.map((l, idx) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition active:scale-[0.98] ${
                    idx === 0
                      ? 'border-[#262b44] bg-[#262b44] text-[#faf6ee] hover:brightness-125'
                      : 'border-[#e3d6bf] hover:border-[#262b44]/40'
                  }`}
                >
                  <LinkIcon kind={l.kind} />
                  {getText(l.label, lang)}
                </a>
              ))}
            </ScrollReveal>

            {project.details && (
              <dl className="mt-7 grid gap-5 border-t border-[#e3d6bf] pt-6">
                <ScrollReveal slot={4} immediate>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#9a5438]">
                    {t.goal}
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#5b6075]">
                    {project.details.goal[lang]}
                  </dd>
                </ScrollReveal>

                <ScrollReveal slot={5} immediate>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#9a5438]">
                    {t.built}
                  </dt>
                  <dd className="mt-2">
                    <ul className="space-y-2">
                      {project.details.built[lang].map((item, idx) => (
                        <li key={item} className="flex gap-2.5 leading-relaxed text-[#5b6075]">
                          <HandDrawnSvg
                            kind="tick"
                            immediate
                            delay={0.35 + idx * 0.08}
                            className="mt-[0.3em] h-4 w-4 flex-none text-[#b86f50]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </ScrollReveal>

                <ScrollReveal slot={6} immediate>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#9a5438]">
                    {t.result}
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#5b6075]">
                    {project.details.result[lang]}
                  </dd>
                </ScrollReveal>

                {project.stack && (
                  <ScrollReveal slot={7} immediate>
                    <dt className="text-xs font-bold uppercase tracking-wider text-[#9a5438]">
                      {t.technologies}
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-[#e3d6bf] bg-[#f6efe2] px-2.5 py-1 text-[13px] font-semibold text-[#3c4159]"
                        >
                          {tech}
                        </span>
                      ))}
                    </dd>
                  </ScrollReveal>
                )}
              </dl>
            )}

            {project.proSlug && (
              <a
                href={`${proPath(lang)}/projects/${project.proSlug}`}
                onClick={(e) => openInPro(e, project.proSlug!)}
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#9a5438] underline decoration-[#9a5438]/40 underline-offset-4 hover:decoration-[#9a5438]"
              >
                <Briefcase size={15} aria-hidden="true" />
                {t.openInPro}
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const ProjectsInterior: React.FC = () => {
  const { lang, setCurrentView } = useApp();
  const t = translations[lang];
  const [filter, setFilter] = useState<Category>('all');
  const [selected, setSelected] = useState<CardProject | null>(null);

  const allProjects = buildAllProjects(lang);
  const filtered = allProjects.filter((p) => filter === 'all' || p.categories.includes(filter));

  const filters: Array<{ id: Category; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'mobile', label: t.filterMobile },
    { id: 'web', label: t.filterWeb },
    { id: 'ai', label: t.filterAi },
  ];

  const handleBack = () => {
    sessionStorage.setItem('lastView', 'PORTFOLIO');
    setCurrentView(ViewState.HUB);
  };

  return (
    <InteriorShell
      title={t.projectsTitle}
      markWord={t.projectsMarkWord}
      subtitle={t.projectsSub}
      eyebrow={<Eyebrow n="01">{t.eyebrowProjects}</Eyebrow>}
      onBack={handleBack}
    >
      <ScrollReveal
        slot={3}
        immediate
        className="mt-7 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-y border-[#e3d6bf] py-4"
      >
        {[
          { v: allProjects.length, s: '', label: t.statProjects },
          { v: 4, s: '', label: t.statStores },
          { v: 50000, s: '+', label: t.statDownloads },
        ].map((stat) => (
          <p key={stat.label} className="flex items-baseline gap-2">
            <CountUp
              to={stat.v}
              suffix={stat.s}
              className="font-heading text-2xl font-extrabold tracking-tight text-[#262b44]"
            />
            <span className="text-[13px] text-[#5b6075]">{stat.label}</span>
          </p>
        ))}
      </ScrollReveal>

      <LayoutGroup>
        <ScrollReveal
          slot={4}
          immediate
          className="mt-6 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t.projectsTitle}
        >
          <div className="flex flex-wrap gap-1 rounded-full border border-[#e3d6bf] bg-[#f1e7d6] p-1">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className="relative h-9 rounded-full px-4 text-sm font-semibold text-[#3c4159] transition-colors hover:text-[#4a2f22]"
              >
                {filter === f.id && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full border border-[#b86f50] bg-[#e4a672] shadow-[0_2px_0_#b86f50]"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  />
                )}
                <span className={`relative z-10 ${filter === f.id ? 'text-[#4a2f22]' : ''}`}>
                  {f.label}
                </span>
              </button>
            ))}
          </div>
          <span className="ml-auto font-pixel text-[9px] uppercase tracking-wider text-[#8d5d42]">
            {t.projectCount(filtered.length)}
          </span>
        </ScrollReveal>
      </LayoutGroup>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p, idx) => (
          <ProjectCard
            key={p.id}
            project={p}
            index={idx}
            lang={lang}
            onOpen={() => setSelected(p)}
          />
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <ProjectDetailModal project={selected} lang={lang} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </InteriorShell>
  );
};
