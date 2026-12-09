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

  // Names that should find each other in search, in Korean and English.
  // Add a line when a new project, client or medium appears.
  searchAliases: [
    ['lmnt', '엘레멘트', '엘레멘트컴퍼니', 'lmnt company', 'element'],
    ['최장순', 'choi jangsoon', 'jangsoon choi', 'choi', '대표', 'founder', 'ceo'],
    ['어워드', 'award', 'awards', '수상', 'prize', 'winner'],
    ['언론 기사', 'press', 'news', 'article', '기사', '언론'],
    ['해외 매체', 'international', 'global', 'overseas', '해외'],
    ['강연·학회', 'talk', 'talks', 'lecture', 'conference', '강연', '학회', '세미나'],
    ['칼럼·기고', 'column', 'essay', '칼럼', '기고'],
    ['저서', 'book', 'books', 'published', '책', '출간'],
    ['기타', 'other', 'misc'],
    ['lg u+', 'lg uplus', 'lgu+', 'lg유플러스', '엘지유플러스', '유플러스', 'simply. u+', 'simply u+'],
    ['namuh', '나무증권', '나무', 'nh investment', 'nh투자증권', '엔에이치'],
    ['kakao', '카카오', 'kakao ai campus', '카카오 ai 캠퍼스'],
    ['parata', '파라타', '파라타항공', 'parata air'],
    ['hidden hour', '히든아워'],
    ['lotte duty free', '롯데면세점', '롯데'],
    ['soomgo', '숨고'],
    ['8perscent', '에잇퍼센트', '8퍼센트'],
    ['365 days market', '365일장', '삼육오일장'],
    ['stradvision', '스트라드비젼', '스트라드비전'],
    ['barogo', '바로고'],
    ['i3io', '아이쓰리아이오', '오리온', 'orion'],
    ['made in gwangjang', '메이드인광장', '광장시장', '광장'],
    ['skylife', '스카이라이프'],
    ['lmnt schnitt', '엘레멘트슈니트', '슈니트'],
    ['sebasi', '세바시'],
    ['red dot', '레드닷'],
    ['if design', 'if 디자인', '아이에프'],
    ['world brand design', 'wbds', '월드브랜드디자인'],
    ['a′ design', "a' design", 'a design award', '에이디자인'],
    ['german design', '저먼디자인', '독일 디자인'],
    ['sema', '세마', '아시아기호학회', 'semiotic'],
    ['국가경쟁력', 'national competitiveness'],
    ['월간 디자인', 'monthly design', 'design+', '디자인플러스'],
    ['헤이팝', 'heypop'], ['롱블랙', 'longblack'], ['중앙일보', 'joongang'], ['매일경제', 'maeil', 'mk'],
    ['한국경제', 'hankyung'], ['헤럴드경제', 'herald'], ['코리아헤럴드', 'korea herald'], ['조선비즈', 'chosun biz'],
    ['아시아경제', 'asiae', 'asia economy'], ['비즈한국', 'bizhankook', 'bbconf']
  ],


  // The eight rooms of the intro, in clockwise order from the top.
  // Every room but Awards opens its tab in the wunderkammer.
  rooms: [
    { name: 'Awards', label: '어워드', en: 'Design Awards', test: r => r.type === '어워드' && r.scope === '회사' },
    { name: 'Press', label: '언론 기사', en: 'News, Features', test: r => r.type === '언론 기사' && r.scope === '회사', key: 'press', href: 'wunderkammer.html?room=press' },
    { name: 'International', label: '해외 매체', en: 'Global Media', test: r => r.type === '해외 매체', key: 'international', href: 'wunderkammer.html?room=international' },
    { name: 'Talks & Lectures', label: '강연·학회', en: 'Talks, Conferences', test: r => r.type === '강연·학회' && r.scope === '회사', key: 'talks', href: 'wunderkammer.html?room=talks' },
    { name: 'Columns', label: '칼럼·기고', en: 'Columns, Essays', test: r => r.type === '칼럼·기고', key: 'columns', href: 'wunderkammer.html?room=columns' },
    { name: 'Miscellany', label: '기타', en: 'Other Records', test: r => r.type === '기타' && r.scope === '회사', key: 'miscellany', href: 'wunderkammer.html?room=miscellany' },
    { name: 'Books', label: '저서', en: 'Published Books', test: r => r.type === '저서', key: 'books' },
    { name: 'The Founder', label: '최장순 대표 · 인터뷰, 강연', en: 'Interview, Lecture', test: r => r.scope === '대표 개인' && r.type !== '저서', key: 'founder', href: 'wunderkammer.html?room=founder' }
  ],

  // A short introduction shown on a record's page (books for now), in our own words.
  intros: {
    // Awards: what the project is, in about three lines, summarised from the award page (or the client's announcement).
    "AW-2022-001": "A grocery store in Gwangjang Market, Seoul's oldest traditional market, rebranded for a younger generation that tends to stay away from old markets. It brought contemporary design into a traditional Korean market for the first time and drew more young visitors.",
    "AW-2022-002": "A wine bar opened in Gwangjang Market, a long-established market that had never had one. The identity mixes the market's history with a modern sensibility and was shaped with care for the merchants already working there.",
    "AW-2022-003": "The space for Hidden Hour, a rooftop wine bar in Gwangjang Market. Red light and the bar's wordmark bring a new evening energy to one of Seoul's oldest traditional markets.",
    "AW-2022-004": "Lotte Duty Free's rebrand to move beyond travel retail toward travel experience, aimed at the independent travel Gen MZ prefers. An air balloon, flexing into circles, squares and rhombuses, stands for free travel, with the new slogan Discover your story.",
    "AW-2025-001": "A Global AI Basecamp that trains AI talent and opens its doors to local communities and the digitally excluded. A single circle morphs into many icons, and Trans Blue, a counterpart to Kakao yellow, runs through a system built on universal design.",
    "AW-2025-004": "Kakao's campus for nurturing AI talent, open to employees, neighbours, civic groups and people left behind by digital change. Its visual identity deliberately steps away from the familiar Kakao brand to give the campus a voice of its own.",
    "AW-2025-002": "A pop-up at The Hyundai Seoul for Namuh's round-the-clock overseas stock trading. Built on investment as a journey, visitors pass through departures, currency exchange, a duty-free reward zone and arrivals, in an airport that never closes, like the service.",
    "AW-2025-003": "Barogo, a Korean delivery platform, recast as Meta Logistics around Vitality: a better life for riders and value for local communities. A flag-shaped B and Vital Orange, with wider reflective strips, make riders safer on the road.",
    "AW-2025-005": "A rebrand that turns a stock-trading app into a growth platform for Millennials and Gen Z. Its concept, Daily Shift, turns everyday spending into steps toward the future, told through playful illustration and a door motif for new opportunities.",
    "AW-2026-001": "Parata comes from 파랗다, the Korean word for a clear, bright blue that also suggests a fresh start; PARA- hints at going beyond, and the Italian parata at a festive parade. The brand is built on Customer Obsession, with the essence The Happier Journey.",
    "AW-2026-002": "Soomgo, Korea's expert-matching app, moves from one-off problem solving to lifelong personal growth. The focus shifts from quality of service to quality of life, with strategy and identity unified under the essence Life Progress.",
    "AW-2026-003": "A toothpaste tube with a recessed I3 monogram and a wide, flat base that stands upright for hygienic storage. A protruding orange tab works as a lever for opening and closing, and colour codes separate Sensitive, Whitening and Gum Care.",
    "AW-2026-004": "As AI and telecom make daily life easier yet more complex, LG U+ treated that complexity as the experience problem to solve. Rather than putting technology first, the rebrand realigned its philosophy, language and visual system around clarity: Simply. U+.",
    "AW-2026-005": "Choe Jangsoon is the first recipient of the SEMA Award, given by the Asian semiotics association at ACS 2026 in India, for bringing semiotics and philosophy into corporate brand strategy.",
    "AW-2021-001": "8PerScent is a detergent brand built around scent, turning an everyday chore into a refreshing moment. Colours, patterns and type shift with each scent, product name and mood, so the key visual and packaging tell the story of the fragrance.",
    "AW-2023-001": "StradVision redefined from a camera software maker to a Vision AI company. The rebrand sets out to make Vision AI for all, extending everyone's experience of moving toward a better life without exclusion, and to raise the company's value and its people's sense of mission.",
    "AW-2024-001": "Choe Jangsoon received the Entrepreneurship Special Award at the 7th National Competitiveness Awards 2024, hosted by the National Competitiveness Innovation Committee and organised by the Korea Marketing Association and Consumer Evaluation.",
    // Books
    'BK-2017-001': '업(業)의 본질에서 출발해 브랜드 컨셉을 찾아가는 방법을 인문학의 시선으로 정리한 첫 책. 실제 브랜딩 프로젝트를 사례로, 경영과 인문학이 현장에서 어떻게 만나는지 보여준다.',
    'BK-2018-001': '좋은 기획은 일상의 습관에서 나온다는 생각으로, 관찰하고 질문하고 생각을 다듬는 크리에이티브 디렉터의 방법을 모았다. 기획자·마케터에게 오래 읽혀 온 책으로, 2023년 개정판이 나왔다.',
    'BK-2020-001': '물건이 아니라 의미를 파는 법. 기호학을 바탕으로 브랜드에 담긴 의미를 찾고, 옮기고, 넓혀 가는 사고법을 국내외 브랜드 사례와 함께 풀었다.',
    'BK-2023-001': '길에 떨어진 전단처럼 그냥 지나치기 쉬운 일상의 장면에서 기획의 단서를 읽어내는 책. 관점만 바꾸면 누구나 생활 속에서 크리에이티브를 연습할 수 있다고 말한다.'
  }
};
