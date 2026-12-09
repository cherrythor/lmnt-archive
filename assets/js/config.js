/*
 * Site-only details that the sheet does not hold: images, award colours,
 * short titles for Highlights. Records themselves live in data/records.json,
 * which is exported from the "소장품 목록" sheet.
 */
window.LMNT = window.LMNT || {};

LMNT.config = {
  // Award families. `match` is tested against a record's source (출처 / 어워드).
  awards: [
    { key: 'if', match: /^iF/, name: 'iF Design Award', short: 'iF Design Award', spine: '#C9B37E', spineInk: '#2B2414',
      icon: { logo: 'assets/img/logos/if.svg', tile: '#E30613', pad: 0, fit: 'cover' },
      eyebrow: 'Four wins, 2022–2026' },
    { key: 'reddot', match: /^Red Dot/, name: 'Red Dot Design Award', short: 'Red Dot', spine: '#E30613', spineInk: '#FFFFFF',
      icon: { logo: 'assets/img/logos/reddot-symbol.png', tile: '#FFFFFF', pad: 26, fit: 'contain' },
      eyebrow: 'Four wins, 2022–2026' },
    { key: 'wbds', match: /^World Brand Design/, name: 'World Brand Design Society', short: 'WBDS', spine: '#111111', spineInk: '#FFFFFF',
      icon: { logo: 'assets/img/logos/wbds.svg', tile: '#000000', pad: 0, fit: 'cover' },
      eyebrow: 'Four Silvers, 2024–2026' },
    { key: 'a', match: /^A′/, name: 'A′ Design Award', short: 'A′ Design Award', spine: '#BFC1C4', spineInk: '#1E1E1E',
      icon: { logo: 'assets/img/logos/adesign.png', tile: '#DA0000', pad: 0, fit: 'cover' },
      eyebrow: 'Gold and Bronze, 2025' },
    { key: 'german', match: /^German Design/, name: 'German Design Award', short: 'German Design Award', spine: '#F2C200', spineInk: '#1E1E1E',
      icon: { logo: 'assets/img/logos/gda-symbol.png', tile: '#FBEC4F', pad: 0, fit: 'cover' },
      eyebrow: 'Winner, 2021' },
    { key: 'sema', match: /아시아기호학회/, name: '아시아기호학회 SEMA Award', short: 'SEMA Award', spine: '#7A1F2B', spineInk: '#FFFFFF',
      icon: { letter: 'S', tile: '#7A1F2B', ink: '#FFFFFF' },
      eyebrow: 'First recipient, 2026', body: '최장순 대표' },
    { key: 'nca', match: /국가경쟁력/, name: '국가경쟁력대상', short: '국가경쟁력대상', spine: '#EFE9DC', spineInk: '#3A2E22',
      icon: { letter: 'K', tile: '#EFE9DC', ink: '#3A2E22' },
      eyebrow: 'Special Prize, 2024', body: '최장순 대표' }
  ],

  // Images by archive number.
  images: {
    'AW-2021-001': 'assets/img/awards/AW-2021-001.jpg',
    'AW-2022-001': 'assets/img/awards/AW-2022-001.jpg',
    'AW-2022-002': 'assets/img/awards/AW-2022-002.jpg',
    'AW-2022-003': 'assets/img/awards/AW-2022-003.jpg',
    'AW-2022-004': 'assets/img/awards/AW-2022-004.jpg',
    'AW-2023-001': 'assets/img/awards/AW-2023-001.jpg',
    'AW-2025-001': 'assets/img/awards/AW-2025-001.jpg',
    'AW-2025-002': 'assets/img/awards/AW-2025-002.jpg',
    'AW-2025-003': 'assets/img/awards/AW-2025-003.jpg',
    'AW-2025-004': 'assets/img/awards/AW-2025-004.jpg',
    'AW-2025-005': 'assets/img/awards/AW-2025-005.jpg',
    'AW-2026-001': 'assets/img/awards/AW-2026-001.jpg',
    'AW-2026-002': 'assets/img/awards/AW-2026-002.jpg',
    'AW-2026-003': 'assets/img/awards/AW-2026-003.jpg',
    'AW-2026-004': 'assets/img/awards/AW-2026-004.jpg',
    'AW-2026-005': 'assets/img/awards/AW-2026-005.jpg'
  },

  // Display names in the Awards Hall when a record has no project (personal awards).
  hallNames: {
    'AW-2026-005': 'SEMA Award',
    'AW-2024-001': 'National Competitiveness Award',
    'AW-2026-004': 'LG U+ — Simply. U+'
  },

  // Highlights: the newest records that have an image, with a short title.
  // Add a title here when a new record should appear in Highlights.
  highlights: {
    'AW-2026-005': { title: 'SEMA Award, first recipient', ink: '#F5F5F7', pos: 'center 42%' },
    'AW-2026-004': { title: 'LG U+ rebranding, Red Dot 2026', ink: '#1D1D1F', pos: 'center' },
    'AW-2026-003': { title: 'I3IO packaging, Red Dot 2026', ink: '#F5F5F7', pos: 'center 30%' },
    'AW-2026-002': { title: 'Soomgo rebranding, iF 2026', ink: '#F5F5F7', pos: 'center' },
    'AW-2026-001': { title: 'Parata Air naming, WBDS 2026', ink: '#F5F5F7', pos: 'center' }
  },
  highlightCount: 3,

  // The seven rooms of the intro, in clockwise order from the top.
  // Rooms without a page yet open the catalogue already filtered to their records (`find`).
  rooms: [
    { name: 'Awards', label: '어워드', en: 'Design Awards', test: r => r.type === '어워드' && r.scope === '회사', href: 'awards.html' },
    { name: 'Press', label: '언론 기사', en: 'News, Features', test: r => r.type === '언론 기사' && r.scope === '회사', find: { type: '언론 기사' } },
    { name: 'International', label: '해외 매체', en: 'Global Media', test: r => r.type === '해외 매체', find: { type: '해외 매체' } },
    { name: 'Talks & Lectures', label: '강연·학회', en: 'Talks, Conferences', test: r => r.type === '강연·학회' && r.scope === '회사', find: { type: '강연·학회' } },
    { name: 'Columns', label: '칼럼·기고', en: 'Columns, Essays', test: r => r.type === '칼럼·기고', find: { type: '칼럼·기고' } },
    { name: 'Miscellany', label: '기타', en: 'Other Records', test: r => r.type === '기타' && r.scope === '회사', find: { type: '기타' } },
    { name: 'The Founder', label: '최장순 대표 · 저서, 인터뷰, 강연', en: 'Published, Interview, Lecture', test: r => r.scope === '대표 개인', find: { q: '대표 개인' } }
  ]
};
