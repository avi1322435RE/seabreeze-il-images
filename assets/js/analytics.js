/* OHAYON PROPERTIES | BAKU – Google Analytics 4 with Consent Mode v2
 * Loaded by lead.js on every page, so no page HTML has to change.
 * - GA_ID empty  → nothing loads, nothing is measured.
 * - Consent defaults to "denied" for everything. Until the visitor agrees, GA4 receives only
 *   cookieless pings (no analytics cookies are written). Ads storage is never granted here.
 * - Events: generate_lead (only after the server confirms the lead was saved), whatsapp_click,
 *   phone_click, email_click. No name, phone number or e-mail is ever sent to Google.
 */
(function () {
  'use strict';
  var GA_ID = '';                    // GA4 inactive until the cookie banner is approved. ID ready: 'G-Z8GVW9PN5B' – the measurement ID from GA4
  var SHOW_BANNER = true;            // consent banner (wording and look pending owner + lawyer approval)
  var KEY = 'ob_consent_v2';          // v2: consents given during the accidental 40-min exposure (14.12.2026) are not reused

  window.ohTrack = function () {};   // safe no-op until GA is ready
  if (!GA_ID || window.__ohGA) return;
  window.__ohGA = true;

  var lang = (document.documentElement.lang || 'he').slice(0, 2).toLowerCase();
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: saved === 'granted' ? 'granted' : 'denied',
    wait_for_update: 500
  });
  gtag('set', 'url_passthrough', false);
  gtag('set', 'ads_data_redaction', true);
  gtag('js', new Date());
  gtag('config', GA_ID, {
    page_location: location.origin + location.pathname,   // query strings dropped (no personal data in URLs)
    content_group: lang
  });

  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(s);

  window.ohTrack = function (name, params) {
    var p = { page_language: lang, page_path: location.pathname };
    for (var k in params || {}) if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k];
    gtag('event', name, p);
  };

  // Click events for contact links (event delegation covers links added later by lead.js)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    var where = a.closest('.wa-float') ? 'floating_button' : (a.closest('form') ? 'form' : (a.closest('footer') ? 'footer' : 'page'));
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) window.ohTrack('whatsapp_click', { link_location: where });
    else if (/^tel:/.test(h)) window.ohTrack('phone_click', { link_location: where });
    else if (/^mailto:/.test(h)) window.ohTrack('email_click', { link_location: where });
  }, true);

  // ---- consent banner ----
  if (!SHOW_BANNER || saved) return;
  var TXT = {
    he: ['אנחנו משתמשים בעוגיות סטטיסטיקה כדי להבין איך משתמשים באתר ולשפר אותו. ', 'מדיניות פרטיות', 'מאשר', 'לא, תודה'],
    en: ['We use statistics cookies to understand how the site is used and improve it. ', 'Privacy policy', 'Accept', 'No, thanks'],
    ru: ['Мы используем статистические cookie, чтобы понимать, как используется сайт, и улучшать его. ', 'Политика конфиденциальности', 'Принять', 'Нет, спасибо'],
    az: ['Saytın necə istifadə edildiyini anlamaq və onu təkmilləşdirmək üçün statistika kukilərindən istifadə edirik. ', 'Məxfilik siyasəti', 'Qəbul edirəm', 'Xeyr, təşəkkürlər'],
    ar: ['نستخدم ملفات تعريف الارتباط الإحصائية لفهم كيفية استخدام الموقع وتحسينه. ', 'سياسة الخصوصية', 'موافق', 'لا، شكرًا']
  };
  var t = TXT[lang] || TXT.he;
  var inSub = /\/(en|ru|az|ar)\//.test(location.pathname);
  function show() {
    var css = '.ob-cc{position:fixed;inset-inline:16px;bottom:16px;z-index:9999;max-width:560px;margin-inline:auto;' +
      'background:#081B2D;color:#fff;border:1px solid rgba(203,176,137,.45);padding:18px 20px;' +
      'font:300 15px/1.6 Heebo,Montserrat,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      '.ob-cc a{color:#CBB089;text-decoration:underline}.ob-cc .ob-b{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}' +
      '.ob-cc button{font:500 14px Heebo,Montserrat,system-ui,sans-serif;padding:9px 18px;cursor:pointer;border:1px solid #CBB089}' +
      '.ob-cc .ob-y{background:#CBB089;color:#081B2D}.ob-cc .ob-n{background:transparent;color:#CBB089}' +
      '@media print{.ob-cc{display:none}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'ob-cc'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', t[1]);
    var p = document.createElement('p'); p.style.margin = '0'; p.appendChild(document.createTextNode(t[0]));
    var a = document.createElement('a'); a.href = (inSub ? '../' : '') + 'privacy.html'; a.textContent = t[1]; p.appendChild(a);
    var b = document.createElement('div'); b.className = 'ob-b';
    function btn(cls, label, val) {
      var x = document.createElement('button'); x.type = 'button'; x.className = cls; x.textContent = label;
      x.addEventListener('click', function () {
        try { localStorage.setItem(KEY, val); } catch (e) {}
        if (val === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' });
        box.remove();
      });
      return x;
    }
    b.appendChild(btn('ob-y', t[2], 'granted')); b.appendChild(btn('ob-n', t[3], 'denied'));
    box.appendChild(p); box.appendChild(b); document.body.appendChild(box);
  }
  // shown after the page has painted, so it does not affect LCP
  if (document.readyState === 'complete') setTimeout(show, 800);
  else window.addEventListener('load', function () { setTimeout(show, 800); });
})();
