/* ==========================================================================
   Noventura Technologies (NT) — Site İçi Anlık Arama (Spotlight Tarzı)
   ========================================================================== */

(function () {
  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (path) => (/^(https?:|mailto:|#)/.test(path) ? path : rootPrefix + path);

  function buildSearchIndex() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    return [
      {
        title: t('navServices'),
        desc: t('svcHeroLead'),
        tag: t('navServices'),
        href: resolvePath('services.html'),
        keywords: 'hizmetlerimiz web mobil yazılım mimari erişilebilirlik noventura technologies nt',
      },
      {
        title: t('svcWebTitle'),
        desc: t('svcWebDesc'),
        tag: t('navServices'),
        href: resolvePath('services.html#web'),
        keywords: 'web platform arayüz frontend performans tasarım sistemi',
      },
      {
        title: t('svcMobileTitle'),
        desc: t('svcMobileDesc'),
        tag: t('navServices'),
        href: resolvePath('services.html#mobile'),
        keywords: 'mobil uygulama ios android capacitor native sistem',
      },
      {
        title: t('svcSysTitle'),
        desc: t('svcSysDesc'),
        tag: t('navServices'),
        href: resolvePath('services.html#systems'),
        keywords: 'özel yazılım api mimari bulut veri altyapı',
      },
      {
        title: t('svcUxTitle'),
        desc: t('svcUxDesc'),
        tag: t('navServices'),
        href: resolvePath('services.html#ux-a11y'),
        keywords: 'erişilebilirlik ux ui wcag çoklu dil tasarım',
      },
      {
        title: t('newsroomEyebrow'),
        desc: t('newsroomTitle'),
        tag: t('navHome'),
        href: resolvePath('index.html#bilgilendirme'),
        keywords: 'haberler bilgilendirme duyuru site rehberi yenilikler',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubUpdates')}`,
        desc: t('nsSubUpdatesDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#hizmet-guncellemeleri'),
        keywords: 'hizmet güncellemeleri yol haritası sıradaki adımlarımız',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubSite')}`,
        desc: t('nsSubSiteDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#site-gelistirmeleri'),
        keywords: 'site geliştirmeleri platform web güncellemeleri',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubCompany')}`,
        desc: t('nsSubCompanyDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#sirket-gelecegi'),
        keywords: 'şirket geleceği noventura technologies nt vizyon',
      },
      {
        title: t('navAbout'),
        desc: t('aboutLead'),
        tag: 'Noventura Technologies',
        href: resolvePath('about.html'),
        keywords: 'hakkımızda şirket ekip mühendislik noventura technologies nt',
      },
      {
        title: t('navFaq'),
        desc: t('helpLead'),
        tag: t('navHelp'),
        href: resolvePath('help.html#sss'),
        keywords: 'yardım sss sıkça sorulan sorular destek dil tema',
      },
      {
        title: t('contactTitle'),
        desc: 'noventuratechnologies@googlegroups.com',
        tag: t('navContact'),
        href: resolvePath('contact.html#destek'),
        keywords: 'iletişim mail e-posta destek proje talebi',
      },
      {
        title: t('navContactFeedback'),
        desc: t('fbSecLead'),
        tag: t('navContact'),
        href: resolvePath('contact.html#geri-bildirim'),
        keywords: 'hata bildir öneri geri bildirim ekran görüntüsü 200 100',
      },
      {
        title: t('navContactTickets'),
        desc: t('ticketsSecLead'),
        tag: t('navContact'),
        href: resolvePath('contact.html#talepler'),
        keywords: 'talepler kayıtlar yanıtlar destek takibi',
      },
      {
        title: t('navPrivacy'),
        desc: t('contactPrivDesc'),
        tag: t('navDocs'),
        href: resolvePath('privacy-policy.html'),
        keywords: 'gizlilik politikası privacy veri koruma yerel depolama',
      },
      {
        title: t('a11yTitle'),
        desc: t('a11ySubtitle'),
        tag: t('a11yBtnLabel'),
        href: '#open-a11y',
        action: 'open-a11y',
        keywords: 'erişilebilirlik accessibility görme işitme motor renk körü kontrast',
      },
      {
        title: t('drawerSiteThemes'),
        desc: t('drawerTitle'),
        tag: t('drawerTitle'),
        href: '#open-settings',
        action: 'open-settings',
        keywords: 'tema aydınlık gece kuzey platin kumtaşı zümrüt okyanus antrasit dil',
      },
    ];
  }

  let modalEl = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.className = 'modal-overlay search-overlay';
    modalEl.id = 'gamma-search-modal';
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.innerHTML = `
      <div class="search-card" role="document">
        <div class="search-input-wrap">
          <svg class="search-lead-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="search" id="gamma-search-input" class="search-input" autocomplete="off" spellcheck="false" />
          <kbd class="search-kbd">ESC</kbd>
        </div>
        <div class="search-results" id="gamma-search-results"></div>
      </div>
    `;
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeSearch();
    });

    const input = modalEl.querySelector('#gamma-search-input');
    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSearch(); return; }
      const links = Array.from(modalEl.querySelectorAll('.search-result-item'));
      if (!links.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); links[0].focus(); }
      else if (e.key === 'Enter') { e.preventDefault(); links[0].click(); }
    });

    return modalEl;
  }

  function normalize(str) {
    return (str || '')
      .toLocaleLowerCase('tr')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i');
  }

  function renderResults(query) {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const container = document.getElementById('gamma-search-results');
    if (!container) return;

    const index = buildSearchIndex();
    const q = normalize(query).trim();
    const items = q
      ? index.filter((item) => normalize(`${item.title} ${item.desc} ${item.tag} ${item.keywords}`).includes(q))
      : index.slice(0, 6);

    if (!items.length) {
      container.innerHTML = `<div class="search-empty">${t('searchNoResults')}</div>`;
      return;
    }

    container.innerHTML = `
      ${!q ? `<div class="search-group-label">${t('searchQuickLabel')}</div>` : ''}
      ${items
        .map(
          (item) => `
        <a href="${item.href}" class="search-result-item" ${item.action ? `data-search-action="${item.action}"` : ''}>
          <div class="search-result-main">
            <div class="search-result-title">${item.title}</div>
            <div class="search-result-desc">${item.desc}</div>
          </div>
          <span class="search-result-tag">${item.tag}</span>
        </a>`
        )
        .join('')}
    `;

    container.querySelectorAll('.search-result-item').forEach((el) => {
      el.addEventListener('click', (e) => {
        const action = el.getAttribute('data-search-action');
        closeSearch();
        if (action === 'open-settings') {
          e.preventDefault();
          document.getElementById('nav-drawer-toggle')?.click();
        } else if (action === 'open-a11y') {
          e.preventDefault();
          window.GAMMA_A11Y?.open?.();
        }
      });
    });
  }

  function openSearch() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const modal = ensureModal();
    const input = modal.querySelector('#gamma-search-input');
    input.placeholder = t('searchPlaceholder');
    input.value = '';
    renderResults('');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => input.focus());
  }

  function closeSearch() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modalEl && modalEl.classList.contains('is-open')) closeSearch();
      else openSearch();
    } else if (e.key === 'Escape' && modalEl && modalEl.classList.contains('is-open')) {
      closeSearch();
    }
  });

  window.GAMMA_SEARCH = { open: openSearch, close: closeSearch };
})();
