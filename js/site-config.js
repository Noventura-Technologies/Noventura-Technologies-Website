/* ==========================================================================
   Noventura Technologies (NT) — Merkezi Site, Hizmet, Tema ve Haberler Yapılandırması
   ========================================================================== */

window.GAMMA_CONFIG = {
  studioName: 'Noventura Technologies',
  studioShort: 'NT',
  year: 2026,

  contacts: {
    general: { email: 'noventuratechnologies@googlegroups.com' },
    support: { email: 'noventuratechnologies@googlegroups.com' },
    privacy: { email: 'noventuratechnologies@googlegroups.com' },
  },

  /* 8 Kurumsal Sistem Teması (Reklamsız & Oyun Teması İçermez) */
  siteThemes: [
    { id: 'light', nameKey: 'themeLight', dot: '#F7F9FA', accent: '#0F766E' },
    { id: 'dark', nameKey: 'themeDark', dot: '#090D12', accent: '#2DD4BF' },
    { id: 'nordic', nameKey: 'themeNordic', dot: '#0B1522', accent: '#38BDF8' },
    { id: 'platinum', nameKey: 'themePlatinum', dot: '#EEF1F4', accent: '#334155' },
    { id: 'sandstone', nameKey: 'themeSandstone', dot: '#F6F3EE', accent: '#B45309' },
    { id: 'emerald', nameKey: 'themeEmerald', dot: '#07130F', accent: '#10B981' },
    { id: 'ocean', nameKey: 'themeOcean', dot: '#EEF6F9', accent: '#0284C7' },
    { id: 'graphite', nameKey: 'themeGraphite', dot: '#111214', accent: '#F59E0B' },
  ],

  gameThemes: [],

  /* Hizmet Alanları */
  services: [
    {
      id: 'web',
      code: '01',
      titleKey: 'svcWebTitle',
      shortKey: 'svcWebShort',
      descKey: 'svcWebDesc',
      href: 'services.html#web',
    },
    {
      id: 'mobile',
      code: '02',
      titleKey: 'svcMobileTitle',
      shortKey: 'svcMobileShort',
      descKey: 'svcMobileDesc',
      href: 'services.html#mobile',
    },
    {
      id: 'systems',
      code: '03',
      titleKey: 'svcSysTitle',
      shortKey: 'svcSysShort',
      descKey: 'svcSysDesc',
      href: 'services.html#systems',
    },
    {
      id: 'ux-a11y',
      code: '04',
      titleKey: 'svcUxTitle',
      shortKey: 'svcUxShort',
      descKey: 'svcUxDesc',
      href: 'services.html#ux-a11y',
    },
  ],

  /* Haberler & Bilgilendirme (Reklamsız Kurumsal & Site Rehberi Akışı) */
  newsroom: {
    rotationIntervalMs: 8400,
    items: [
      {
        id: 'nt-news-launch',
        category: 'news',
        visual: 'nt-prism',
        imagePath: 'assets/images/news/nt-platform.jpg',
        tagKey: 'ntNewsLaunchTag',
        shortTitleKey: 'ntNewsLaunchShort',
        titleKey: 'ntNewsLaunchTitle',
        descKey: 'ntNewsLaunchDesc',
        ctaKey: 'btnExploreServices',
        statusKey: 'newsStatusActive',
        href: 'services.html',
        accent: '#2DD4BF',
      },
      {
        id: 'nt-news-systems',
        category: 'news',
        visual: 'nt-modules',
        imagePath: 'assets/images/news/nt-systems.jpg',
        tagKey: 'ntNewsSysTag',
        shortTitleKey: 'ntNewsSysShort',
        titleKey: 'ntNewsSysTitle',
        descKey: 'ntNewsSysDesc',
        ctaKey: 'btnInspectArch',
        statusKey: 'newsStatusNew',
        href: 'services.html#mimari-inceleyici',
        accent: '#38BDF8',
      },
      {
        id: 'nt-news-contact',
        category: 'news',
        visual: 'nt-rings',
        imagePath: 'assets/images/news/nt-contact.jpg',
        tagKey: 'ntNewsContactTag',
        shortTitleKey: 'ntNewsContactShort',
        titleKey: 'ntNewsContactTitle',
        descKey: 'ntNewsContactDesc',
        ctaKey: 'btnOpenContact',
        statusKey: 'newsStatusNew',
        href: 'contact.html#geri-bildirim',
        accent: '#5EEAD4',
      },
      {
        id: 'nt-news-a11y',
        category: 'site',
        visual: 'nt-rings',
        imagePath: 'assets/images/news/nt-a11y.jpg',
        tagKey: 'ntNewsA11yTag',
        shortTitleKey: 'ntNewsA11yShort',
        titleKey: 'ntNewsA11yTitle',
        descKey: 'ntNewsA11yDesc',
        ctaKey: 'btnOpenA11y',
        statusKey: 'newsStatusGuide',
        action: 'open-a11y',
        accent: '#34D399',
      },
      {
        id: 'nt-news-roadmap',
        category: 'news',
        visual: 'nt-horizon',
        imagePath: 'assets/images/news/nt-roadmap.jpg',
        tagKey: 'ntNewsRoadmapTag',
        shortTitleKey: 'ntNewsRoadmapShort',
        titleKey: 'ntNewsRoadmapTitle',
        descKey: 'ntNewsRoadmapDesc',
        ctaKey: 'btnExploreRoadmap',
        statusKey: 'newsStatusPlanned',
        href: 'roadmap.html',
        accent: '#7DD3FC',
      },
    ],
  },
};
