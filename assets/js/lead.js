/* OHAYON PROPERTIES | BAKU – lead forms
 * Two modes, chosen by LEAD_ENDPOINT below:
 *  - '' (empty): no lead service yet. The button says in advance that it opens an email,
 *    and the message never claims the enquiry was received.
 *  - an https URL: the form is sent to that service. Success is shown ONLY when the server
 *    answers HTTP 2xx with JSON {"ok": true}. Anything else shows an error and an email fallback.
 * No secret keys belong in this file: it is public. The endpoint URL is not a secret.
 */
(function () {
  'use strict';
  // Load GA4 (assets/js/analytics.js) from the same folder as this file. It does nothing until a GA ID is set there.
  try {
    var me = document.currentScript && document.currentScript.src;
    if (me && !window.__ohGA) { var ga = document.createElement('script'); ga.src = me.replace(/lead\.js(\?.*)?$/, 'analytics.js'); ga.defer = true; document.head.appendChild(ga); }
  } catch (e) {}
  var LOADED_AT = Date.now();
  var LEAD_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyopPU5KoxCrL3kQeDyolo6eXBLFLt2WZJVEct9XvRD1euuEA0hvZR4AgFrfBNs47dIxg/exec'; // Apps Script web app (docs/lead-backend/). e.g. Google Apps Script web-app URL (see docs/lead-backend/)
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.LEAD_TEST_ENDPOINT !== undefined) LEAD_ENDPOINT = window.LEAD_TEST_ENDPOINT;
  var TIMEOUT_MS = window.LEAD_TEST_TIMEOUT || 15000;
  var EMAIL = 'ohayon.baku@gmail.com';
  // Business phone / WhatsApp. To change the number, edit ONLY the next line (digits, country code first, no +).
  var PHONE = '972526560743';
  var PHONE_SHOWN = '+972 52-656-0743';
  var WA = { he: ['וואטסאפ', 'טלפון', 'שלום, אשמח לקבל פרטים על פרויקטי Sea Breeze בבאקו.'], en: ['WhatsApp', 'Phone', 'Hello, I would like details about the Sea Breeze projects in Baku.'], ru: ['WhatsApp', 'Телефон', 'Здравствуйте, хочу получить информацию о проектах Sea Breeze в Баку.'], ar: ['واتساب', 'هاتف', 'مرحباً، أودّ الحصول على تفاصيل عن مشاريع Sea Breeze في باكو.'], az: ['WhatsApp', 'Telefon', 'Salam, Bakıdakı Sea Breeze layihələri haqqında məlumat almaq istəyirəm.'] };

  var T = {
    he: {
      waBtn: "שליחת הפרטים בוואטסאפ", waNote: "הלחיצה תפתח את וואטסאפ עם הפרטים שמילאתם. יש ללחוץ שם \"שליחה\" כדי להשלים את הפנייה.",
      waOpened: "אם נפתח וואטסאפ, יש ללחוץ שם \"שליחה\" כדי להשלים את הפנייה. אם הוא לא נפתח, אפשר לשלוח בדוא״ל: ",
      reqName: 'נא למלא שם מלא (2 תווים לפחות).',
      reqPhone: 'נא למלא מספר טלפון תקין (7–15 ספרות, אפשר עם +).',
      fix: 'יש לתקן את השדות המסומנים.',
      mailBtn: 'פתיחת פנייה בדוא״ל', sendBtn: 'שליחת בקשה למידע',
      mailNote: 'הלחיצה תפתח הודעה באפליקציית הדוא״ל שלכם. יש לשלוח אותה כדי להשלים את הפנייה.',
      mailOpened: 'אם נפתחה אפליקציית הדוא״ל, יש ללחוץ שם "שליחה" כדי להשלים את הפנייה. אם היא לא נפתחה, אפשר לכתוב לנו ישירות: ',
      sending: 'שולח…',
      ok: 'הבקשה התקבלה. נחזור אליכם בפרטי הקשר שמסרתם.',
      okRef: 'מספר פנייה: ',
      fail: 'הבקשה לא נשלחה. נסו שוב או פנו אלינו בדוא״ל: ',
      net: 'הבקשה לא נשלחה כי אין חיבור לשרת. בדקו את החיבור ונסו שוב, או פנו אלינו בדוא״ל: ',
      mailLink: 'שליחה בדוא״ל',
      subject: 'פנייה חדשה מהאתר – ', nameL: 'שם', phoneL: 'טלפון', pageL: 'עמוד'
    },
    en: {
      waBtn: "Send my details on WhatsApp", waNote: "This button opens WhatsApp with your details. The enquiry is sent only after you press \"Send\" in WhatsApp.",
      waOpened: "If WhatsApp opened, press \"Send\" there to complete the enquiry. If it did not open, you can send by email: ",
      reqName: 'Please enter your full name (at least 2 characters).',
      reqPhone: 'Please enter a valid phone number (7–15 digits, + allowed).',
      fix: 'Please correct the highlighted fields.',
      mailBtn: 'Open an email enquiry', sendBtn: 'Send a request for information',
      mailNote: 'This button opens your email app with your details. The enquiry is sent only after you press "Send" in your email app.',
      mailOpened: 'Your email app has opened with your details. We receive the enquiry only after you press "Send" there. If it did not open, write to us directly: ',
      sending: 'Sending…',
      ok: 'Your details were received. We will get back to you personally.',
      okRef: 'Reference: ',
      fail: 'Your details were not sent because of an error. Please try again shortly, or email us: ',
      net: 'The server cannot be reached right now and your details were not sent. Check your connection and try again, or email us: ',
      mailLink: 'Send by email',
      subject: 'New website enquiry – ', nameL: 'Name', phoneL: 'Phone', pageL: 'Page'
    },
    ru: {
      waBtn: "Отправить данные в WhatsApp", waNote: "Кнопка откроет WhatsApp с вашими данными. Заявка будет отправлена только после того, как вы нажмёте «Отправить» в WhatsApp.",
      waOpened: "Если WhatsApp открылся, нажмите там «Отправить», чтобы завершить заявку. Если не открылся, можно отправить по e-mail: ",
      reqName: 'Пожалуйста, укажите имя (не менее 2 символов).',
      reqPhone: 'Пожалуйста, укажите корректный номер телефона (7–15 цифр, можно с +).',
      fix: 'Исправьте отмеченные поля.',
      mailBtn: 'Открыть заявку по e-mail', sendBtn: 'Отправить запрос',
      mailNote: 'Кнопка откроет почтовое приложение с вашими данными. Заявка будет отправлена только после того, как вы нажмёте «Отправить» в почте.',
      mailOpened: 'Открылось почтовое приложение с вашими данными. Мы получим заявку только после того, как вы нажмёте «Отправить». Если приложение не открылось, напишите нам: ',
      sending: 'Отправка…',
      ok: 'Ваши данные получены. Мы свяжемся с вами лично.',
      okRef: 'Номер заявки: ',
      fail: 'Данные не отправлены из-за ошибки. Попробуйте ещё раз чуть позже или напишите нам: ',
      net: 'Сервер сейчас недоступен, данные не отправлены. Проверьте подключение и попробуйте снова или напишите нам: ',
      mailLink: 'Отправить по e-mail',
      subject: 'Новая заявка с сайта – ', nameL: 'Имя', phoneL: 'Телефон', pageL: 'Страница'
    },
    az: {
      waBtn: "Məlumatları WhatsApp ilə göndərin", waNote: "Düymə məlumatlarınızla WhatsApp-ı açır. Sorğu yalnız WhatsApp-da \"Göndər\" düyməsini basdıqdan sonra göndərilir.",
      waOpened: "WhatsApp açıldısa, sorğunu tamamlamaq üçün orada \"Göndər\" basın. Açılmadısa, e-poçtla göndərə bilərsiniz: ",
      reqName: 'Zəhmət olmasa adınızı daxil edin (ən azı 2 simvol).',
      reqPhone: 'Zəhmət olmasa düzgün telefon nömrəsi daxil edin (7–15 rəqəm, + ola bilər).',
      fix: 'Qeyd olunan sahələri düzəldin.',
      mailBtn: 'E-poçtla sorğu açın', sendBtn: 'Məlumat sorğusu göndərin',
      mailNote: 'Düymə məlumatlarınızla e-poçt tətbiqini açır. Sorğu yalnız e-poçtda "Göndər" düyməsini basdıqdan sonra göndərilir.',
      mailOpened: 'E-poçt tətbiqi məlumatlarınızla açıldı. Sorğunu yalnız orada "Göndər" basdıqdan sonra alırıq. Açılmadısa, bizə birbaşa yazın: ',
      sending: 'Göndərilir…',
      ok: 'Məlumatlarınız qəbul edildi. Sizinlə şəxsən əlaqə saxlayacağıq.',
      okRef: 'Sorğu nömrəsi: ',
      fail: 'Xəta səbəbindən məlumatlar göndərilmədi. Bir az sonra yenidən cəhd edin və ya bizə yazın: ',
      net: 'Hazırda serverə qoşulmaq mümkün deyil, məlumatlar göndərilmədi. Bağlantını yoxlayıb yenidən cəhd edin və ya bizə yazın: ',
      mailLink: 'E-poçtla göndərin',
      subject: 'Saytdan yeni sorğu – ', nameL: 'Ad', phoneL: 'Telefon', pageL: 'Səhifə'
    },
    ar: {
      waBtn: "إرسال بياناتي عبر واتساب", waNote: "يفتح هذا الزر واتساب مع بياناتك. لا يُرسل الاستفسار إلا بعد الضغط على \"إرسال\" في واتساب.",
      waOpened: "إذا فُتح واتساب، اضغط \"إرسال\" هناك لإتمام الاستفسار. إذا لم يُفتح، يمكنك الإرسال عبر البريد: ",
      reqName: 'يرجى إدخال الاسم الكامل (حرفان على الأقل).',
      reqPhone: 'يرجى إدخال رقم هاتف صحيح (من 7 إلى 15 رقمًا، ويمكن استخدام +).',
      fix: 'يرجى تصحيح الحقول المحددة.',
      mailBtn: 'فتح استفسار عبر البريد الإلكتروني', sendBtn: 'إرسال طلب معلومات',
      mailNote: 'يفتح هذا الزر تطبيق البريد الإلكتروني مع بياناتك. لا يُرسل الاستفسار إلا بعد الضغط على "إرسال" في البريد.',
      mailOpened: 'تم فتح تطبيق البريد الإلكتروني مع بياناتك. لن يصلنا الاستفسار إلا بعد الضغط على "إرسال" هناك. إذا لم يُفتح، راسلنا مباشرة: ',
      sending: 'جارٍ الإرسال…',
      ok: 'تم استلام بياناتك. سنتواصل معك شخصيًا.',
      okRef: 'رقم الطلب: ',
      fail: 'لم تُرسل البيانات بسبب خطأ. حاول مرة أخرى بعد قليل، أو راسلنا عبر البريد: ',
      net: 'تعذّر الوصول إلى الخادم حاليًا ولم تُرسل البيانات. تحقق من الاتصال وحاول مجددًا، أو راسلنا عبر البريد: ',
      mailLink: 'إرسال عبر البريد',
      subject: 'استفسار جديد من الموقع – ', nameL: 'الاسم', phoneL: 'الهاتف', pageL: 'الصفحة'
    }
  };
  var lang = (document.documentElement.lang || 'he').slice(0, 2).toLowerCase();
  var L = T[lang] || T.he;

  var css = '@media (max-width:860px){html,body{overflow-x:clip;max-width:100%}}' +
    '.lead-err{display:block;margin-top:6px;font-size:14px;line-height:1.5;color:var(--lead-err,#A3302B);font-weight:400}' +
    '.form input[aria-invalid=true]{border-bottom-color:var(--lead-err,#A3302B)!important}' +
    '.lead-note{margin:12px 0 0;font-size:14px;line-height:1.6;opacity:.85}' +
    '.fmsg.lead-bad{color:var(--lead-err,#A3302B)}.fmsg a{text-decoration:underline;color:inherit}' +
    '.form button[aria-busy=true]{opacity:.7;cursor:progress}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function digits(s) { return (s.match(/\d/g) || []).length; }
  function field(f, sel) { return f.querySelector(sel); }
  function val(e) { return e ? e.value.trim() : ''; }

  function msg(f, btn) {
    var m = f.querySelector('.fmsg');
    if (!m) {
      m = document.createElement('p'); m.className = 'fmsg'; m.setAttribute('role', 'status'); m.setAttribute('aria-live', 'polite');
      m.style.cssText = 'margin:14px 0 0;font-size:15px;line-height:1.6';
      btn.insertAdjacentElement('afterend', m);
    }
    return m;
  }
  function setErr(input, text) {
    if (!input) return;
    var id = (input.id || (input.id = 'lf-' + Math.random().toString(36).slice(2, 8))) + '-err';
    var e = document.getElementById(id);
    if (text) {
      if (!e) { e = document.createElement('span'); e.className = 'lead-err'; e.id = id; input.insertAdjacentElement('afterend', e); }
      e.textContent = text; input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id);
    } else {
      if (e) e.remove(); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby');
    }
  }
  function extras(f) {
    return [].slice.call(f.querySelectorAll('select,textarea')).map(function (e) {
      var l = e.closest('label'); var k = l ? l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.nodeValue.trim() : '' : '';
      var v = e.tagName === 'SELECT' ? (e.options[e.selectedIndex] || {}).text || e.value : e.value;
      return { label: k, value: (v || '').trim() };
    }).filter(function (x) { return x.value; });
  }
  function mailHref(d) {
    var body = L.nameL + ': ' + d.name + '\n' + L.phoneL + ': ' + d.phone +
      d.extra.map(function (x) { return '\n' + (x.label ? x.label + ': ' : '') + x.value; }).join('') +
      '\n' + L.pageL + ': ' + document.title + '\n' + location.href;
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(L.subject + document.title) + '&body=' + encodeURIComponent(body);
  }
  function waLeadHref(d) {
    var body = L.subject.replace(/\s*[–-]\s*$/, '') + '\n' + L.nameL + ': ' + d.name + '\n' + L.phoneL + ': ' + d.phone +
      d.extra.map(function (x) { return '\n' + (x.label ? x.label + ': ' : '') + x.value; }).join('') +
      '\n' + L.pageL + ': ' + document.title;
    return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(body);
  }
  function mailLink(href, text) {
    var a = document.createElement('a'); a.href = href; a.textContent = text; a.setAttribute('dir', 'ltr'); return a;
  }

  function validate(f) {
    var nIn = field(f, 'input[autocomplete=name]'), pIn = field(f, 'input[type=tel]');
    var n = val(nIn), p = val(pIn), bad = [];
    var nOk = n.length >= 2, pOk = /^[+\d\s\-().]+$/.test(p) && digits(p) >= 7 && digits(p) <= 15;
    setErr(nIn, nOk ? '' : L.reqName); if (!nOk) bad.push(nIn);
    setErr(pIn, pOk ? '' : L.reqPhone); if (!pOk) bad.push(pIn);
    return { ok: !bad.length, first: bad[0], name: n, phone: p };
  }

  function sendLead(btn) {
    var f = btn.closest('form') || btn.closest('.form'); if (!f) return false;
    if (btn.getAttribute('aria-busy') === 'true') return false;
    var m = msg(f, btn); m.classList.remove('lead-bad');
    var v = validate(f);
    if (!v.ok) { m.textContent = L.fix; m.classList.add('lead-bad'); v.first && v.first.focus(); return false; }
    var hp = field(f, 'input[name=website]');
    var d = { name: v.name, phone: v.phone, extra: extras(f) };
    var href = mailHref(d);

    if (!LEAD_ENDPOINT && PHONE) {
      try { window.open(waLeadHref(d), '_blank', 'noopener'); } catch (e) {}
      m.textContent = L.waOpened; m.appendChild(mailLink(href, L.mailLink));
      return false;
    }
    if (!LEAD_ENDPOINT) {
      location.href = href;
      m.textContent = L.mailOpened; m.appendChild(mailLink('mailto:' + EMAIL, EMAIL));
      return false;
    }

    var label = btn.textContent;
    btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = L.sending; m.textContent = '';
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { ctrl && ctrl.abort(); }, TIMEOUT_MS);
    var payload = {
      name: d.name, phone: d.phone,
      project: (d.extra[0] || {}).value || '',
      extra: d.extra, page: document.title, url: location.href, lang: lang,
      website: hp ? hp.value : '',
      t: Date.now() - LOADED_AT
    };
    function done() { clearTimeout(timer); btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = label; }
    function fail(text) {
      done(); m.classList.add('lead-bad'); m.textContent = text;
      m.appendChild(mailLink(href, L.mailLink)); m.appendChild(document.createTextNode(' (' + EMAIL + ')'));
    }
    fetch(LEAD_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined, credentials: 'omit'
    }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { r: r, j: j }; });
    }).then(function (x) {
      if (x.r.ok && x.j && x.j.ok === true) {
        done(); m.textContent = L.ok + (x.j.id ? ' ' + L.okRef + x.j.id : '');
        try { window.ohTrack && window.ohTrack('generate_lead', { form_language: lang }); } catch (e) {}
        [].slice.call(f.querySelectorAll('input:not([type=hidden])')).forEach(function (i) { i.value = ''; });
      } else { fail(L.fail); }
    }).catch(function () { fail(L.net); });
    return false;
  }

  function isDark(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var c = getComputedStyle(e).backgroundColor, m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.3)) { return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140; }
    }
    return false;
  }

  var WA_ICON = '<path fill="currentColor" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"></path>';
  var TEL_ICON = '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"></path>';
  function svg(inner, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; }
  function contactLinks() {
    if (!PHONE) return;
    var w = WA[lang] || WA.en;
    var waHref = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(w[2]);
    function ext(a) { a.href = waHref; a.target = '_blank'; a.rel = 'noopener'; }
    // floating button (desktop) -> WhatsApp
    var fab = document.querySelector('a.fab');
    if (fab) { ext(fab); fab.setAttribute('aria-label', w[0]); fab.innerHTML = svg(WA_ICON, 28); }
    // mobile bar: the e-mail slot becomes WhatsApp
    var mb = document.querySelector('.mbar a[href^="mailto:"]');
    if (mb) { ext(mb); mb.innerHTML = svg(WA_ICON, 21) + w[0]; }
    // pages without a WhatsApp entry point (articles; project pages on mobile): small floating button
    if (!mb) {
      var hasBar = !!document.querySelector('.mbar');
      var st = document.createElement('style');
      st.textContent = '.wa-float{position:fixed;left:24px;bottom:24px;z-index:49;width:54px;height:54px;border-radius:50%;background:#CBB089;color:#081B2D;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 28px rgba(0,0,0,.35)}' +
        '@media (max-width:860px){.wa-float{left:auto;right:12px;width:50px;height:50px;bottom:calc(20px + env(safe-area-inset-bottom,0px))}.wa-float.has-bar{bottom:calc(96px + env(safe-area-inset-bottom,0px))}}' +
        (fab ? '@media (min-width:861px){.wa-float{display:none}}' : '') + '@media print{.wa-float{display:none}}';
      document.head.appendChild(st);
      var fl = document.createElement('a'); fl.className = 'wa-float' + (hasBar ? ' has-bar' : ''); ext(fl);
      fl.setAttribute('aria-label', w[0]); fl.innerHTML = svg(WA_ICON, 27); document.body.appendChild(fl);
    }
    // contact section: WhatsApp + phone rows before the e-mail row
    [].slice.call(document.querySelectorAll('a.wa[href^="mailto:"]')).forEach(function (mail) {
      if (mail.previousElementSibling && mail.previousElementSibling.classList.contains('wa')) return;
      function row(href, icon, label, isExt) {
        var a = mail.cloneNode(true); a.href = href;
        if (isExt) { a.target = '_blank'; a.rel = 'noopener'; }
        var ic = a.querySelector('.wa-ic'); if (ic) ic.innerHTML = svg(icon, 22);
        var st = a.querySelector('strong'); if (st) st.textContent = label;
        var num = st && st.nextElementSibling; if (num) { num.textContent = PHONE_SHOWN; num.setAttribute('dir', 'ltr'); }
        a.style.marginTop = '0'; a.style.borderTop = '0';
        return a;
      }
      var a1 = row(waHref, WA_ICON, w[0], true), a2 = row('tel:+' + PHONE, TEL_ICON, w[1], false);
      a1.style.marginTop = getComputedStyle(mail).marginTop; a1.style.borderTop = '';
      mail.style.marginTop = '0'; mail.style.borderTop = '0';
      mail.parentNode.insertBefore(a1, mail); mail.parentNode.insertBefore(a2, mail);
    });
  }

  // Mobile reveal: the CSS scroll-driven animation (.rv) can leave blocks half-painted on Android Chrome.
  // On small screens it is replaced by a simple fade-in that is triggered once and then left alone.
  function reveal() {
    if (!window.matchMedia('(max-width:860px)').matches) return;
    var els = [].slice.call(document.querySelectorAll('.rv')); if (!els.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var st = document.createElement('style');
    st.textContent = '@media (max-width:860px){.rv{animation:none!important}' +
      (reduce || !('IntersectionObserver' in window) ? '' :
      'html.rvjs .rv:not(.card){opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease}html.rvjs .rv.rv-on:not(.card){opacity:1;transform:none}') + '}';
    document.head.appendChild(st);
    if (reduce || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('rvjs');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rv-on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight) e.classList.add('rv-on'); }); }, 1200);
  }
  function init() {
    try { contactLinks(); } catch (e) {}
    try { reveal(); } catch (e) { document.documentElement.classList.remove('rvjs'); }
    [].slice.call(document.querySelectorAll('form.form')).forEach(function (f) {
      if (!field(f, 'input[type=tel]')) return;
      f.setAttribute('novalidate', '');
      f.style.setProperty('--lead-err', isDark(f) ? '#F2A79C' : '#A3302B');
      f.removeAttribute('onsubmit');
      var btn = f.querySelector('button'); if (!btn) return;
      btn.removeAttribute('onclick'); btn.type = 'submit';
      if (!field(f, 'input[name=website]')) {
        var hp = document.createElement('input');
        hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
        hp.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;opacity:0;pointer-events:none';
        f.appendChild(hp);
      }
      if (LEAD_ENDPOINT) { btn.textContent = L.sendBtn; }
      if (!LEAD_ENDPOINT) {
        btn.textContent = PHONE ? L.waBtn : L.mailBtn;
        if (!f.querySelector('.lead-note')) {
          var n = document.createElement('p'); n.className = 'lead-note'; n.textContent = PHONE ? L.waNote : L.mailNote;
          btn.insertAdjacentElement('beforebegin', n);
        }
      }
      [].slice.call(f.querySelectorAll('input[autocomplete=name],input[type=tel]')).forEach(function (i) {
        i.addEventListener('input', function () { if (i.getAttribute('aria-invalid')) setErr(i, ''); });
      });
      f.addEventListener('submit', function (e) { e.preventDefault(); sendLead(btn); });
    });
  }
  window.sendLead = sendLead;
  window.__leadConfig = { mode: LEAD_ENDPOINT ? 'server' : 'email' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
