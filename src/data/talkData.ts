import type { CityInfo, PollQuestion, SlideContent, TimelineMilestone } from '../types/presentation';

export const CITIES: CityInfo[] = [
  {
    id: 'kerala',
    name: { ml: 'കേരളം', en: 'Kerala' },
    country: 'India',
    lat: 10.5276,
    lon: 76.2144,
    highlightNote: {
      ml: 'പടിഞ്ഞാറിൽ നിന്ന് ~22° വടക്കോട്ട് (ഏകദേശം 292°)',
      en: '~22° north of West (approx. 292°)',
    },
  },
  {
    id: 'new_york',
    name: { ml: 'ന്യൂയോർക്ക്', en: 'New York' },
    country: 'USA',
    lat: 40.7128,
    lon: -74.006,
    highlightNote: {
      ml: 'പരന്ന ഭൂപടത്തിൽ കിഴക്ക്-തെക്ക്, എന്നാൽ ഗ്ലോബിൽ വടക്കുകിഴക്ക് (~58°)!',
      en: 'Flat map says East-Southeast, globe says Northeast (~58°)!',
    },
  },
  {
    id: 'chennai',
    name: { ml: 'ചെന്നൈ', en: 'Chennai' },
    country: 'India',
    lat: 13.0827,
    lon: 80.2707,
    highlightNote: {
      ml: 'പടിഞ്ഞാറിൽ നിന്ന് ~18° വടക്കോട്ട് (ഏകദേശം 288°)',
      en: '~18° north of West (approx. 288°)',
    },
  },
  {
    id: 'london',
    name: { ml: 'ലണ്ടൻ', en: 'London' },
    country: 'UK',
    lat: 51.5074,
    lon: -0.1278,
    highlightNote: {
      ml: 'തെക്കുകിഴക്ക് ഭാഗത്തേക്ക് (~119°)',
      en: 'Southeast toward Makkah (~119°)',
    },
  },
  {
    id: 'tokyo',
    name: { ml: 'ടോക്കിയോ', en: 'Tokyo' },
    country: 'Japan',
    lat: 35.6762,
    lon: 139.6503,
    highlightNote: {
      ml: 'പടിഞ്ഞാറ്-വടക്കുപടിഞ്ഞാറ് (~293°)',
      en: 'West-Northwest (~293°)',
    },
  },
  {
    id: 'sydney',
    name: { ml: 'സിഡ്നി', en: 'Sydney' },
    country: 'Australia',
    lat: -33.8688,
    lon: 151.2093,
    highlightNote: {
      ml: 'ദക്ഷിണാർദ്ധഗോളത്തിൽ നിന്ന് പടിഞ്ഞാറോട്ട് (~278°)',
      en: 'Nearly due West from the south (~278°)',
    },
  },
];

export const SLIDES: SlideContent[] = [
  {
    id: 0,
    themeKey: 'oceanAmber',
    imageUrl: '/src/assets/images/slide_ocean_dhow_1797267279919.jpg',
    imageAlt: 'Traditional wooden merchant dhow sailing the Indian Ocean at sunset',
    chapter: 'Cover',
    shortTitle: { ml: 'കവർ പേജ്', en: 'Cover' },
    title: {
      ml: 'നടുക്കടലിലെ ചോദ്യം',
      en: 'Qibla & the Sphere',
    },
    lead: {
      ml: 'ഗോളീയ ത്രികോണമിതി കൊണ്ട് ഖിബ്‌ല ദിശ കണ്ടെത്തിയ കഥ — ആയിരം വർഷം മുമ്പത്തെ ഒരു യഥാർത്ഥ ഗണിത സമസ്യ.',
      en: 'How spherical trigonometry solved the Qibla direction across a curved Earth.',
    },
    bullets: [],
    speakerNote: {
      ml: 'സ്വാഗതം! ഇന്ന് നമ്മൾ കാണാൻ പോകുന്നത് "നടുക്കടലിലെ ചോദ്യം" — ആയിരം വർഷം മുമ്പ് ഇന്ത്യൻ മഹാസമുദ്രത്തിലെ ഒരു കച്ചവടക്കപ്പലിൽ ഉയർന്ന ചോദ്യം ഗണിതം കൊണ്ട് എങ്ങനെ പരിഹരിച്ചു എന്നാണ്.',
      en: 'Welcome everyone. Hold on this cover frame while introducing the title: "The Question in the Middle of the Ocean."',
    },
    accent: '#FCD34D',
    visualType: 'cover-start',
    bubblePos: { x: 10, y: 18 },
    bubbleSize: 132,
  },
  {
    id: 1,
    themeKey: 'oceanAmber',
    imageUrl: '/src/assets/images/slide_ocean_dhow_1797267279919.jpg',
    imageAlt: 'Traditional wooden merchant dhow sailing the Indian Ocean at Maghrib sunset',
    chapter: 'Slide 01',
    shortTitle: { ml: 'നടുക്കടലിലെ ചോദ്യം', en: 'Ocean Mystery' },
    title: {
      ml: 'നടുക്കടലിലെ ചോദ്യം',
      en: 'The Question in the Middle of the Ocean',
    },
    lead: {
      ml: 'ആയിരം വർഷങ്ങൾ മുമ്പ്, ഇന്ത്യൻ മഹാസമുദ്രത്തിലൂടെ സഞ്ചരിച്ച ഒരു കച്ചവടക്കപ്പലിൽ ഉയർന്ന യഥാർത്ഥ ഗണിത ചോദ്യം.',
      en: 'A real navigation and mathematics puzzle aboard a merchant ship sailing the Indian Ocean 1,000 years ago.',
    },
    bullets: [
      {
        id: 's1-b1',
        label: { ml: 'ആഴ്ചകളായി കടൽ മാത്രം', en: 'Weeks at open sea' },
        detail: {
          ml: 'ചുറ്റും എങ്ങും വെള്ളം, കര കാണാനേ ഇല്ല. ഒരു വൈകുന്നേരം സൂര്യൻ താഴുന്നു.',
          en: 'Endless water in every direction with no coastline or landmark in sight as the sun sets.',
        },
        metric: '~1000 yrs ago',
      },
      {
        id: 's1-b2',
        label: { ml: 'മഗ്‌രിബ് നമസ്കാര സമയം', en: 'Time for Maghrib prayer' },
        detail: {
          ml: 'യാത്രക്കാർ നമസ്കരിക്കാൻ നിന്നു. അപ്പോൾ ഒരാൾ ചോദിച്ചു: "ഖിബ്‌ല ഏത് ഭാഗത്താണ്?"',
          en: 'Travelers lined up to pray and one asked: "Which direction is the Qibla?"',
        },
      },
      {
        id: 's1-b3',
        label: { ml: 'പള്ളിയില്ലാത്ത കടൽ', en: 'No mosque, no clue' },
        detail: {
          ml: 'പള്ളിയിലാണെങ്കിൽ പ്രശ്നമില്ല; പള്ളി ഖിബ്‌ലയിലേക്ക് തിരിഞ്ഞാണ് പണിതത്. ഇവിടെ അടയാളമില്ല.',
          en: 'On land a mosque guides you, but on open waves there are no landmarks—only sky and math.',
        },
      },
      {
        id: 's1-b4',
        label: { ml: 'ഗണിതത്തിന്റെ പരിഹാരം', en: 'Solved by mathematics' },
        detail: {
          ml: 'ഇത് ഒരു കഥയാണ്, പക്ഷേ പ്രശ്നം യഥാർത്ഥമായിരുന്നു. ഗണിതം കൊണ്ട് അത് എങ്ങനെ പരിഹരിച്ചു എന്നാണ് ഇന്ന് കാണുന്നത്.',
          en: 'Today we uncover how mathematicians solved this exact real-world puzzle across a curved Earth.',
        },
      },
    ],
    speakerNote: {
      ml: 'ഒരു കഥ പറയാം, ഒരിക്കൽ, ആയിരം വർഷങ്ങൾ മുമ്പ്, ഒരു കച്ചവടക്കപ്പൽ ഇന്ത്യൻ മഹാസമുദ്രത്തിലൂടെ പോവുകയായിരുന്നു. ആഴ്ചകളായി കടൽ മാത്രം. ഒരു വൈകുന്നേരം സൂര്യൻ താഴ്ന്നു. മഗ്‌രിബ് സമയമായി. അപ്പോൾ ഒരാൾ ചോദിച്ചു, "ഖിബ്‌ല ഏത് ഭാഗത്താണ്?"',
      en: 'Open with the vivid sunset ship scene. Pause right after asking "Which direction is the Qibla?" so the audience feels the real puzzle.',
    },
    accent: '#E5B55C',
    visualType: 'ocean',
    bubblePos: { x: 18, y: 34 },
    bubbleSize: 162,
  },
  {
    id: 2,
    themeKey: 'sapphireCyan',
    imageUrl: '/src/assets/images/slide_kaaba_makkah_1797267300652.jpg',
    imageAlt: 'The Kaaba inside Masjid al-Haram in Makkah glowing softly at twilight',
    chapter: 'Slide 02',
    shortTitle: { ml: 'ഖിബ്‌ല ദിശ', en: 'What Is Qibla' },
    title: {
      ml: 'മക്കയിലേക്കുള്ള കൃത്യമായ ദിശ',
      en: 'Finding Makkah from Thousands of Kilometers Away',
    },
    lead: {
      ml: 'ലോകത്തെവിടെയായാലും നമസ്കരിക്കുമ്പോൾ മുസ്‌ലിംകൾ മക്കയിലെ കഅ്ബയുടെ ഭാഗത്തേക്ക് തിരിയുന്നു.',
      en: 'Wherever Muslims pray around the globe, they orient toward the Kaaba in Makkah.',
    },
    bullets: [
      {
        id: 's2-b1',
        label: { ml: 'അടുത്താണെങ്കിൽ എളുപ്പം', en: 'Easy up close' },
        detail: {
          ml: 'മക്കയുടെ അടുത്താണെങ്കിൽ കഅ്ബ കണ്ണിന് മുന്നിൽ തന്നെയുണ്ട്.',
          en: 'When standing near Makkah, the Kaaba is directly in your line of sight.',
        },
      },
      {
        id: 's2-b2',
        label: { ml: 'ആയിരക്കണക്കിന് കിലോമീറ്റർ അകലെ', en: 'Thousands of km away' },
        detail: {
          ml: 'കേരളത്തിൽ നിന്നോ, അമേരിക്കയിൽ നിന്നോ, ചെന്നൈയിൽ നിന്നോ എങ്ങനെ കൃത്യമായി തിരിയും?',
          en: 'From Kerala (~3,950 km), Chennai (~4,420 km), or New York (~10,300 km), sight fails.',
        },
        metric: '3,950 km',
      },
      {
        id: 's2-b3',
        label: { ml: 'എല്ലായിടത്തും വ്യത്യസ്ത ദിശ', en: 'Different direction everywhere' },
        detail: {
          ml: 'ലോകത്തിന്റെ വിവിധ കോണുകളിൽ നിന്നുള്ള രേഖകൾ മക്കയിൽ സംഗമിക്കുന്നു.',
          en: 'Click cities on the right to see how every region points at a completely different angle.',
        },
      },
    ],
    speakerNote: {
      ml: 'മക്കയുടെ അടുത്താണെങ്കിൽ എളുപ്പം. പക്ഷേ കേരളത്തിൽ നിന്നോ, അമേരിക്കയിൽ നിന്നോ, ചെന്നൈയിൽ നിന്നോ ആയാലോ? ആയിരക്കണക്കിന് കിലോമീറ്റർ അകലെയുള്ള ഒരു സ്ഥലത്തേക്ക് എങ്ങനെ കൃത്യമായി തിരിയും?',
      en: 'Highlight distance rays converging on Makkah. Click New York vs Kerala vs Tokyo to show dramatic angle shifts.',
    },
    accent: '#22D3EE',
    visualType: 'global-rays',
    bubblePos: { x: 40, y: 22 },
    bubbleSize: 148,
  },
  {
    id: 3,
    themeKey: 'amberSunset',
    imageUrl: '/src/assets/images/diagram_flat_vs_round_draw_1797334149633.jpg',
    imageAlt: 'പരന്ന ഭൂപടവും ഉരുണ്ട ഗ്ലോബും തമ്മിലുള്ള വ്യത്യാസം കാണിക്കുന്ന ചിത്രീകരണം',
    chapter: 'Slide 03',
    shortTitle: { ml: 'ഭൂപട ചിത്രീകരണം', en: 'Map Drawings' },
    title: {
      ml: 'ഉരുണ്ട ഭൂമിയും പരന്ന ഭൂപടവും',
      en: 'Drawing a Round Earth Flat',
    },
    lead: {
      ml: 'ഒരു ഉരുണ്ട പന്ത് പോലുള്ള ഭൂമിയെ പരന്ന കടലാസിൽ വരയ്ക്കുമ്പോൾ രൂപവും ദിശയും ദൂരവും എങ്ങനെ മാറുന്നു എന്ന് ഈ ചിത്രങ്ങൾ കാണിക്കുന്നു.',
      en: 'These drawings show how peeling a round sphere onto flat paper distorts shapes, paths, and angles.',
    },
    bullets: [
      {
        id: 's3draw-b1',
        label: { ml: 'ഉരുണ്ട ഭൂമിയെ തുറന്നു വിടൽ', en: 'Peeling the sphere' },
        detail: {
          ml: 'ഒരു ഗ്ലോബിനെ ഓറഞ്ച് തൊലി പോലെ വെട്ടി പരത്തിയാൽ ധ്രുവങ്ങൾക്ക് അരികെ വലിയ വിടവുകളും വലിയ വലിവും ഉണ്ടാകും.',
          en: 'Unfolding a globe like orange-peel gores leaves gaps that flat maps stretch near the poles.',
        },
      },
      {
        id: 's3draw-b2',
        label: { ml: 'പരന്ന ഭൂപടത്തിലെ തെറ്റായ വര', en: 'Straight line illusion' },
        detail: {
          ml: 'രണ്ടാമത്തെ ചിത്രത്തിൽ, ന്യൂയോർക്കിൽ നിന്ന് മക്കയിലേക്ക് ചുവന്ന നേർവര കിഴക്ക്-തെക്കോട്ട് തോന്നുന്നു.',
          en: 'On the flat sheet, the dashed red straight line appears to point East-Southeast.',
        },
      },
      {
        id: 's3draw-b3',
        label: { ml: 'ഗ്ലോബിലെ ശരിയായ വളഞ്ഞ വഴി', en: 'True curved path' },
        detail: {
          ml: 'യഥാർത്ഥ ഉരുണ്ട ഗ്ലോബിൽ, പച്ച വര വടക്കോട്ട് വളഞ്ഞ് യൂറോപ്പിന് മുകളിലൂടെ കുറഞ്ഞ ദൂരത്തിൽ മക്കയിൽ എത്തുന്നു.',
          en: 'On the round globe, the green great-circle arc bends north over the Atlantic for the shortest route.',
        },
      },
    ],
    speakerNote: {
      ml: 'ഒരു ഉരുണ്ട ഭൂമിയെ പരന്ന ഭൂപടത്തിലേക്ക് മാറ്റുമ്പോൾ എന്ത് സംഭവിക്കും എന്ന് ഈ രണ്ട് ചിത്രങ്ങൾ വ്യക്തമായി കാണിച്ചു തരും. ചുവന്ന നേർവര തെറ്റായ വഴിയാണ്; പച്ച വളഞ്ഞ വരയാണ് യഥാർത്ഥ ഏറ്റവും ചെറിയ വഴി.',
      en: 'Point first to the orange-peel projection unfolding, then compare the dashed red flat line against the glowing green curved globe arc.',
    },
    accent: '#FBBF24',
    visualType: 'map-drawings',
    bubblePos: { x: 52, y: 26 },
    bubbleSize: 162,
  },
  {
    id: 4,
    themeKey: 'amberSunset',
    imageUrl: '/src/assets/images/slide_globe_map_1797267279771.jpg',
    imageAlt: 'Antique brass globe compared next to a flat Mercator world map',
    chapter: 'Slide 04',
    shortTitle: { ml: 'പരന്ന ഭൂപടത്തിന്റെ കെണി', en: 'Flat Map Trap' },
    title: {
      ml: 'ഭൂമി പരന്നതല്ല, ഉരുണ്ടതാണ്',
      en: 'Why a Flat Map Gives the Wrong Answer',
    },
    lead: {
      ml: 'ഒരു പരന്ന ഭൂപടം നോക്കി നേർവര വരച്ചാൽ ദിശ തെറ്റും. ഉരുണ്ട ഭൂമിക്ക് ഉരുണ്ട ഭൂമിയുടെ കണക്ക് വേണം.',
      en: 'Drawing a straight line on a flat map misleads you. On a sphere, the shortest path curves!',
    },
    bullets: [
      {
        id: 's3-b1',
        label: { ml: 'പരന്ന ഭൂപടത്തിലെ തെറ്റ്', en: 'The flat-map illusion' },
        detail: {
          ml: 'ന്യൂയോർക്കിൽ നിന്ന് മക്കയിലേക്ക് പരന്ന മാപ്പിൽ നേർവര വരച്ചാൽ അത് കിഴക്ക്-തെക്കോട്ട് തോന്നും.',
          en: 'On a flat Mercator map, New York to Makkah looks East-Southeast (~103°).',
        },
        metric: '~103° ESE',
      },
      {
        id: 's3-b2',
        label: { ml: 'ഗ്ലോബിലെ ഏറ്റവും ചെറിയ വഴി', en: 'Shortest path on a globe' },
        detail: {
          ml: 'ഗ്ലോബിൽ ഏറ്റവും ചെറിയ വഴി ഒരു വളഞ്ഞ വരയാണ് (Great Circle) — അത് വടക്കുകിഴക്ക് ഭാഗത്തേക്കാണ്.',
          en: 'The true great-circle arc arches north over the Atlantic toward Europe (~58° NE)!',
        },
        metric: '~58° NE',
      },
      {
        id: 's3-b3',
        label: { ml: '45° വരെ വ്യത്യാസം!', en: 'A massive 45° error' },
        detail: {
          ml: 'പരന്ന ഭൂപടം നോക്കിയാൽ 45 ഡിഗ്രിയോളം തെറ്റിപ്പോകും. അതുകൊണ്ടാണ് ഗോളത്തിന്റെ ഗണിതം ആവശ്യമായത്.',
          en: 'Trusting the flat map misses the Kaaba by ~45°. Curved Earth requires curved geometry.',
        },
      },
    ],
    speakerNote: {
      ml: 'ഈ ഇടത് ഭൂപടം നോക്കൂ. ന്യൂയോർക്കിൽ നിന്ന് മക്കയിലേക്ക് നേർവര വരച്ചാൽ കിഴക്കോട്ട്, സ്വൽപ്പം തെക്കോട്ട് എന്ന് തോന്നും. എന്നാൽ വലത്തെ ഗ്ലോബ് നോക്കൂ: ന്യൂയോർക്കിലെ ഖിബ്‌ല ഏകദേശം വടക്കുകിഴക്ക് ആണ്!',
      en: 'Switch to New York and drag the 3D globe right next to the flat map! Ask the audience poll before revealing!',
    },
    accent: '#F59E0B',
    visualType: 'flat-vs-globe',
    bubblePos: { x: 64, y: 31 },
    bubbleSize: 168,
  },
  {
    id: 5,
    themeKey: 'emeraldTeal',
    imageUrl: '/src/assets/images/slide_brass_astrolabe_1797267280880.jpg',
    imageAlt: 'Engraved Islamic brass astrolabe and precision divider on spherical geometry parchment',
    chapter: 'Slide 05',
    shortTitle: { ml: 'ഗോളീയ ത്രികോണമിതി', en: 'Spherical Triangle' },
    title: {
      ml: 'അൽ-ബിറൂനിയും ഗോളീയ ത്രികോണമിതിയും',
      en: "Al-Biruni's Spherical Triangle",
    },
    lead: {
      ml: 'മുസ്‌ലിം ഗണിതജ്ഞരും ജ്യോതിശാസ്ത്രജ്ഞരും ഗോളത്തിൽ വരച്ച ഒരു ത്രികോണം ഉപയോഗിച്ചാണ് ഈ പ്രശ്നം പരിഹരിച്ചത്.',
      en: 'Astronomers like Al-Biruni linked three points on Earth with curved arcs to unlock the Qibla angle.',
    },
    bullets: [
      {
        id: 's4-b1',
        label: { ml: 'മൂന്ന് ബിന്ദുക്കൾ', en: 'Three points on the globe' },
        detail: {
          ml: 'ഒന്ന്: ഉത്തരധ്രുവം. രണ്ട്: മക്ക. മൂന്ന്: നമ്മൾ നിൽക്കുന്ന സ്ഥലം.',
          en: '1. The North Pole, 2. Makkah, and 3. Your current location on Earth.',
        },
      },
      {
        id: 's4-b2',
        label: { ml: 'നമുക്ക് അറിയാവുന്ന 3 അളവുകൾ', en: 'Three known measurements' },
        detail: {
          ml: 'ധ്രുവത്തിൽ നിന്ന് നമ്മളിലേക്കുള്ള ദൂരം, ധ്രുവത്തിൽ നിന്ന് മക്കയിലേക്കുള്ള ദൂരം, ധ്രുവത്തിലെ രേഖാംശ കോൺ.',
          en: 'Colatitude to you, colatitude to Makkah, and the longitude difference angle at the Pole.',
        },
      },
      {
        id: 's4-b3',
        label: { ml: '180° ന് മുകളിലുള്ള ത്രികോണം!', en: 'Angles add up to > 180°' },
        detail: {
          ml: 'പരന്ന കടലാസിൽ ത്രികോണത്തിന്റെ മൂന്ന് കോൺ കൂട്ടിയാൽ 180°. പക്ഷേ ഗോളത്തിൽ അത് 180° ൽ കൂടുതൽ വരും!',
          en: 'On flat paper, angles always total 180°. On a sphere, the sum exceeds 180° — spherical excess!',
        },
        metric: '> 180°',
      },
    ],
    speakerNote: {
      ml: 'അൽ-ബിറൂനിയെ പോലുള്ളവർ ഇതിൽ വലിയ പങ്ക് വഹിച്ചു. ഗ്ലോബിൽ മൂന്ന് സ്ഥലം എടുക്കുന്നു: ഉത്തരധ്രുവം, മക്ക, നമ്മൾ നിൽക്കുന്ന സ്ഥലം. രസമുള്ള കാര്യം: ഗോളത്തിലെ ത്രികോണത്തിന്റെ കോണുകൾ കൂട്ടിയാൽ 180° ൽ കൂടുതൽ വരും!',
      en: 'Rotate the interactive spherical triangle on the globe and point out the live angle sum counter always exceeding 180°.',
    },
    accent: '#34D399',
    visualType: 'spherical-triangle',
    bubblePos: { x: 28, y: 66 },
    bubbleSize: 164,
  },
  {
    id: 6,
    themeKey: 'sapphireCyan',
    imageUrl: '/src/assets/images/diagram_compass_working_1797334148958.jpg',
    imageAlt: 'ഭൂമിയുടെ കാന്തികമണ്ഡലവും കോമ്പസ് സൂചിയുടെ പ്രവർത്തനവും കാണിക്കുന്ന ചിത്രം',
    chapter: 'Slide 06',
    shortTitle: { ml: 'കോമ്പസിന്റെ പ്രവർത്തനം', en: 'Compass Working' },
    title: {
      ml: 'കോമ്പസ് എങ്ങനെ പ്രവർത്തിക്കുന്നു?',
      en: 'How a Magnetic Compass Finds Direction',
    },
    lead: {
      ml: 'ഭൂമി ഒരു വലിയ കാന്തം പോലെ പ്രവർത്തിക്കുന്നു. ആ കാന്തിക രേഖകളോടൊപ്പം ചേർന്ന് നിന്നാണ് കോമ്പസിലെ സൂചി എപ്പോഴും വടക്ക് ദിശ കാണിക്കുന്നത്.',
      en: 'Earth acts like a giant magnet; a free-spinning compass needle aligns with its field lines to point North.',
    },
    bullets: [
      {
        id: 's6comp-b1',
        label: { ml: 'ഭൂമിയുടെ കാന്തികമണ്ഡലം', en: 'Earth’s magnetic field' },
        detail: {
          ml: 'ഭൂമിയുടെ ഉൾക്കാമ്പ് സൃഷ്ടിക്കുന്ന കാന്തിക രേഖകൾ ദക്ഷിണധ്രുവത്തിൽ നിന്ന് ഉത്തരധ്രുവത്തിലേക്ക് ഒഴുകുന്നു.',
          en: 'Invisible dipole field lines arc smoothly from pole to pole around the entire planet.',
        },
      },
      {
        id: 's6comp-b2',
        label: { ml: 'കാന്തിക സൂചി വടക്കോട്ട്', en: 'Needle locks to North' },
        detail: {
          ml: 'കോമ്പസിനകത്തെ ഭാരമില്ലാത്ത കാന്തിക സൂചി തടസ്സമില്ലാതെ കറങ്ങി എപ്പോഴും വടക്ക് (0°) ദിശയിൽ നിൽക്കുന്നു.',
          en: 'The balanced red tip rotates freely until it lines up directly with magnetic North (0°).',
        },
        metric: 'N = 0°',
      },
      {
        id: 's6comp-b3',
        label: { ml: 'കോൺ അളന്ന് ഖിബ്‌ലയിലേക്ക്', en: 'Turning to Qibla angle' },
        detail: {
          ml: 'വടക്ക് 0° അടിസ്ഥാനമാക്കി ഗണിതത്തിൽ കിട്ടിയ കോൺ (ഉദാ: കേരളത്തിൽ 292°) തിരിഞ്ഞാൽ മക്കയുടെ കൃത്യമായ ദിശ കിട്ടും.',
          en: 'Once North (0°) is locked, reading clockwise to the solved angle (e.g. 292°) aims straight at Makkah.',
        },
        metric: '292°',
      },
    ],
    speakerNote: {
      ml: 'ഗോളീയ ത്രികോണം വഴി നമുക്ക് കിട്ടിയത് വടക്കിൽ നിന്ന് എത്ര ഡിഗ്രി തിരിയണം എന്ന ഉത്തരമാണ്. കോമ്പസിലെ സൂചി ഭൂമിയുടെ കാന്തികശക്തി കൊണ്ട് വടക്ക് കാണിക്കുന്നു; അവിടെ നിന്ന് നമ്മൾ 292 ഡിഗ്രി അളക്കുന്നു!',
      en: 'Show the Earth dipole field on the left and trace how the brass compass needle finds North before measuring the golden Qibla arc.',
    },
    accent: '#38BDF8',
    visualType: 'compass-working',
    bubblePos: { x: 42, y: 72 },
    bubbleSize: 158,
  },
  {
    id: 7,
    themeKey: 'royalViolet',
    imageUrl: '/src/assets/images/slide_kerala_coast_1797267281065.jpg',
    imageAlt: 'Kerala Malabar coastline looking west across the Arabian Sea at dusk',
    chapter: 'Slide 07',
    shortTitle: { ml: 'കേരളത്തിന്റെ കണക്ക്', en: 'Kerala: 292°' },
    title: {
      ml: 'കേരളത്തിൽ നിന്ന് 292 ഡിഗ്രി',
      en: "Solving Kerala's Qibla Bearing: 292°",
    },
    lead: {
      ml: 'കേരളത്തിന്റെ മൂന്ന് അളവുകൾ ഗോളീയ ത്രികോണത്തിൽ ഇട്ടാൽ കിട്ടുന്ന ഉത്തരം ഏകദേശം 292 ഡിഗ്രിയാണ്.',
      en: 'Plugging Kerala’s three real values into the spherical triangle yields an exact bearing of ~292°.',
    },
    bullets: [
      {
        id: 's5-b1',
        label: { ml: 'ഉത്തരധ്രുവം → കേരളം ≈ 80°', en: 'North Pole → Kerala ≈ 80°' },
        detail: {
          ml: 'കേരളത്തിന്റെ അക്ഷാംശം ~10°N ആയതിനാൽ ധ്രുവത്തിൽ നിന്ന് 90° − 10° ≈ 80°.',
          en: 'Kerala sits near 10.5°N, so its colatitude from the North Pole is ~79.5° (~80°).',
        },
        metric: '~80°',
      },
      {
        id: 's5-b2',
        label: { ml: 'ഉത്തരധ്രുവം → മക്ക ≈ 69°', en: 'North Pole → Makkah ≈ 69°' },
        detail: {
          ml: 'മക്കയുടെ അക്ഷാംശം ~21°N ആയതിനാൽ ധ്രുവത്തിൽ നിന്ന് 90° − 21° ≈ 69°.',
          en: 'Makkah sits at 21.4°N, giving a colatitude of ~68.6° (~69°).',
        },
        metric: '~69°',
      },
      {
        id: 's5-b3',
        label: { ml: 'ധ്രുവത്തിലെ കോൺ ≈ 36°', en: 'Longitude gap Δλ ≈ 36°' },
        detail: {
          ml: 'കേരളവും മക്കയും തമ്മിലുള്ള കിഴക്ക്-പടിഞ്ഞാറ് വ്യത്യാസം ഏകദേശം 36 ഡിഗ്രിയാണ്.',
          en: 'East–west difference between 76.2°E and 39.8°E is ~36.4°.',
        },
        metric: '~36°',
      },
      {
        id: 's5-b4',
        label: { ml: 'ഉത്തരം: 292° (പടിഞ്ഞാറ്-വടക്ക്)', en: 'Result: 292° WNW' },
        detail: {
          ml: 'വടക്ക് 0°, കിഴക്ക് 90°, തെക്ക് 180°, പടിഞ്ഞാറ് 270°. 292° എന്നാൽ പടിഞ്ഞാറിൽ നിന്ന് 22° വടക്കോട്ട്!',
          en: 'West is 270°. At 292°, you face 22° north of due West — slightly North-West.',
        },
        metric: '292°',
      },
    ],
    speakerNote: {
      ml: 'ഈ ത്രികോണത്തിൽ നിന്ന് കോൺ കണ്ടുപിടിക്കാനുള്ള ഫോർമുല ഉയർന്ന ക്ലാസിൽ പഠിക്കും, ഉത്തരം മാത്രം പറയാം: ഏകദേശം 292 ഡിഗ്രി. പടിഞ്ഞാറ് 270 ആയതുകൊണ്ട് പടിഞ്ഞാറിൽ നിന്ന് 22 ഡിഗ്രി വടക്കോട്ട് തിരിഞ്ഞ ദിശ!',
      en: 'Walk through each number calmly, then spin the compass needle to 292° and compare with West (270°).',
    },
    accent: '#A78BFA',
    visualType: 'kerala-compass',
    bubblePos: { x: 56, y: 69 },
    bubbleSize: 158,
  },
  {
    id: 8,
    themeKey: 'skyIndigo',
    imageUrl: '/src/assets/images/slide_phone_compass_1797267281980.jpg',
    imageAlt: 'Hands holding a smartphone displaying a golden compass dial overlooking the ocean at twilight',
    chapter: 'Slide 08',
    shortTitle: { ml: 'നിങ്ങളുടെ ഫോണിലെ ആപ്പ്', en: 'In Your Pocket' },
    title: {
      ml: 'ഇന്ന് ഫോണിലെ ഖിബ്‌ല കോമ്പസ്',
      en: 'A Thousand Years of Math in Your Pocket',
    },
    lead: {
      ml: 'നിങ്ങളുടെ ഫോണിലെ ഖിബ്‌ല കോമ്പസ് ആപ്പ് നിങ്ങൾ നിൽക്കുന്ന സ്ഥലം കണ്ടെത്തി ഈ ത്രികോണത്തിന്റെ കണക്ക് സെക്കൻഡിൽ ചെയ്യുന്നു.',
      en: 'Every Qibla compass app today executes this exact spherical triangle calculation instantaneously.',
    },
    bullets: [
      {
        id: 's6-b1',
        label: { ml: 'GPS ലൊക്കേഷൻ', en: 'GPS coordinates' },
        detail: {
          ml: 'ഫോണിന് നിങ്ങൾ നിൽക്കുന്ന അക്ഷാംശവും രേഖാംശവും അറിയാം.',
          en: 'Your phone reads your live latitude and longitude from satellites.',
        },
      },
      {
        id: 's6-b2',
        label: { ml: 'അതേ ഗോളീയ ത്രികോണം', en: 'Exact same triangle' },
        detail: {
          ml: 'ആയിരം വർഷം മുമ്പ് അൽ-ബിറൂനി ചെയ്ത അതേ കണക്ക് മില്ലിസെക്കൻഡിൽ ഫോൺ ചെയ്യുന്നു.',
          en: 'It solves the exact North Pole–Makkah–You spherical triangle in under a millisecond.',
        },
        metric: '< 1 ms',
      },
      {
        id: 's6-b3',
        label: { ml: 'തത്സമയ കോമ്പസ്', en: 'Live directional needle' },
        detail: {
          ml: 'വലതുവശത്തെ കോമ്പസിൽ നിങ്ങളുടെ നഗരം മാറ്റി നോക്കൂ — അല്ലെങ്കിൽ GPS ഉപയോഗിച്ച് നിങ്ങളുടെ ദിശ കാണൂ.',
          en: 'Try switching cities or click "Use My GPS" to compute your real Qibla bearing right now.',
        },
      },
    ],
    speakerNote: {
      ml: 'ഇന്ന് നിങ്ങളുടെ ഫോണിലെ ഖിബ്‌ല കോമ്പസ് ആപ്പ് ഇത് തന്നെയാണ് ചെയ്യുന്നത്. ഫോണിന് നിങ്ങൾ നിൽക്കുന്ന സ്ഥലം അറിയാം. അത് ഈ ത്രികോണത്തിന്റെ കണക്ക് ചെയ്ത് ദിശ കാണിച്ചു തരുന്നു.',
      en: 'Close the talk by tying back to the merchant ship 1,000 years ago — the same geometry still guides travelers today.',
    },
    accent: '#38BDF8',
    visualType: 'phone-app',
    bubblePos: { x: 81, y: 55 },
    bubbleSize: 146,
  },
  {
    id: 9,
    themeKey: 'sapphireCyan',
    imageUrl: '/src/assets/images/slide_kaaba_makkah_1797267300652.jpg',
    imageAlt: 'The Kaaba inside Masjid al-Haram in Makkah under twilight sky',
    chapter: 'Closing',
    shortTitle: { ml: 'നന്ദി', en: 'Thank You' },
    title: {
      ml: 'നന്ദി',
      en: 'Thank You',
    },
    lead: {
      ml: 'ആയിരം വർഷത്തെ ഗോളീയ ഗണിതം — ഇന്ന് നിങ്ങളുടെ ഫോണിൽ കൃത്യമായി പ്രവർത്തിക്കുന്നു.',
      en: 'A thousand years of spherical trigonometry, still guiding travelers every day.',
    },
    bullets: [],
    speakerNote: {
      ml: 'ശ്രദ്ധയോടെ കേട്ട എല്ലാവർക്കും നന്ദി!',
      en: 'Thank the audience for listening.',
    },
    accent: '#FCD34D',
    visualType: 'cover-end',
    bubblePos: { x: 90, y: 20 },
    bubbleSize: 132,
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 't1',
    year: '624 CE',
    title: { ml: 'ഖിബ്‌ലയുടെ മാറ്റം', en: 'Alignment Toward Makkah' },
    location: 'Madinah',
    summary: {
      ml: 'നമസ്കാരത്തിൻ്റെ ദിശ കഅ്ബയിലേക്കായി നിശ്ചയിച്ചതോടെ ലോകമെമ്പാടുമുള്ള വിശ്വാസികൾക്ക് കൃത്യമായ ദിശ അറിയേണ്ടത് പ്രധാനമായി.',
      en: 'Prayer direction turned toward the Kaaba in Makkah, sparking a century-spanning quest for exact geographic orientation.',
    },
    mathBack: {
      heading: { ml: 'തുടക്കത്തിലെ പ്രശ്നം', en: 'The Geographic Challenge' },
      formula: 'P(φ, λ) → M(21.4°N, 39.8°E)',
      explanation: {
        ml: 'ലോകത്ത് എവിടെ നിന്നും മക്കയിലേക്കുള്ള ഏറ്റവും ചെറിയ വളഞ്ഞ പാത (Great Circle) കണ്ടെത്തലാണ് യഥാർത്ഥ വെല്ലുവിളി.',
        en: 'Orienting from any point P on Earth directly along the shortest curved arc toward Makkah M.',
      },
      statValue: 1400,
      statSuffix: '+ yrs',
      statLabel: 'of geometric navigation',
    },
  },
  {
    id: 't2',
    year: '~830 CE',
    title: { ml: 'അൽ-ഖ്വാരിസ്മിയും ബാഗ്ദാദും', en: 'Al-Khwarizmi & Baghdad' },
    location: 'House of Wisdom',
    summary: {
      ml: 'ബാഗ്ദാദിലെ ഗണിതജ്ഞർ ലോക ഭൂപടങ്ങളും സൈൻ-ടാൻജെന്റ് പട്ടികകളും ഉപയോഗിച്ച് ആദ്യ ഖിബ്‌ല കണക്കുകൾ രൂപപ്പെടുത്തി.',
      en: 'Scholars produced detailed geographic tables and sine tables enabling early geometric Qibla approximations.',
    },
    mathBack: {
      heading: { ml: 'ആദ്യ ത്രികോണമിതി പട്ടികകൾ', en: 'Early Sine Tables' },
      formula: 'sin(θ) · cos(θ) tables',
      explanation: {
        ml: 'അക്ഷാംശ-രേഖാംശ വ്യത്യാസങ്ങളെ കോണുകളിലേക്ക് മാറ്റാൻ സൈൻ ഫംഗ്ഷൻ ഉപയോഗിച്ചു തുടങ്ങി.',
        en: 'Tabulated trigonometric ratios turned latitude and longitude differences into compass directions.',
      },
      statValue: 540,
      statSuffix: ' cities',
      statLabel: 'mapped in early zij tables',
    },
  },
  {
    id: 't3',
    year: '~1025 CE',
    title: { ml: 'അൽ-ബിറൂനിയുടെ രീതി', en: "Al-Biruni's Spherical Methods" },
    location: 'Ghazni',
    summary: {
      ml: 'അൽ-ബിറൂനി ഗോളീയ ത്രികോണമിതി ഉപയോഗിച്ച് ഭൂമിയുടെ ഉരുണ്ട പ്രതലത്തിൽ കൃത്യമായ ഖിബ്‌ല ദിശ കണ്ടെത്തുന്ന രീതി വ്യക്തമാക്കി.',
      en: 'Al-Biruni formalized exact spherical triangle solutions on Earth’s curved surface, famously determining Ghazni’s Qibla.',
    },
    mathBack: {
      heading: { ml: 'കൃത്യമായ ഗോളീയ ത്രികോണം', en: 'Exact Spherical Triangle' },
      formula: 'Δ = α + β + γ − 180° > 0',
      explanation: {
        ml: 'ഭൂമിയുടെ വക്രത പരിഗണിച്ചതിനാൽ നൂറ്റാണ്ടുകളോളം ഉപയോഗിച്ച ഏറ്റവും കൃത്യമായ രീതിയായി ഇത് മാറി.',
        en: 'Accounting for Earth’s curvature yields interior angles summing strictly above 180°.',
      },
      statValue: 180,
      statSuffix: '°+',
      statLabel: 'spherical triangle angle sum',
    },
  },
  {
    id: 't4',
    year: '~1260 CE',
    title: { ml: 'അൽ-തൂസിയും സൈൻ നിയമവും', en: 'Al-Tusi & Spherical Laws' },
    location: 'Maragheh',
    summary: {
      ml: 'നസീറുദ്ദീൻ അൽ-തൂസി ഗോളീയ ത്രികോണമിതിയെ ഒരു സ്വതന്ത്ര ഗണിതശാഖയായി ചിട്ടപ്പെടുത്തി.',
      en: 'Nasir al-Din al-Tusi established spherical trigonometry as an independent mathematical discipline.',
    },
    mathBack: {
      heading: { ml: 'ഗോളീയ സൈൻ നിയമം', en: 'Spherical Law of Sines' },
      formula: 'sin a / sin A = sin b / sin B = sin c / sin C',
      explanation: {
        ml: 'ഈ നിയമത്തിലൂടെ കടൽയാത്രക്കാർക്കും ജ്യോതിശാസ്ത്രജ്ഞർക്കും ദിശ കണ്ടെത്തൽ വളരെ വേഗത്തിലായി.',
        en: 'Elegant proportionality laws made solving any triangle on the sky or ocean dramatically faster.',
      },
      statValue: 6,
      statSuffix: ' cases',
      statLabel: 'of spherical triangles classified',
    },
  },
  {
    id: 't5',
    year: '1700s',
    title: { ml: 'നാവിക ആസ്ട്രോലാബും കോമ്പസും', en: 'Astral Compasses at Sea' },
    location: 'Indian Ocean',
    summary: {
      ml: 'ഇന്ത്യൻ മഹാസമുദ്രത്തിലെ കപ്പൽ യാത്രക്കാർ നക്ഷത്രങ്ങളുടെ ഉയരവും കാന്തിക കോമ്പസും ഗണിതപ്പട്ടികകളും കൂട്ടിച്ചേർത്തു.',
      en: 'Sailors crossing the Indian Ocean combined astrolabes, star bearings, and magnetic compass roses to keep course.',
    },
    mathBack: {
      heading: { ml: 'ആധുനിക ബെയറിംഗ് ഫോർമുല', en: 'Modern Bearing Formula' },
      formula: 'θ = atan2(sin Δλ, cos φ₁ tan φ₂ − sin φ₁ cos Δλ)',
      explanation: {
        ml: 'ഈ ഒറ്റ സൂത്രവാക്യമാണ് ഏത് നഗരത്തിലെയും ഖിബ്‌ല ദിശ കൃത്യമായി തരുന്നത്.',
        en: 'One compact formula yields exact compass bearings for every coordinate on Earth.',
      },
      statValue: 292,
      statSuffix: '°',
      statLabel: 'bearing from Kerala to Makkah',
    },
  },
  {
    id: 't6',
    year: 'Today',
    title: { ml: 'സ്മാർട്ട്ഫോൺ GPS ഖിബ്‌ല ആപ്പ്', en: 'Pocket GPS Qibla Compass' },
    location: 'Everywhere',
    summary: {
      ml: 'നിങ്ങളുടെ ഫോൺ GPS വഴി സ്ഥാനം അറിഞ്ഞ് അൽ-ബിറൂനിയുടെ അതേ ഗണിതം മില്ലിസെക്കൻഡിൽ ചെയ്ത് ദിശ കാണിക്കുന്നു.',
      en: 'Smartphones combine satellite GPS and magnetometers to run the exact same spherical trigonometry instantly.',
    },
    mathBack: {
      heading: { ml: 'നിങ്ങളുടെ കീശയിലെ ജ്യോതിശാസ്ത്രം', en: 'Instant Precision' },
      formula: 'φ₁, λ₁ (GPS) → θ (Qibla ± 0.1°)',
      explanation: {
        ml: 'ആയിരം വർഷം മുമ്പുള്ള നടുക്കടലിലെ ചോദ്യത്തിന് ഇന്ന് സെക്കൻഡിൽ ഉത്തരം ലഭിക്കുന്നു.',
        en: 'The thousand-year-old ocean question now resolves to within a tenth of a degree anywhere on Earth.',
      },
      statValue: 360,
      statSuffix: '°',
      statLabel: 'full-globe digital coverage',
    },
  },
];

export const POLLS: PollQuestion[] = [
  {
    id: 'poll-ny',
    relatedSlide: 4,
    question: {
      ml: 'ന്യൂയോർക്കിൽ നിന്ന് മക്കയിലേക്കുള്ള ഖിബ്‌ല ഏത് ദിശയിലാണ്?',
      en: 'From New York, which direction do you face toward Makkah?',
    },
    options: [
      { label: { ml: 'കിഴക്ക്-തെക്ക് (East-Southeast)', en: 'East-Southeast (~103°)' }, isCorrect: false },
      { label: { ml: 'വടക്കുകിഴക്ക് (Northeast)', en: 'Northeast (~58°)' }, isCorrect: true },
      { label: { ml: 'നേരെ തെക്ക് (Due South)', en: 'Due South (~180°)' }, isCorrect: false },
      { label: { ml: 'വടക്കുപടിഞ്ഞാറ് (Northwest)', en: 'Northwest (~315°)' }, isCorrect: false },
    ],
    explanation: {
      ml: 'പരന്ന ഭൂപടത്തിൽ കിഴക്ക്-തെക്ക് എന്ന് തോന്നുമെങ്കിലും, ഉരുണ്ട ഭൂമിയിലെ ഏറ്റവും ചെറിയ വഴി വടക്കുകിഴക്കാണ് (~58°)!',
      en: 'A flat map fools us into picking East-Southeast, but the shortest great-circle path arches Northeast (~58°)!',
    },
  },
  {
    id: 'poll-sum',
    relatedSlide: 5,
    question: {
      ml: 'ഒരു ഗ്ലോബിൽ വരച്ച ത്രികോണത്തിന്റെ മൂന്ന് കോണുകളും കൂട്ടിയാൽ എത്ര വരും?',
      en: 'What do the three interior angles of a triangle on a globe add up to?',
    },
    options: [
      { label: { ml: '180° ൽ കുറവ്', en: 'Less than 180°' }, isCorrect: false },
      { label: { ml: 'കൃത്യം 180°', en: 'Exactly 180°' }, isCorrect: false },
      { label: { ml: '180° ൽ കൂടുതൽ', en: 'More than 180°' }, isCorrect: true },
    ],
    explanation: {
      ml: 'വളഞ്ഞ പ്രതലത്തിൽ വരകൾ പുറത്തേക്ക് തള്ളി നിൽക്കുന്നതിനാൽ കോണുകളുടെ തുക എപ്പോഴും 180° ൽ കൂടുതലായിരിക്കും!',
      en: 'Because the surface curves outward, spherical triangles always have an angle sum strictly greater than 180°!',
    },
  },
  {
    id: 'poll-kerala',
    relatedSlide: 7,
    question: {
      ml: 'കേരളത്തിൽ നിന്ന് ഖിബ്‌ലയുടെ കോമ്പസ് ദിശ എത്ര ഡിഗ്രിയാണ്?',
      en: 'What is the approximate Qibla compass bearing from Kerala?',
    },
    options: [
      { label: { ml: '248° (പടിഞ്ഞാറ്-തെക്ക്)', en: '248° (West-Southwest)' }, isCorrect: false },
      { label: { ml: '270° (കൃത്യം പടിഞ്ഞാറ്)', en: '270° (Due West)' }, isCorrect: false },
      { label: { ml: '292° (പടിഞ്ഞാറ്-വടക്ക്)', en: '292° (22° north of West)' }, isCorrect: true },
      { label: { ml: '335° (വടക്ക്-പടിഞ്ഞാറ്)', en: '335° (North-Northwest)' }, isCorrect: false },
    ],
    explanation: {
      ml: 'പടിഞ്ഞാറ് 270° ആണ്. 292° എന്നാൽ പടിഞ്ഞാറിൽ നിന്ന് ഏകദേശം 22° വടക്കോട്ട് തിരിഞ്ഞ ദിശയാണ്!',
      en: 'Due West is 270°; Kerala’s spherical triangle gives ~292°, which is 22° north of West.',
    },
  },
];
