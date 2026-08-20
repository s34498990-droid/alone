export interface KeyLevel {
  levelNumber: number;
  title: string;
  subtitle: string;
  tier: 'homerow' | 'toprow' | 'bottomrow' | 'shift' | 'numbers' | 'symbols' | 'mastery';
  tierName: string;
  newKeys: string[];
  activeKeys: string[];
  primaryFingers: { finger: string; hand: 'left' | 'right'; key: string; color: string }[];
  targetWpm: number;
  targetAccuracy: number;
  description: string;
  tips: string;
  content: string;
  xpReward: number;
}

export interface KeyLevelProgress {
  levelNumber: number;
  completed: boolean;
  stars: number; // 1, 2, or 3
  bestWpm: number;
  bestAccuracy: number;
  lastPlayedAt: number;
}

export const KEY_LEVELS: KeyLevel[] = [
  // ==========================================
  // TIER 1: HOME ROW FOUNDATIONS
  // ==========================================
  {
    levelNumber: 1,
    title: 'Tactile Anchors: F & J',
    subtitle: 'Index finger anchor positions on tactile key bumps',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: ['f', 'j', ' '],
    activeKeys: ['f', 'j', ' '],
    primaryFingers: [
      { finger: 'Left Index', hand: 'left', key: 'F', color: '#4ade80' },
      { finger: 'Right Index', hand: 'right', key: 'J', color: '#38bdf8' },
      { finger: 'Thumbs', hand: 'left', key: 'Space', color: '#2dd4bf' }
    ],
    targetWpm: 20,
    targetAccuracy: 94,
    description: 'Find the small raised tactile bumps on F and J with your index fingers. Keep hands anchored here.',
    tips: 'Do not look at the keyboard. Rely on the physical bumps under your index fingertips.',
    content: 'fjfj ff jj jf jfj fff jjj ffff jjjj fj jf ffjj jjff f j f j ff jj fj jf fff jjj fjjf jffj fjfj jfjf ff jj',
    xpReward: 100
  },
  {
    levelNumber: 2,
    title: 'Middle Keys: D & K',
    subtitle: 'Integrating left and right middle fingers into the anchor line',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: ['d', 'k'],
    activeKeys: ['d', 'k', 'f', 'j', ' '],
    primaryFingers: [
      { finger: 'Left Middle', hand: 'left', key: 'D', color: '#facc15' },
      { finger: 'Right Middle', hand: 'right', key: 'K', color: '#818cf8' }
    ],
    targetWpm: 22,
    targetAccuracy: 95,
    description: 'Place your left middle finger on D and your right middle finger on K alongside F and J.',
    tips: 'Keep your wrists elevated and hover gently above the desk.',
    content: 'dk dk df jk dj kf dd kk ddkk kddk djkf fkjd kid dffk jkkd dkdk fkfk jkjk dffd kjjk dfjk kjfd d k f j',
    xpReward: 110
  },
  {
    levelNumber: 3,
    title: 'Ring Keys: S & L',
    subtitle: 'Developing ring finger independence along home row',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: ['s', 'l'],
    activeKeys: ['s', 'l', 'd', 'k', 'f', 'j', ' '],
    primaryFingers: [
      { finger: 'Left Ring', hand: 'left', key: 'S', color: '#fb923c' },
      { finger: 'Right Ring', hand: 'right', key: 'L', color: '#c084fc' }
    ],
    targetWpm: 24,
    targetAccuracy: 95,
    description: 'Ring fingers on S and L require dedicated strength and isolation training.',
    tips: 'Ring fingers share tendons with middle fingers—move deliberately without rushing.',
    content: 'sl sl sf jl sd kl sk ld ss ll ssll llss sad lad ask lid silk skiffs lads fall flask slid silks skill fill',
    xpReward: 120
  },
  {
    levelNumber: 4,
    title: 'Pinky Anchors: A & ;',
    subtitle: 'Completing the standard 8-finger resting base',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: ['a', ';'],
    activeKeys: ['a', ';', 's', 'l', 'd', 'k', 'f', 'j', ' '],
    primaryFingers: [
      { finger: 'Left Pinky', hand: 'left', key: 'A', color: '#f43f5e' },
      { finger: 'Right Pinky', hand: 'right', key: ';', color: '#f472b6' }
    ],
    targetWpm: 26,
    targetAccuracy: 95,
    description: 'Anchor the left pinky on A and the right pinky on semicolon (;). All 8 home fingers are now placed.',
    tips: 'Light taps only. Pinkies need subtle pressure rather than forceful strikes.',
    content: 'a; a; as l; ad k; af j; aa ;; asdf jkl; asdf jkl; fall flask salad all alas dials fails flags falls flak salad',
    xpReward: 130
  },
  {
    levelNumber: 5,
    title: 'Center Stretch: G & H',
    subtitle: 'Lateral inward stretch for index fingers',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: ['g', 'h'],
    activeKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', ' '],
    primaryFingers: [
      { finger: 'Left Index', hand: 'left', key: 'G', color: '#4ade80' },
      { finger: 'Right Index', hand: 'right', key: 'H', color: '#38bdf8' }
    ],
    targetWpm: 28,
    targetAccuracy: 95,
    description: 'Stretch the left index rightward to G, and the right index leftward to H, then snap back to F and J.',
    tips: 'Immediately return index fingers to anchor bumps (F & J) after hitting G or H.',
    content: 'fg jh gf hj gag hah flag half glad dash hash shall glass flash flags dash had half glad hall flags hash fall',
    xpReward: 140
  },
  {
    levelNumber: 6,
    title: 'Milestone 1: Home Row Wordsmith',
    subtitle: 'Full mastery trial using all 10 home row keys in real English words',
    tier: 'homerow',
    tierName: 'Home Row Foundation',
    newKeys: [],
    activeKeys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', ' '],
    primaryFingers: [
      { finger: 'All 8 Home Fingers', hand: 'left', key: 'ASDF JKL;', color: '#ffffff' }
    ],
    targetWpm: 32,
    targetAccuracy: 96,
    description: 'Synthesize the entire home row. Type coherent words and phrases strictly from the home keys.',
    tips: 'Maintain continuous rhythm with zero pauses between words.',
    content: 'a flash fall had glad salad shall pass half dash glass flag flask salsa hall glad glass flag flash had half',
    xpReward: 200
  },

  // ==========================================
  // TIER 2: TOP ROW EXPANSION
  // ==========================================
  {
    levelNumber: 7,
    title: 'Primary Vowels: E & I',
    subtitle: 'Reaching upward with middle fingers to the most common vowels',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: ['e', 'i'],
    activeKeys: ['e', 'i', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ' '],
    primaryFingers: [
      { finger: 'Left Middle (Up)', hand: 'left', key: 'E', color: '#facc15' },
      { finger: 'Right Middle (Up)', hand: 'right', key: 'I', color: '#818cf8' }
    ],
    targetWpm: 28,
    targetAccuracy: 95,
    description: 'Reach up from D to E with the left middle finger, and from K to I with the right middle finger.',
    tips: 'The letter E is the most typed character in the English language. Master this reach.',
    content: 'de ki ed ik feed hide side silk life file fill field alike desk hike like shield life side free fire feel',
    xpReward: 140
  },
  {
    levelNumber: 8,
    title: 'Top Index Reaches: R & U',
    subtitle: 'Upward reach from primary anchor keys F and J',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: ['r', 'u'],
    activeKeys: ['r', 'u', 'e', 'i', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ' '],
    primaryFingers: [
      { finger: 'Left Index (Up)', hand: 'left', key: 'R', color: '#4ade80' },
      { finger: 'Right Index (Up)', hand: 'right', key: 'U', color: '#38bdf8' }
    ],
    targetWpm: 30,
    targetAccuracy: 95,
    description: 'Reach straight up from F to R, and from J to U using your index fingers.',
    tips: 'Keep wrists stable. Only extend the index finger upward.',
    content: 'fr ju rf uj free user rust rush surf rule true fruit figure guard ridge ruler fluid sure user fire pure',
    xpReward: 150
  },
  {
    levelNumber: 9,
    title: 'Top Center Inward: T & Y',
    subtitle: 'Upward and diagonal inward reach for index fingers',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: ['t', 'y'],
    activeKeys: ['t', 'y', 'r', 'u', 'e', 'i', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ' '],
    primaryFingers: [
      { finger: 'Left Index (Up-Right)', hand: 'left', key: 'T', color: '#4ade80' },
      { finger: 'Right Index (Up-Left)', hand: 'right', key: 'Y', color: '#38bdf8' }
    ],
    targetWpm: 32,
    targetAccuracy: 95,
    description: 'Reach diagonally up-right from F to T, and up-left from J to Y.',
    tips: 'Snap back quickly to the home row immediately after striking T or Y.',
    content: 'ft jy tf yj they year tyre type stay city duty tiny truth rhythm gravity target great yard try today yet',
    xpReward: 150
  },
  {
    levelNumber: 10,
    title: 'Top Ring Reaches: W & O',
    subtitle: 'Upward reach from ring fingers S and L',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: ['w', 'o'],
    activeKeys: ['w', 'o', 't', 'y', 'r', 'u', 'e', 'i', 'home row'],
    primaryFingers: [
      { finger: 'Left Ring (Up)', hand: 'left', key: 'W', color: '#fb923c' },
      { finger: 'Right Ring (Up)', hand: 'right', key: 'O', color: '#c084fc' }
    ],
    targetWpm: 33,
    targetAccuracy: 95,
    description: 'Reach up from S to W with the left ring finger, and from L to O with the right ring finger.',
    tips: 'Do not let your other fingers fly off the keyboard during ring finger reaches.',
    content: 'sw lo ws ol slow word wolf work flow grow show world allow allow power tower world low know owl down',
    xpReward: 160
  },
  {
    levelNumber: 11,
    title: 'Top Pinky Perimeters: Q & P',
    subtitle: 'Reaching the outer top corners with pinky fingers',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: ['q', 'p'],
    activeKeys: ['q', 'p', 'all top row', 'all home row'],
    primaryFingers: [
      { finger: 'Left Pinky (Up)', hand: 'left', key: 'Q', color: '#f43f5e' },
      { finger: 'Right Pinky (Up)', hand: 'right', key: 'P', color: '#f472b6' }
    ],
    targetWpm: 34,
    targetAccuracy: 95,
    description: 'Extend the left pinky up to Q, and the right pinky up to P.',
    tips: 'Q is almost always followed by U in English words.',
    content: 'aq ;p qa p; quit part push pool pure quiet quote reply equip proper equal paper queue shape quote drop',
    xpReward: 160
  },
  {
    levelNumber: 12,
    title: 'Milestone 2: Top & Home Harmonization',
    subtitle: 'Fluid typing synthesizing all 10 top row keys with the home row',
    tier: 'toprow',
    tierName: 'Top Row Expansion',
    newKeys: [],
    activeKeys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'home row'],
    primaryFingers: [
      { finger: 'All 8 Upper & Home Fingers', hand: 'left', key: 'QWERTY UIOP', color: '#ffffff' }
    ],
    targetWpm: 36,
    targetAccuracy: 96,
    description: 'Seamless integration of all upper row characters with home row keys.',
    tips: 'Focus on smooth weight transitions between upper and middle rows.',
    content: 'the quick red fox would try to play with great joy while dogs quietly slept out under tall shady trees',
    xpReward: 220
  },

  // ==========================================
  // TIER 3: BOTTOM ROW INTEGRATION
  // ==========================================
  {
    levelNumber: 13,
    title: 'Bottom Index Curls: V & M',
    subtitle: 'Curling index fingers downward from home row',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: ['v', 'm'],
    activeKeys: ['v', 'm', 'top row', 'home row'],
    primaryFingers: [
      { finger: 'Left Index (Down)', hand: 'left', key: 'V', color: '#4ade80' },
      { finger: 'Right Index (Down)', hand: 'right', key: 'M', color: '#38bdf8' }
    ],
    targetWpm: 32,
    targetAccuracy: 94,
    description: 'Curl left index down to V, and right index down to M.',
    tips: 'Keep knuckles curved naturally as you curl fingers downwards.',
    content: 'fv jm vf mj move view vary vast memo mark myth flame brave volume victim smart make move venom vim',
    xpReward: 160
  },
  {
    levelNumber: 14,
    title: 'Bottom Middle Curls: C & Comma (,)',
    subtitle: 'Downward reach from middle fingers D and K',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: ['c', ','],
    activeKeys: ['c', ',', 'v', 'm', 'top row', 'home row'],
    primaryFingers: [
      { finger: 'Left Middle (Down)', hand: 'left', key: 'C', color: '#facc15' },
      { finger: 'Right Middle (Down)', hand: 'right', key: ',', color: '#818cf8' }
    ],
    targetWpm: 33,
    targetAccuracy: 94,
    description: 'Curl left middle finger down to C, and right middle down to comma (,).',
    tips: 'Notice how comma creates a natural pause in writing.',
    content: 'dc k, cd ,k cave city calm cool code, clear, clean, catch, calm, clock, cloud, come, cycle, call,',
    xpReward: 160
  },
  {
    levelNumber: 15,
    title: 'Bottom Ring Curls: X & Period (.)',
    subtitle: 'Curling ring fingers S and L downward',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: ['x', '.'],
    activeKeys: ['x', '.', 'c', ',', 'v', 'm', 'top row', 'home row'],
    primaryFingers: [
      { finger: 'Left Ring (Down)', hand: 'left', key: 'X', color: '#fb923c' },
      { finger: 'Right Ring (Down)', hand: 'right', key: '.', color: '#c084fc' }
    ],
    targetWpm: 34,
    targetAccuracy: 95,
    description: 'Curl left ring finger down to X, and right ring finger down to period (.).',
    tips: 'Period ends sentences; follow it with a space immediately.',
    content: 'sx l. xs .l exit, next, apex, box. flux, pixel, extra, index. fix, matrix, fox. text, exam, exact.',
    xpReward: 170
  },
  {
    levelNumber: 16,
    title: 'Bottom Pinky Perimeter: Z & Slash (/)',
    subtitle: 'Reaching bottom outer edges with pinky fingers',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: ['z', '/'],
    activeKeys: ['z', '/', 'x', '.', 'c', ',', 'v', 'm', 'top row', 'home row'],
    primaryFingers: [
      { finger: 'Left Pinky (Down)', hand: 'left', key: 'Z', color: '#f43f5e' },
      { finger: 'Right Pinky (Down)', hand: 'right', key: '/', color: '#f472b6' }
    ],
    targetWpm: 34,
    targetAccuracy: 94,
    description: 'Curl left pinky down to Z, and right pinky down to slash (/).',
    tips: 'Z is the least common English letter, but crucial for precision and balance.',
    content: 'az ;/ za /; zero zoom zone maze / size prize breeze / zinc freeze puzzle / citizen buzz crazy zone /',
    xpReward: 170
  },
  {
    levelNumber: 17,
    title: 'Bottom Center Extension: B & N',
    subtitle: 'Downward diagonal inward reach for index fingers',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: ['b', 'n'],
    activeKeys: ['b', 'n', 'all letters', ',', '.', '/'],
    primaryFingers: [
      { finger: 'Left Index (Down-Right)', hand: 'left', key: 'B', color: '#4ade80' },
      { finger: 'Right Index (Down-Left)', hand: 'right', key: 'N', color: '#38bdf8' }
    ],
    targetWpm: 36,
    targetAccuracy: 95,
    description: 'Reach diagonally down-right to B with the left index, and down-left to N with the right index.',
    tips: 'All 26 letters of the English alphabet are now unlocked.',
    content: 'fb jn bf nj bean burn bank bone bond born balance blind bounce blanket branch blend blend brown bank',
    xpReward: 180
  },
  {
    levelNumber: 18,
    title: 'Milestone 3: 26-Letter Alphabet Grandmaster',
    subtitle: 'Classic pangrams and full natural English prose integrating all 26 letters',
    tier: 'bottomrow',
    tierName: 'Bottom Row Integration',
    newKeys: [],
    activeKeys: ['A-Z (All 26 Letters)', ',', '.'],
    primaryFingers: [
      { finger: 'Full Hands', hand: 'left', key: 'A-Z', color: '#ffffff' }
    ],
    targetWpm: 40,
    targetAccuracy: 97,
    description: 'Demonstrate complete fluency with all 26 letters without looking at the keyboard.',
    tips: 'Every letter of the alphabet is tested in pangram sequences.',
    content: 'pack my box with five dozen liquor jugs. sphinx of black quartz, judge my vow. the quick onyx goblin jumps over the lazy dwarf.',
    xpReward: 250
  },

  // ==========================================
  // TIER 4: SHIFT & CAPITALIZATION
  // ==========================================
  {
    levelNumber: 19,
    title: 'Shift Key Balance & Capital Vowels',
    subtitle: 'Opposite-hand Shift coordination for clean capitalization',
    tier: 'shift',
    tierName: 'Shift & Capitalization',
    newKeys: ['Shift (Left & Right)', 'A', 'E', 'I', 'O', 'U'],
    activeKeys: ['Shift', 'A', 'E', 'I', 'O', 'U', 'all lowercase'],
    primaryFingers: [
      { finger: 'Left/Right Pinky', hand: 'left', key: 'Shift', color: '#f43f5e' }
    ],
    targetWpm: 35,
    targetAccuracy: 95,
    description: 'Hold Right Shift with pinky to capitalize left hand letters; hold Left Shift for right hand letters.',
    tips: 'Opposite-hand rule: never press Shift with the same hand that presses the letter.',
    content: 'Asia Europe India Ocean USA Alpha Echo India Oscar Uniform America England Island Apollo Odyssey',
    xpReward: 180
  },
  {
    levelNumber: 20,
    title: 'Proper Nouns & Capitalized Prose',
    subtitle: 'Capitalizing names, cities, and beginning of sentences smoothly',
    tier: 'shift',
    tierName: 'Shift & Capitalization',
    newKeys: ['All Capital Letters A-Z'],
    activeKeys: ['Uppercase A-Z', 'Lowercase a-z', '.', ','],
    primaryFingers: [
      { finger: 'Pinkies + Letter Fingers', hand: 'left', key: 'Shift + Key', color: '#ffffff' }
    ],
    targetWpm: 38,
    targetAccuracy: 96,
    description: 'Execute instant shifts during continuous reading without breaking rhythmic cadence.',
    tips: 'Release Shift as soon as the capital key is struck.',
    content: 'London, Paris, Tokyo, and New York. Leonardo da Vinci painted the Mona Lisa in Italy. Albert Einstein revolutionized modern physics.',
    xpReward: 200
  },

  // ==========================================
  // TIER 5: NUMBER ROW MASTERY
  // ==========================================
  {
    levelNumber: 21,
    title: 'Left Number Row: 1 2 3 4 5',
    subtitle: 'Upward extension for left hand fingers to numeric digits',
    tier: 'numbers',
    tierName: 'Number Row Mastery',
    newKeys: ['1', '2', '3', '4', '5'],
    activeKeys: ['1', '2', '3', '4', '5', 'letters'],
    primaryFingers: [
      { finger: 'Left Pinky (1)', hand: 'left', key: '1', color: '#f43f5e' },
      { finger: 'Left Ring (2)', hand: 'left', key: '2', color: '#fb923c' },
      { finger: 'Left Middle (3)', hand: 'left', key: '3', color: '#facc15' },
      { finger: 'Left Index (4, 5)', hand: 'left', key: '4, 5', color: '#4ade80' }
    ],
    targetWpm: 30,
    targetAccuracy: 93,
    description: 'Reach up from the top row to the number row with the left hand fingers.',
    tips: 'Extend fingers upward without shifting your entire palm.',
    content: '12 34 51 23 45 123 451 234 512 11 22 33 44 55 145 235 412 531 425 room 102 tier 345 track 12',
    xpReward: 190
  },
  {
    levelNumber: 22,
    title: 'Right Number Row: 6 7 8 9 0',
    subtitle: 'Upward extension for right hand fingers to upper digits',
    tier: 'numbers',
    tierName: 'Number Row Mastery',
    newKeys: ['6', '7', '8', '9', '0'],
    activeKeys: ['6', '7', '8', '9', '0', '1', '2', '3', '4', '5', 'letters'],
    primaryFingers: [
      { finger: 'Right Index (6, 7)', hand: 'right', key: '6, 7', color: '#38bdf8' },
      { finger: 'Right Middle (8)', hand: 'right', key: '8', color: '#818cf8' },
      { finger: 'Right Ring (9)', hand: 'right', key: '9', color: '#c084fc' },
      { finger: 'Right Pinky (0)', hand: 'right', key: '0', color: '#f472b6' }
    ],
    targetWpm: 32,
    targetAccuracy: 93,
    description: 'Reach up to the right number keys 6, 7, 8, 9, 0.',
    tips: 'Index finger covers both 6 and 7.',
    content: '67 89 90 78 60 789 678 890 607 66 77 88 99 00 year 2026 port 8080 model 7749 pin 9068 cost 890',
    xpReward: 190
  },
  {
    levelNumber: 23,
    title: 'Alphanumeric Codes & Timestamps',
    subtitle: 'Interleaved letters and numeric literals used in software and data',
    tier: 'numbers',
    tierName: 'Number Row Mastery',
    newKeys: ['Full 0-9 Numbers & Mixed Codes'],
    activeKeys: ['0-9', 'a-z', 'A-Z', '.', '-'],
    primaryFingers: [
      { finger: 'All 10 Fingers', hand: 'left', key: '0-9 & Letters', color: '#ffffff' }
    ],
    targetWpm: 35,
    targetAccuracy: 94,
    description: 'Type mixed product IDs, IP addresses, dates, and memory sizes effortlessly.',
    tips: 'Keep steady pacing—rapid transitions between letters and numbers require focus.',
    content: 'user99 id482 1024kb 60fps 100mhz 365days 24hours ipv4 192.168.1.1 win64 build2026 ping 15ms room 404',
    xpReward: 220
  },

  // ==========================================
  // TIER 6: PUNCTUATION, SYMBOLS & CODE
  // ==========================================
  {
    levelNumber: 24,
    title: 'Punctuation, Dialog & Quotes',
    subtitle: 'Drilling exclamation marks, questions, quotes, colons, and hyphens',
    tier: 'symbols',
    tierName: 'Symbols & Code Syntax',
    newKeys: ['!', '?', '"', '\'', ':', ';', '-'],
    activeKeys: ['!', '?', '"', '\'', ':', ';', '-', 'letters', 'numbers'],
    primaryFingers: [
      { finger: 'Shift + Number / Pinky', hand: 'right', key: 'Quotes & Marks', color: '#f472b6' }
    ],
    targetWpm: 35,
    targetAccuracy: 93,
    description: 'Master quotation marks, question marks, and dialogue punctuation.',
    tips: 'Use Shift + 1 for !, Shift + / for ?, and Shift + \' for double quotes.',
    content: '"Wait," she said: "Are you ready?" Yes! The answer was "absolutely" - without a single doubt in mind.',
    xpReward: 200
  },
  {
    levelNumber: 25,
    title: 'Brackets, Braces & Math Operators',
    subtitle: 'Essential syntax characters for coding, formulas, and math',
    tier: 'symbols',
    tierName: 'Symbols & Code Syntax',
    newKeys: ['(', ')', '[', ']', '{', '}', '=', '+', '<', '>'],
    activeKeys: ['()', '[]', '{}', '=', '+', '<>', 'letters', 'numbers'],
    primaryFingers: [
      { finger: 'Shift + Numbers / Pinky', hand: 'right', key: 'Brackets & Math', color: '#c084fc' }
    ],
    targetWpm: 32,
    targetAccuracy: 92,
    description: 'Drill nested brackets, parentheses, curly braces, and assignment operators.',
    tips: 'Brackets and braces reside in the upper-right pinky territory.',
    content: 'val = (x + y) * [z - 1]; arr = { item_1, item_2 }; sum += delta; count = count + 1; (a > b) ? a : b;',
    xpReward: 220
  },
  {
    levelNumber: 26,
    title: 'Programmer Syntax & Literals',
    subtitle: 'Special developer keys: $, &, |, @, #, %, *, _, ~, ^',
    tier: 'symbols',
    tierName: 'Symbols & Code Syntax',
    newKeys: ['$', '&', '|', '@', '#', '%', '*', '_', '~', '^'],
    activeKeys: ['All Symbols', 'letters', 'numbers'],
    primaryFingers: [
      { finger: 'Shift + Number Keys', hand: 'left', key: 'Code Symbols', color: '#facc15' }
    ],
    targetWpm: 32,
    targetAccuracy: 91,
    description: 'Drill complex programming symbols like variable identifiers, bitwise operators, and decorators.',
    tips: 'Practice locating numbers with Shift held down without breaking posture.',
    content: 'const query = $api.fetch<Data>({ id: #9042, flags: 0x1F & (mask | 0x80) }); // tag: @dev ~ver 2.0',
    xpReward: 240
  },
  {
    levelNumber: 27,
    title: 'Velocity Sprint: Top 100 Speed Surge',
    subtitle: 'Push raw muscle memory and subconscious touch reaction to 55+ WPM',
    tier: 'mastery',
    tierName: 'Mastery Crucible',
    newKeys: ['All Keys Velocity'],
    activeKeys: ['All English Core Vocabulary'],
    primaryFingers: [
      { finger: 'Flow State', hand: 'left', key: 'All', color: '#ffffff' }
    ],
    targetWpm: 55,
    targetAccuracy: 96,
    description: 'High-speed flow state drill targeting the 100 most frequent English words.',
    tips: 'Read whole words as unified motor chunks rather than letter by letter.',
    content: 'time person year way day thing man world life hand part child eye woman place work week case point government company number group problem fact',
    xpReward: 300
  },
  {
    levelNumber: 28,
    title: 'Grandmaster Synthesis: Ultimate Multi-Key Test',
    subtitle: 'The supreme test: letters, numbers, capitals, and code symbols combined',
    tier: 'mastery',
    tierName: 'Mastery Crucible',
    newKeys: ['All 47 Keyboard Keys'],
    activeKeys: ['Complete Keyboard Matrix'],
    primaryFingers: [
      { finger: 'Grandmaster Mastery', hand: 'left', key: 'Full Keyboard', color: '#4ade80' }
    ],
    targetWpm: 60,
    targetAccuracy: 98,
    description: 'The ultimate typing trial testing everything you have learned across all 28 levels.',
    tips: 'Breathe smoothly, maintain posture, and let muscle memory guide your hands.',
    content: 'Sphinx of black quartz, judge my vow! Protocol v2.5 initialized on port 8080: status = { success: true, count: 100 };',
    xpReward: 500
  }
];

export function getKeyLevel(levelNumber: number): KeyLevel | undefined {
  return KEY_LEVELS.find(l => l.levelNumber === levelNumber);
}

export function calculateLevelStars(wpm: number, accuracy: number, level: KeyLevel): number {
  if (accuracy < 85) return 0;
  if (accuracy >= 98 && wpm >= level.targetWpm * 1.15) return 3;
  if (accuracy >= level.targetAccuracy && wpm >= level.targetWpm) return 2;
  if (accuracy >= 90 || wpm >= level.targetWpm * 0.8) return 1;
  return 0;
}
