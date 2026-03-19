import { useState, useEffect, useRef, useCallback } from 'react';
import { LangProvider, useLang } from './context/LangContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import './App.css';

const BENEFITS = [
  { icon: 'fa-money-bill-wave', keyTitle: 'benefit_1_title', keyText: 'benefit_1_text' },
  { icon: 'fa-chart-line', keyTitle: 'benefit_2_title', keyText: 'benefit_2_text' },
  { icon: 'fa-handshake', keyTitle: 'benefit_3_title', keyText: 'benefit_3_text' },
  { icon: 'fa-mobile-alt', keyTitle: 'benefit_4_title', keyText: 'benefit_4_text' },
  { icon: 'fa-user-shield', keyTitle: 'benefit_5_title', keyText: 'benefit_5_text' },
  { icon: 'fa-user-check', keyTitle: 'benefit_6_title', keyText: 'benefit_6_text' },
  { icon: 'fa-file-contract', keyTitle: 'benefit_7_title', keyText: 'benefit_7_text' },
  { icon: 'fa-camera', keyTitle: 'benefit_8_title', keyText: 'benefit_8_text' },
];

const INTEGRATIONS = [
  { src: '/integrations/yandex_pro.webp', alt: 'Yandex Taxi' },
  { src: '/integrations/idram.png', alt: 'Idram' },
  { src: '/integrations/1c.webp', alt: '1C' },
  { src: '/integrations/gibdd.svg', alt: 'ГИБДД' },
  { src: '/integrations/tkart.png', alt: 'Топливные карты' },
  { src: '/integrations/telegram.webp', alt: 'Telegram' },
];

const COMPARE_ROWS = [
  ['White-label мобильное приложение', '✓', '✓', '–'],
  ['Антифрод-мониторинг', '✓', '✓', '✓'],
  ['Автоматическая регистрация водителей', '✓', '✓', '–'],
  ['Управление договорами и штрафами', '✓', '–', '✓'],
  ['Фотоконтроль автомобилей', '✓', '–', '✓'],
  ['Интеграции: GPS, 1С, ГИБДД, топливные карты', '✓', '✓ (ограничено)', '✓'],
  ['CRM-рассылки (SMS, Telegram, PUSH)', '✓', '✓', '✓'],
];

function useScrollY() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const onScroll = () => setY(window.scrollY);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return y;
}

function AppContent() {
  const { lang, setLanguage, t } = useLang();
  const { theme, mode, setTheme } = useTheme();
  const scrollY = useScrollY();
  const contactRef = useRef(null);

  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle('nav-open', navOpen);
    return () => document.body.classList.remove('nav-open');
  }, [navOpen]);
  const [popupOpen, setPopupOpen] = useState(false);
  const [mathOpen, setMathOpen] = useState(false);
  const [mathQuestion, setMathQuestion] = useState({ x: 0, y: 0 });
  const [formStatus, setFormStatus] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [faqOpen, setFaqOpen] = useState(null);

  const fetchCaptcha = useCallback(async () => {
    try {
      const r = await fetch('/api/captcha.php', { credentials: 'include' });
      const data = await r.json();
      if (data.x != null && data.y != null) setMathQuestion({ x: data.x, y: data.y });
    } catch {
      setMathQuestion({ x: 5, y: 7 });
    }
  }, []);

  useEffect(() => {
    const closed = localStorage.getItem('popupClosed');
    const day = 24 * 60 * 60 * 1000;
    if (!closed || Date.now() - Number(closed) > day) {
      const t = setTimeout(() => setPopupOpen(true), 7000);
      return () => clearTimeout(t);
    }
  }, []);

  const scrollToContact = () => {
    setPopupOpen(false);
    localStorage.setItem('popupClosed', Date.now());
    contactRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.name?.value?.trim();
    const phone = form.phone?.value?.trim();
    const message = form.message?.value?.trim();

    if (!name || !phone) {
      setFormStatus({ type: 'err', msg: t('msg_error') });
      return;
    }

    setMathOpen(true);
    await fetchCaptcha();
  };

  const submitWithCaptcha = async (answer) => {
    const form = document.getElementById('callForm');
    if (!form) return;
    const fd = new FormData(form);
    fd.set('math_answer', String(answer));
    fd.set('lang', lang);

    setFormLoading(true);
    setMathOpen(false);
    setFormStatus(null);

    try {
      const r = await fetch('/api/callback.php', {
        method: 'POST',
        body: fd,
        credentials: 'include',
      });
      const data = await r.json().catch(() => ({}));
      if (data.ok) {
        setFormStatus({ type: 'ok', msg: t('msg_success') });
        form.reset();
        localStorage.setItem('popupClosed', Date.now());
      } else {
        setFormStatus({ type: 'err', msg: data.message || t('msg_error') });
      }
    } catch {
      setFormStatus({ type: 'err', msg: t('msg_error') });
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      <a href="#main" className="skip-link">
        {t('skip_link')}
      </a>

      {/* Popup */}
      {popupOpen && (
        <div className="popup-overlay" onClick={() => setPopupOpen(false)} role="dialog" aria-modal="true">
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <div className="popup-accent" />
            <button className="popup-close" onClick={() => setPopupOpen(false)} aria-label={t('close')}>
              <i className="fas fa-times" />
            </button>
            <div className="popup-icon">
              <i className="fas fa-user-check" />
            </div>
            <h2 className="popup-title">{t('popup_title')}</h2>
            <p className="popup-text">{t('popup_text')}</p>
            <p className="popup-cta-text">{t('popup_interest')}</p>
            <div className="popup-buttons">
              <button className="btn btn-primary popup-btn-primary" onClick={scrollToContact}>
                {t('hero_btn_demo')}
              </button>
              <a href="https://fleetgo.ru/lp/" className="popup-link" target="_blank" rel="noreferrer">
                {t('popup_learn_more')}
              </a>
              <button className="popup-btn-ghost" onClick={() => setPopupOpen(false)}>
                {t('popup_close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Math captcha */}
      {mathOpen && (
        <div className="popup-overlay" onClick={() => setMathOpen(false)} role="dialog" aria-modal="true">
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <div className="popup-accent" />
            <button className="popup-close" onClick={() => setMathOpen(false)} aria-label={t('close')}>
              <i className="fas fa-times" />
            </button>
            <p className="popup-text">{t('msg_math_question').replace('%d', mathQuestion.x).replace('%d', mathQuestion.y)}</p>
            <MathCaptchaForm
              expected={mathQuestion.x + mathQuestion.y}
              onConfirm={submitWithCaptcha}
              onCancel={() => setMathOpen(false)}
              t={t}
            />
          </div>
        </div>
      )}

      <header className={`header ${scrollY > 50 ? 'scrolled' : ''}`}>
        <div
          className={`nav-overlay ${navOpen ? 'nav-overlay--visible' : ''}`}
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
        <div className="logo">FleetGo</div>
        <button
          type="button"
          className="nav-burger"
          onClick={() => setNavOpen(!navOpen)}
          aria-label={navOpen ? t('close') : t('menu')}
          aria-expanded={navOpen}
        >
          <i className={`fas ${navOpen ? 'fa-times' : 'fa-bars'}`} />
        </button>
        <nav className={`nav nav--links ${navOpen ? 'nav--open' : ''}`}>
          <button
            type="button"
            className="nav-close"
            onClick={() => setNavOpen(false)}
            aria-label={t('close')}
          >
            <i className="fas fa-times" />
          </button>
          <a href="#features" className="nav-link" onClick={() => setNavOpen(false)}>{t('benefits_title')}</a>
          <a href="#pricing" className="nav-link" onClick={() => setNavOpen(false)}>{t('pricing_title')}</a>
          <a href="#faq" className="nav-link" onClick={() => setNavOpen(false)}>{t('faq_title')}</a>
          <a href="/lk" className="nav-link" onClick={() => setNavOpen(false)}>{t('menu_cabinet')}</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" id="hero">
          <div
            className="hero-backdrop"
            style={{ transform: `translateY(${scrollY * 0.35}px)` }}
            aria-hidden="true"
          />
          <div className="hero-inner hero-inner--centered">
            <h1 className="hero-title">
              <span className="hero-title__brand">{t('hero_title_brand')}</span>
              <span className="hero-title__tagline">{t('hero_title_tagline')}</span>
            </h1>
          </div>
          <a
            href="#integrations"
            className="hero-scroll-btn"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('integrations')?.scrollIntoView({ behavior: 'smooth' });
            }}
            aria-label={t('scroll_down')}
          >
            <i className="fas fa-chevron-down" />
          </a>
        </section>

        <section className="section section-integrations" id="integrations">
          <div className="integrations-header">
            <h2 className="integrations-title">{t('integrations_title')}</h2>
          </div>
          <div className="integrations-row">
            {INTEGRATIONS.map((img) => (
              <div key={img.alt} className="integrations-item">
                <img src={img.src} alt={img.alt} loading="lazy" onError={(e) => (e.target.style.display = 'none')} />
              </div>
            ))}
          </div>
        </section>

        <section className="section section-features" id="features">
          <div className="features-header">
            <h2 className="features-title">{t('benefits_title')}</h2>
          </div>
          <article className="features-article">
            {BENEFITS.map((b) => (
              <div key={b.keyTitle} className="benefit-item">
                <span className="benefit-item__icon">
                  <i className={`fas ${b.icon}`} />
                </span>
                <div className="benefit-item__body">
                  <h3 className="benefit-item__title">{t(b.keyTitle)}</h3>
                  <p className="benefit-item__text">{t(b.keyText)}</p>
                </div>
              </div>
            ))}
          </article>
        </section>

        <section className="section section-pricing" id="pricing">
          <div className="pricing-header">
            <h2 className="pricing-title">{t('pricing_title')}</h2>
            <p className="pricing-sub">{t('pricing_sub')}</p>
          </div>
          <div className="pricing-grid">
            <div className="pricing-card">
              <span className="pricing-card__icon">
                <i className="fas fa-user-friends" />
              </span>
              <h3 className="pricing-card__name">Free</h3>
              <div className="pricing-card__price">{t('price_free')}</div>
              <p className="pricing-card__desc">{t('price_free_desc')}</p>
              <a className="btn btn-primary pricing-card__btn" href="#contact">
                {t('btn_choose')}
              </a>
            </div>
            <div className="pricing-card pricing-card--featured">
              <span className="pricing-card__badge">{t('pricing_popular')}</span>
              <span className="pricing-card__icon">
                <i className="fas fa-chart-pie" />
              </span>
              <h3 className="pricing-card__name">Growth</h3>
              <div className="pricing-card__price">{t('price_growth')}</div>
              <p className="pricing-card__desc">{t('price_growth_desc')}</p>
              <a className="btn btn-primary pricing-card__btn" href="#contact">
                {t('btn_choose')}
              </a>
            </div>
            <div className="pricing-card">
              <span className="pricing-card__icon">
                <i className="fas fa-headset" />
              </span>
              <h3 className="pricing-card__name">Pro+колл-центр</h3>
              <div className="pricing-card__price">{t('price_pro')}</div>
              <p className="pricing-card__desc">{t('price_pro_desc')}</p>
              <a className="btn btn-primary pricing-card__btn" href="#contact">
                {t('btn_choose')}
              </a>
            </div>
          </div>
        </section>

        <section className="section section-referral" id="referral">
          <div className="referral-header">
            <h2 className="referral-title">{t('referral_title')}</h2>
          </div>
          <div className="referral-steps">
            <div className="referral-step">
              <span className="referral-step__num">1</span>
              <span className="referral-step__icon">
                <i className="fas fa-link" />
              </span>
              <p className="referral-step__text">{t('referral_1')}</p>
            </div>
            <span className="referral-arrow" aria-hidden="true">
              <i className="fas fa-chevron-right" />
            </span>
            <div className="referral-step">
              <span className="referral-step__num">2</span>
              <span className="referral-step__icon">
                <i className="fas fa-share-nodes" />
              </span>
              <p className="referral-step__text">{t('referral_2')}</p>
            </div>
            <span className="referral-arrow" aria-hidden="true">
              <i className="fas fa-chevron-right" />
            </span>
            <div className="referral-step">
              <span className="referral-step__num">3</span>
              <span className="referral-step__icon">
                <i className="fas fa-gift" />
              </span>
              <p className="referral-step__text">{t('referral_3')}</p>
            </div>
          </div>
        </section>

        <section className="section section-security" id="security">
          <div className="security-header">
            <h2 className="security-title">{t('security_title')}</h2>
          </div>
          <div className="security-grid">
            {[
              { icon: 'fa-lock', key: 1 },
              { icon: 'fa-cloud-arrow-down', key: 2 },
              { icon: 'fa-user-tag', key: 3 },
              { icon: 'fa-shield-halved', key: 4 },
            ].map(({ icon, key }) => (
              <div key={key} className="security-card">
                <span className="security-card__icon">
                  <i className={`fas ${icon}`} />
                </span>
                <h3 className="security-card__title">{t(`sec_${key}_title`)}</h3>
                <p className="security-card__text">{t(`sec_${key}_text`)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section section-roadmap" id="roadmap">
          <div className="roadmap-header">
            <h2 className="roadmap-title">{t('roadmap_title')}</h2>
          </div>
          <div className="roadmap-grid">
            {[
              { icon: 'fa-brain', key: 1 },
              { icon: 'fa-chart-line', key: 2 },
              { icon: 'fa-arrows-left-right', key: 3 },
            ].map(({ icon, key }) => (
              <div key={key} className="roadmap-card">
                <span className="roadmap-card__icon">
                  <i className={`fas ${icon}`} />
                </span>
                <span className="roadmap-card__date">{t(`road_${key}_title`)}</span>
                <p className="roadmap-card__text">{t(`road_${key}_text`)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section section-support" id="support">
          <div className="support-header">
            <h2 className="support-title">{t('support_title')}</h2>
          </div>
          <div className="support-grid">
            {[
              { icon: 'fa-headset', key: 1 },
              { icon: 'fa-book-open', key: 2 },
              { icon: 'fab fa-telegram', key: 3 },
              { icon: 'fa-user-tie', key: 4 },
            ].map(({ icon, key }) => (
              <div key={key} className="support-card">
                <span className="support-card__icon">
                  <i className={icon} />
                </span>
                <h3 className="support-card__title">{t(`sup_${key}_title`)}</h3>
                <p className="support-card__text">{t(`sup_${key}_text`)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section section-compare" id="compare">
          <div className="compare-header">
            <h2 className="compare-title">{t('compare_title')}</h2>
          </div>
          <div className="compare-wrap">
            <div className="compare-table">
              <div className="compare-row compare-row--head">
                <div className="compare-cell compare-cell--feature">{t('compare_feature')}</div>
                <div className="compare-cell compare-cell--us">FleetGo</div>
                <div className="compare-cell">Jump.Taxi</div>
                <div className="compare-cell">taxiCRM</div>
              </div>
              {COMPARE_ROWS.map((row, i) => {
                const Cell = ({ val }) =>
                  val === '✓' ? <i className="fas fa-check compare-icon" /> :
                  val === '–' ? <i className="fas fa-minus compare-icon compare-icon--muted" /> :
                  val?.includes?.('✓') ? <><i className="fas fa-check compare-icon" /> {val.replace('✓', '').trim()}</> : val;
                return (
                  <div key={i} className="compare-row">
                    <div className="compare-cell compare-cell--feature">{row[0]}</div>
                    <div className="compare-cell compare-cell--us"><Cell val={row[1]} /></div>
                    <div className="compare-cell"><Cell val={row[2]} /></div>
                    <div className="compare-cell"><Cell val={row[3]} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section section-faq-contact" id="faq" ref={contactRef}>
          <div className="faq-contact-inner">
            <div className="faq-contact__col faq-contact__faq">
              <h2 className="faq-contact__title">{t('faq_title')}</h2>
              <div className="accordion">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`accordion-item ${faqOpen === i ? 'open' : ''}`}
                    onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                  >
                    <div className="accordion-summary">{t(`faq_${i}_q`)}</div>
                    <div className="accordion-content">
                      <p>{t(`faq_${i}_a`)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="faq-contact__col faq-contact__form" id="contact">
              <h2 className="faq-contact__title">{t('contact_title')}</h2>
              <p className="faq-contact__sub">{t('contact_sub')}</p>
              <div className="contact-form">
                {formStatus && (
                  <div className={`message ${formStatus.type}`}>{formStatus.msg}</div>
                )}
                <form id="callForm" onSubmit={handleFormSubmit}>
                  <label>
                    {t('contact_name')}
                    <input type="text" name="name" placeholder={t('contact_name_ph')} required autoComplete="name" />
                  </label>
                  <label>
                    {t('contact_phone')}
                    <PhoneInput placeholder={t('contact_phone_ph')} />
                  </label>
                  <label>
                    {t('contact_msg')}
                    <textarea name="message" rows={4} placeholder={t('contact_msg')} />
                  </label>
                  <button className="btn btn-primary" type="submit" disabled={formLoading}>
                    {formLoading ? t('msg_sending') : t('contact_send')}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo">FleetGo</div>
              <p className="footer-tagline">{t('footer_tagline')}</p>
            </div>
            <nav className="footer-nav">
              <h4 className="footer-heading">{t('footer_nav')}</h4>
              <a href="#features">{t('benefits_title')}</a>
              <a href="#pricing">{t('pricing_title')}</a>
              <a href="#integrations">{t('integrations_title')}</a>
              <a href="#compare">{t('compare_title')}</a>
              <a href="#faq">{t('faq_title')}</a>
              <a href="#contact">{t('contact_title')}</a>
              <a href="/lk">{t('menu_cabinet')}</a>
            </nav>
            <div className="footer-contact">
              <h4 className="footer-heading">{t('footer_contact')}</h4>
              <a href="tel:+37477077001">
                <i className="fas fa-phone" />
                {t('footer_tel')}: +374 77 077 001
              </a>
              <a href="https://wa.me/37477077001" target="_blank" rel="noreferrer">
                <i className="fab fa-whatsapp" />
                {t('footer_whatsapp')}
              </a>
              <a href="mailto:info@fleetgo.ru">
                <i className="fas fa-envelope" />
                info@fleetgo.ru
              </a>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="footer-bottom-left">
              <p>{t('footer').replace('{year}', new Date().getFullYear())} — {t('footer_rights')}</p>
            </div>
            <div className="footer-switchers">
              <LangSelector lang={lang} setLanguage={setLanguage} t={t} />
              <ThemeToggle mode={mode} setTheme={setTheme} t={t} />
            </div>
          </div>
        </div>
      </footer>

      <button
        className="float-whatsapp"
        onClick={() => window.open('https://wa.me/37477077001', '_blank')}
        aria-label={t('whatsapp')}
      >
        <i className="fab fa-whatsapp" />
      </button>
      <button
        className={`float-scroll ${scrollY > 250 ? 'visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={t('scroll_top')}
      >
        <i className="fas fa-arrow-up" />
      </button>
    </>
  );
}

function MathCaptchaForm({ expected, onConfirm, onCancel, t }) {
  const [value, setValue] = useState('');
  const [err, setErr] = useState(false);

  const handleConfirm = () => {
    const num = parseInt(value, 10);
    if (num !== expected) {
      setErr(true);
      return;
    }
    setErr(false);
    onConfirm(num);
  };

  return (
    <>
      <input
        type="number"
        value={value}
        onChange={(e) => { setValue(e.target.value); setErr(false); }}
        onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
        placeholder="?"
        min={0}
        max={99}
        style={{
          width: '80px',
          padding: '10px',
          fontSize: '1.1rem',
          textAlign: 'center',
          background: 'rgba(255,255,255,0.05)',
          border: `2px solid ${err ? '#ef4444' : 'var(--dark-border)'}`,
          borderRadius: 'var(--radius-sm)',
          color: 'var(--dark-text)',
          marginBottom: '1rem',
        }}
      />
      {err && <p className="message err" style={{ marginBottom: '1rem' }}>{t('msg_math_wrong')}</p>}
      <div className="popup-buttons popup-buttons--row">
        <button className="btn btn-primary" onClick={handleConfirm}>{t('msg_math_confirm')}</button>
        <button className="btn btn-secondary" onClick={onCancel}>×</button>
      </div>
    </>
  );
}

function LangSelector({ lang, setLanguage, t }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const opts = [
    { value: 'ru', label: 'RU' },
    { value: 'am', label: 'AM' },
    { value: 'en', label: 'EN' },
  ];

  return (
    <div className="lang-selector" ref={ref}>
      <button
        type="button"
        className="lang-selector__trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t('lang_label')}
      >
        <span>{opts.find((o) => o.value === lang)?.label ?? 'RU'}</span>
        <i className={`fas fa-chevron-down lang-selector__chevron ${open ? 'open' : ''}`} />
      </button>
      {open && (
        <ul className="lang-selector__dropdown" role="listbox">
          {opts.map((o) => (
            <li key={o.value} role="option">
              <button
                type="button"
                className={`lang-selector__option ${lang === o.value ? 'active' : ''}`}
                onClick={() => {
                  setLanguage(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ThemeToggle({ mode, setTheme, t }) {
  const toggle = () => setTheme(mode === 'light' ? 'dark' : 'light');

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggle}
      aria-label={`${t('theme_light')} / ${t('theme_dark')}`}
      title={`${t('theme_light')} / ${t('theme_dark')}`}
    >
      <i className={`fas ${mode === 'light' ? 'fa-sun' : 'fa-moon'}`} />
    </button>
  );
}

function PhoneInput({ placeholder }) {
  const format = (v) => {
    let x = v.replace(/\D/g, '');
    if (x.length > 0) x = '+' + x;
    if (x.length > 4) x = x.slice(0, 4) + ' (' + x.slice(4);
    if (x.length > 8) x = x.slice(0, 8) + ') ' + x.slice(8);
    if (x.length > 14) x = x.slice(0, 14) + '-' + x.slice(14);
    if (x.length > 17) x = x.slice(0, 17) + '-' + x.slice(17, 19);
    return x;
  };

  return (
    <input
      type="tel"
      name="phone"
      placeholder={placeholder}
      required
      autoComplete="tel"
      inputMode="tel"
      onInput={(e) => {
        const pos = e.target.selectionStart;
        const formatted = format(e.target.value);
        e.target.value = formatted;
        const newPos = Math.min(pos, formatted.length);
        e.target.setSelectionRange(newPos, newPos);
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AppContent />
      </LangProvider>
    </ThemeProvider>
  );
}
