/* ════════════════════════════════════════════
   odd.cut media — Analytics & Cookie Consent
   Uses Plausible Analytics (privacy-friendly,
   no cookies by default)
   SETUP: Replace 'oddcut.pt' with your domain
════════════════════════════════════════════ */
(function(){
  'use strict';

  var DOMAIN   = 'oddcut.pt';             /* ← change to your domain */
  var STORAGE  = 'oc_analytics_consent';  /* localStorage key */

  /* ── Cookie banner ── */
  function createBanner(){
    var b = document.createElement('div');
    b.className = 'cookie-banner';
    b.id = 'cookieBanner';
    b.innerHTML =
      '<p class="cookie-banner-text">' +
        '<strong>Utilizamos analytics.</strong> ' +
        'Usamos o Plausible para perceber como o site é utilizado — sem cookies de rastreamento, sem dados pessoais.' +
      '</p>' +
      '<div class="cookie-btns">' +
        '<button class="cookie-btn cookie-btn--decline" id="cookieDecline">Recusar</button>' +
        '<button class="cookie-btn cookie-btn--accept" id="cookieAccept">Aceitar</button>' +
      '</div>';
    document.body.appendChild(b);

    /* Animate in after slight delay */
    setTimeout(function(){ b.classList.add('show'); }, 800);

    document.getElementById('cookieAccept').addEventListener('click', function(){
      setConsent(true);
      hideBanner(b);
      loadPlausible();
    });
    document.getElementById('cookieDecline').addEventListener('click', function(){
      setConsent(false);
      hideBanner(b);
    });
  }

  function hideBanner(b){
    b.style.transform = b.style.transform.includes('translateX')
      ? 'translateX(-50%) translateY(120px)'
      : 'translateY(120px)';
    b.style.opacity = '0';
    setTimeout(function(){ b.remove(); }, 500);
  }

  function setConsent(val){
    try { localStorage.setItem(STORAGE, val ? 'yes' : 'no'); } catch(e){}
  }

  function getConsent(){
    try { return localStorage.getItem(STORAGE); } catch(e){ return null; }
  }

  /* ── Load Plausible ── */
  function loadPlausible(){
    if(document.getElementById('plausible-script')) return;
    var s = document.createElement('script');
    s.id  = 'plausible-script';
    s.defer = true;
    s.dataset.domain = DOMAIN;
    s.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(s);
  }

  /* ── Init ── */
  var consent = getConsent();
  if(consent === 'yes'){
    /* Already accepted — load silently */
    loadPlausible();
  } else if(consent === null){
    /* First visit — show banner */
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', createBanner);
    } else {
      createBanner();
    }
  }
  /* If 'no' — do nothing, respect choice */

})();
