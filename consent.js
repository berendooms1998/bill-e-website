/*
 * Cookie choice for bill-e.com (decision D2, 2026-12-21).
 *
 * Google Analytics and Microsoft Clarity load ONLY after "Accepteren". Without a
 * choice, or after "Weigeren", nothing is requested from Google or Microsoft.
 *
 * - The choice is kept in localStorage ('bille_consent') for 180 days, then asked again.
 * - Any element with [data-cookie-settings] reopens the banner (footer link).
 * - ?intern=1 switches measuring off on this browser (own visits), ?intern=0 back on.
 * - <script src="/consent.js" data-quiet> = no automatic banner and no measuring on
 *   that page (privacy page); the settings link still works there.
 * - Only statistics are asked for, so all advertising signals stay denied. If ads ever
 *   need more (conversion tracking, remarketing), change the banner text first and
 *   raise VERSION so everybody is asked again.
 */
(function () {
  'use strict';

  var GA_ID = 'G-H6XSRJS7T6';
  var CLARITY_ID = 'wxo99fo5v9';
  var KEY = 'bille_consent';
  var VERSION = 1;
  var DAYS = 180;

  var script = document.currentScript;
  var quiet = !!(script && script.hasAttribute('data-quiet'));
  var memory = null;      // fallback when localStorage is blocked
  var loaded = false;
  var banner = null;
  var opener = null;

  // ─── Own visits ──────────────────────────────────────────────
  var internal = false;
  try {
    var q = new URLSearchParams(location.search).get('intern');
    if (q === '1') localStorage.setItem('bille_intern', '1');
    if (q === '0') localStorage.removeItem('bille_intern');
    internal = localStorage.getItem('bille_intern') === '1';
  } catch (e) {}

  // ─── Choice: true (yes), false (no) or null (not asked / expired) ───
  function readChoice() {
    var c = memory;
    try { c = JSON.parse(localStorage.getItem(KEY)) || memory; } catch (e) {}
    if (!c || c.v !== VERSION || typeof c.stats !== 'boolean') return null;
    var age = Date.now() - c.t;
    if (!(age >= 0 && age < DAYS * 864e5)) return null;
    return c.stats;
  }
  function saveChoice(stats) {
    memory = { v: VERSION, stats: stats, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) {}
  }

  // ─── Cookies ─────────────────────────────────────────────────
  function clearCookies() {
    var parts = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; domain=.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_cl)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
    try {
      Object.keys(sessionStorage).forEach(function (k) { if (/^_cl/.test(k)) sessionStorage.removeItem(k); });
    } catch (e) {}
  }

  // ─── Measuring ───────────────────────────────────────────────
  function load() {
    if (loaded || internal || quiet) return;
    loaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      cookie_expires: DAYS * 86400,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    add('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);

    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    add('https://www.clarity.ms/tag/' + CLARITY_ID);
  }
  function add(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  function stop() {
    window['ga-disable-' + GA_ID] = true;
    if (window.gtag) gtag('consent', 'update', { analytics_storage: 'denied' });
    if (window.clarity) {
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      window.clarity('stop');
    }
  }

  // ─── Banner ──────────────────────────────────────────────────
  var CSS =
    '.cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:200;max-width:560px;margin:0 auto;' +
      'max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:20px 22px;' +
      'background:var(--paper,#FBF7EE);color:var(--ink,#0E1116);border:1px solid var(--rule-strong,#B9B0A0);' +
      'border-radius:6px;box-shadow:0 12px 40px rgba(14,17,22,.18);font-family:Geist,system-ui,sans-serif;text-align:left}' +
    '.cc-title{font-size:17px;font-weight:500;line-height:1.3;letter-spacing:-.01em;margin:0 0 8px;outline:none}' +
    '.cc p{font-size:14px;line-height:1.5;margin:0 0 14px;max-width:none;color:inherit}' +
    '.cc a{color:var(--accent,#1F3A2E);text-decoration:underline;text-underline-offset:2px}' +
    '.cc-now{font-weight:500}' +
    '.cc-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.cc-btn{font:500 15px/1.2 Geist,system-ui,sans-serif;padding:13px 12px;border-radius:999px;cursor:pointer;' +
      'background:var(--ink,#0E1116);color:var(--bg,#F1ECE0);border:1px solid var(--ink,#0E1116)}' +
    '.cc-btn:hover{background:var(--accent,#1F3A2E);border-color:var(--accent,#1F3A2E);color:#fff}' +
    '.cc :focus-visible,[data-cookie-settings]:focus-visible{outline:2px solid var(--accent,#1F3A2E);outline-offset:3px}' +
    '[data-cookie-settings]{font:inherit;letter-spacing:inherit;color:var(--ink-2,#2A2E36);background:none;border:0;padding:0;margin:0;cursor:pointer}' +
    '[data-cookie-settings]:hover{color:var(--accent,#1F3A2E)}' +
    'article [data-cookie-settings]{color:var(--accent,#1F3A2E);text-decoration:underline;text-underline-offset:2px}' +
    '@media (max-width:480px){.cc{left:10px;right:10px;bottom:10px;padding:16px}.cc p{font-size:13.5px;margin-bottom:12px}}' +
    '@media print{.cc{display:none}}';

  function room() {
    // Keep the end of the page and focused fields reachable above the banner.
    var h = banner ? banner.offsetHeight + 32 + 'px' : '';
    document.body.style.paddingBottom = h;
    document.documentElement.style.scrollPaddingBottom = h;
  }
  function close() {
    if (!banner) return;
    banner.remove();
    banner = null;
    window.removeEventListener('resize', room);
    room();
    if (opener) opener.focus();
    opener = null;
  }
  function open(from) {
    if (banner) { banner.querySelector('.cc-title').focus(); return; }
    var now = readChoice();
    opener = from || null;
    banner = document.createElement('div');
    banner.className = 'cc';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-labelledby', 'cc-title');
    banner.innerHTML =
      '<div class="cc-title" id="cc-title" role="heading" aria-level="2" tabindex="-1">Mogen we cookies plaatsen?</div>' +
      '<p>Alleen voor statistieken: externe partijen meten voor ons hoe je de site gebruikt, ook waar je klikt en scrolt. ' +
        '<a href="/privacy#cookies">Bekijk welke partijen</a>. Wijzigen kan altijd onderaan de pagina.</p>' +
      (now === null ? '' : '<p class="cc-now">Je keuze nu: ' + (now ? 'geaccepteerd' : 'geweigerd') + '.</p>') +
      '<div class="cc-row"><button type="button" class="cc-btn" data-stats="0">Weigeren</button>' +
      '<button type="button" class="cc-btn" data-stats="1">Accepteren</button></div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-stats]');
      if (b) choose(b.getAttribute('data-stats') === '1');
    });
    banner.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && readChoice() !== null) close();
    });
    document.body.insertBefore(banner, document.body.firstChild);
    window.addEventListener('resize', room);
    room();
    if (from) banner.querySelector('.cc-title').focus();
  }
  function choose(stats) {
    var wasLoaded = loaded;
    saveChoice(stats);
    close();
    if (stats) { load(); return; }
    stop();
    clearCookies();
    // Reload so the scripts that were already running are really gone.
    if (wasLoaded) location.reload();
  }

  // ─── Start ───────────────────────────────────────────────────
  function start() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-cookie-settings]');
      if (b) { e.preventDefault(); open(b); }
    });
    var choice = readChoice();
    if (choice === true) load();
    else clearCookies();   // also removes cookies from before the banner existed
    if (choice === null && !quiet && !internal) open(null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
