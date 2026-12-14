import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Download,
  FileText,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
  Youtube,
} from 'lucide-react';
import { useApp } from './AppContext';
import { translations, ViewState } from '../data/i18n';
import { CONTENT_ACCOUNTS, PROFILE } from '../data/portfolioData';
import {
  CountUp,
  Eyebrow,
  HandDrawnSvg,
  InteriorShell,
  PAPER_CARD_CLASS,
  ScrollReveal,
} from './PixelDrawings';

const INPUT_CLASS =
  'w-full rounded-xl border border-[#d9c7a8] bg-[#fffdf9] px-4 py-3 text-[15px] text-[#262b44] placeholder:text-[#9a9eb0] outline-none transition focus:border-[#b86f50] focus:ring-4 focus:ring-[#e4a672]/35';
const LABEL_CLASS = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#8d5d42]';

export const SocialInterior: React.FC = () => {
  const { lang, setCurrentView } = useApp();
  const t = translations[lang];
  const reduced = useReducedMotion();

  const [form, setForm] = useState({ name: '', phone: '', instagram: '', message: '' });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (status !== 'success') return;
    const id = window.setTimeout(() => setStatus('idle'), 6000);
    return () => window.clearTimeout(id);
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('success');
        setForm({ name: '', phone: '', instagram: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    } finally {
      setSending(false);
    }
  };

  const handleBack = () => {
    sessionStorage.setItem('lastView', 'ARCADE');
    setCurrentView(ViewState.HUB);
  };

  const socialCards = [
    { name: 'LinkedIn', handle: 'Özgür Güler', href: PROFILE.links.linkedin, icon: <Linkedin size={20} /> },
    { name: 'GitHub', handle: '@ozguradmin', href: PROFILE.links.github, icon: <Github size={20} /> },
    { name: 'E-posta', nameEn: 'Email', handle: PROFILE.email, href: `mailto:${PROFILE.email}`, icon: <Mail size={20} /> },
    {
      name: 'X',
      handle: '@ozguramdin',
      href: PROFILE.links.x,
      icon: <span className="text-[17px] font-bold leading-none">X</span>,
    },
  ];

  return (
    <InteriorShell
      title={t.socialTitle}
      markWord={t.socialMarkWord}
      subtitle={t.socialSub}
      eyebrow={<Eyebrow n="01">{t.eyebrowContact}</Eyebrow>}
      onBack={handleBack}
    >
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {socialCards.map((item, idx) => (
          <ScrollReveal key={item.name} slot={4} delay={idx * 0.05} immediate>
            <a
              href={item.href}
              target={item.href.startsWith('mailto') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className={`${PAPER_CARD_CLASS} flex items-center gap-4 p-4`}
            >
              <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-[#262b44] text-[#faf6ee] transition-colors group-hover:bg-[#b86f50]">
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">
                  {lang === 'en' && item.nameEn ? item.nameEn : item.name}
                </span>
                <span className="block truncate text-sm text-[#5b6075]">{item.handle}</span>
              </span>
              <ArrowUpRight
                size={18}
                className="ml-auto flex-none text-[#9a5438] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal slot={6} immediate className="mt-12">
        <Eyebrow n="02">{t.eyebrowWrite}</Eyebrow>
      </ScrollReveal>

      <ScrollReveal slot={6} delay={0.05} immediate className="relative mt-3">
        <div className="relative overflow-hidden rounded-b-3xl border-2 border-[#d9c7a8] bg-[#fbf3e4] shadow-[0_12px_30px_rgba(35,40,64,0.08)]">
          <div
            className="h-2 bg-[linear-gradient(90deg,#e4a672_50%,#b86f50_50%)] bg-[length:12px_8px]"
            aria-hidden="true"
          />

          <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-10">
            <div className="flex items-center gap-4 md:block md:items-start">
              <span className="msg-scene flex-none" aria-hidden="true">
                <span className="msg-chest" />
                <span className="msg-cat" />
              </span>
              <div className="md:mt-4">
                <h2 className="font-heading text-xl font-extrabold tracking-tight md:text-2xl">
                  {t.messageCardTitle}
                </h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#5b6075]">
                  {t.messageCardText}
                </p>
                <p className="mt-3 hidden text-[13px] leading-relaxed text-[#8d5d42] md:block">
                  {t.contactNote}
                </p>
                <a
                  href={PROFILE.cv[lang]}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-[#d9c7a8] bg-[#fffdf9] px-3.5 text-sm font-semibold transition hover:border-[#b86f50] active:scale-[0.98] md:mt-4"
                >
                  <FileText size={16} /> {t.cvLabel}
                  <Download size={14} className="text-[#8d5d42]" aria-hidden="true" />
                </a>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className={`transition-opacity ${
                status === 'success' ? 'pointer-events-none opacity-20' : ''
              }`}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={LABEL_CLASS}>{t.nameLabel}</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t.namePlaceholder}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block">
                  <span className={LABEL_CLASS}>{t.instagramLabel}</span>
                  <input
                    type="text"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder={t.instagramPlaceholder}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>

              <label className="mt-3 block">
                <span className={LABEL_CLASS}>{t.messageLabel}</span>
                <textarea
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t.messagePlaceholder}
                  className={`${INPUT_CLASS} h-28 resize-none`}
                />
              </label>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={sending} className="group relative disabled:opacity-70">
                  <span className="absolute inset-0 translate-y-[3px] rounded-xl bg-[#b86f50]" />
                  <span className="relative inline-flex h-12 items-center gap-2 rounded-xl border-2 border-[#b86f50] bg-[#e4a672] px-5 text-sm font-bold text-[#4a2f22] transition-transform group-hover:brightness-105 group-active:translate-y-[3px]">
                    {sending ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#4a2f22]/30 border-t-[#4a2f22]" />
                    ) : (
                      <Send size={16} />
                    )}
                    {t.send}
                  </span>
                </button>
                <HandDrawnSvg
                  kind="arrowLeft"
                  immediate
                  delay={0.4}
                  className="h-7 w-14 flex-none text-[#b86f50]"
                />
                <span className="font-hand text-[20px] leading-none text-[#9a5438] [rotate:-3deg]">
                  {t.socialNote}
                </span>
              </div>

              {status === 'error' && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-[#b3261e]/20 bg-[#b3261e]/5 px-3 py-2 text-sm font-medium text-[#b3261e]"
                >
                  {t.error}{' '}
                  <a href={`mailto:${PROFILE.email}`} className="underline underline-offset-2">
                    {PROFILE.email}
                  </a>
                </p>
              )}

              <p className="mt-3 text-[12px] leading-relaxed text-[#8d5d42] md:hidden">
                {t.contactNote}
              </p>
            </form>
          </div>

          <AnimatePresence>
            {status === 'success' && (
              <motion.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center"
                role="status"
              >
                <HandDrawnSvg kind="stamp" immediate className="h-20 w-20 text-[#3f7d2c]" />
                <p className="mt-1 font-hand text-[30px] text-[#3f7d2c] [rotate:-6deg]">
                  {t.sentStamp}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ScrollReveal>

      <ScrollReveal slot={7} immediate className="mt-12">
        <Eyebrow n="03">{t.eyebrowAccounts}</Eyebrow>
        <h2 className="mt-2 font-heading text-2xl font-extrabold tracking-tight">
          {t.contentTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#5b6075]">
          {t.contentLead}
        </p>
      </ScrollReveal>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {CONTENT_ACCOUNTS.map((acc, idx) => (
          <ScrollReveal key={acc.name} slot={9} delay={(idx % 2) * 0.06} immediate>
            <article className="acc-card group">
              <img
                className="acc-photo"
                src={`/assets/accounts/${acc.art}.webp?v=7`}
                alt=""
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
              />
              <span className="acc-shade" aria-hidden="true" />
              <a
                href={acc.links[0].href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${acc.name} - ${acc.links[0].kind === 'youtube' ? 'YouTube' : 'Instagram'}`}
                className="absolute inset-0 z-10 rounded-[18px] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e4a672]"
              />

              <div className="pointer-events-none relative z-20 flex h-full flex-col justify-between p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12.5px] font-semibold text-white/90 backdrop-blur-md">
                    {acc.links[0].kind === 'youtube' ? <Youtube size={15} /> : <Instagram size={15} />}
                    {acc.links[0].kind === 'youtube' ? 'YouTube' : 'Instagram'}
                  </span>
                  <span className="truncate font-mono text-[12.5px] text-white/65">
                    {acc.handle}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-4">
                  <div className="min-w-0">
                    <p className="font-pixel text-[8px] uppercase tracking-[0.16em] text-white/45">
                      {t.accountLabel}
                    </p>
                    <h3 className="mt-2 truncate font-heading text-[21px] font-extrabold leading-none text-white sm:text-[24px]">
                      {acc.name}
                    </h3>
                  </div>
                  {acc.count ? (
                    <div className="flex-none text-right">
                      <p className="font-pixel text-[8px] uppercase tracking-[0.16em] text-white/45">
                        {acc.countLabel?.[lang]}
                      </p>
                      <CountUp
                        to={acc.count}
                        className="mt-2 block font-heading text-[21px] font-extrabold leading-none text-white sm:text-[24px]"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {acc.links[1] && (
                <a
                  href={acc.links[1].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute left-5 top-[60px] z-30 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-[12px] font-semibold text-white/85 backdrop-blur-md transition hover:border-white/40 hover:bg-black/70 sm:left-6"
                >
                  {acc.links[1].kind === 'youtube' ? <Youtube size={14} /> : <Instagram size={14} />}
                  {acc.links[1].kind === 'youtube' ? 'YouTube' : acc.links[1].label}
                </a>
              )}
            </article>
          </ScrollReveal>
        ))}
      </div>
    </InteriorShell>
  );
};
