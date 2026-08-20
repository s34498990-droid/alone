import { PracticeLesson } from '../types';

export interface FingerAssignment {
  finger: string;
  hand: 'left' | 'right';
  keys: string[];
  color: string;
}

export const FINGER_MAPPINGS: FingerAssignment[] = [
  { finger: 'Left Pinky', hand: 'left', keys: ['1', 'q', 'a', 'z', '`', '~', '!', 'Tab', 'CapsLock', 'Shift'], color: '#f43f5e' },
  { finger: 'Left Ring', hand: 'left', keys: ['2', 'w', 's', 'x', '@'], color: '#fb923c' },
  { finger: 'Left Middle', hand: 'left', keys: ['3', 'e', 'd', 'c', '#'], color: '#facc15' },
  { finger: 'Left Index', hand: 'left', keys: ['4', '5', 'r', 't', 'f', 'g', 'v', 'b', '$', '%'], color: '#4ade80' },
  { finger: 'Thumbs', hand: 'left', keys: [' '], color: '#2dd4bf' },
  { finger: 'Right Index', hand: 'right', keys: ['6', '7', 'y', 'u', 'h', 'j', 'n', 'm', '^', '&'], color: '#38bdf8' },
  { finger: 'Right Middle', hand: 'right', keys: ['8', 'i', 'k', ',', '*', '<'], color: '#818cf8' },
  { finger: 'Right Ring', hand: 'right', keys: ['9', 'o', 'l', '.', '(', '>'], color: '#c084fc' },
  { finger: 'Right Pinky', hand: 'right', keys: ['0', '-', '=', 'p', '[', ']', ';', '\'', '/', '\\', ')', '_', '+', '{', '}', ':', '"', '?', 'Enter', 'Backspace'], color: '#f472b6' }
];

export function getFingerForKey(key: string): FingerAssignment | undefined {
  const lower = key.toLowerCase();
  return FINGER_MAPPINGS.find(f => f.keys.map(k => k.toLowerCase()).includes(lower));
}

export const PRACTICE_LESSONS: PracticeLesson[] = [
  // Home Row
  {
    id: 'homerow-1',
    category: 'homerow',
    title: 'Home Row Foundation: F & J Anchor Keys',
    description: 'Establish muscle memory for the index tactile bump keys (F and J).',
    keysTrained: ['f', 'j', ' '],
    targetAccuracy: 95,
    targetWpm: 25,
    content: 'fjfj ff jj jf jfj fff jjj ffff jjjj fj jf ffjj jjff f j f j ff jj fj jf'
  },
  {
    id: 'homerow-2',
    category: 'homerow',
    title: 'Home Row Left Hand: A, S, D, F',
    description: 'Integrate the left pinky, ring, and middle fingers on home row.',
    keysTrained: ['a', 's', 'd', 'f'],
    targetAccuracy: 95,
    targetWpm: 30,
    content: 'asdf fdsa asdf as df sa fd asdf dafs fads safe dads fads add dad sad fast'
  },
  {
    id: 'homerow-3',
    category: 'homerow',
    title: 'Home Row Right Hand: J, K, L, ;',
    description: 'Master right index, middle, ring, and pinky on home row.',
    keysTrained: ['j', 'k', 'l', ';'],
    targetAccuracy: 95,
    targetWpm: 30,
    content: 'jkl; ;lkj jkl lkj jk l; kl ;j jkl; look fall flask salad hall glad jazz'
  },
  {
    id: 'homerow-4',
    category: 'homerow',
    title: 'Full Home Row Mastery (ASDF JKL; G H)',
    description: 'Combine all home row keys including center reach keys G and H.',
    keysTrained: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    targetAccuracy: 96,
    targetWpm: 35,
    content: 'half flash glad salad dash gas had shall glass fall flags dash hash glad fall'
  },

  // Top Row
  {
    id: 'toprow-1',
    category: 'toprow',
    title: 'Top Row Index & Middle: E, R, U, I',
    description: 'Reach up from home row to the high-frequency vowel and consonant keys.',
    keysTrained: ['e', 'r', 'u', 'i'],
    targetAccuracy: 95,
    targetWpm: 32,
    content: 'er ui re iu free fire rule true require future pure direct desire refer fluid'
  },
  {
    id: 'toprow-2',
    category: 'toprow',
    title: 'Top Row Reach: Q, W, T, Y, O, P',
    description: 'Complete the upper row navigation with peripheral reach fingers.',
    keysTrained: ['q', 'w', 't', 'y', 'o', 'p'],
    targetAccuracy: 94,
    targetWpm: 35,
    content: 'power quote worry typist quality quiet top row wrap prompt yellow poetry pretty'
  },
  {
    id: 'toprow-3',
    category: 'toprow',
    title: 'Top Row & Home Row Integration',
    description: 'Harmonize the top row and home row for natural English word flow.',
    keysTrained: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    targetAccuracy: 96,
    targetWpm: 40,
    content: 'the quick brown fox jumped high while three pretty quiet dogs slept soundly'
  },

  // Bottom Row
  {
    id: 'bottomrow-1',
    category: 'bottomrow',
    title: 'Bottom Row: Z, X, C, V',
    description: 'Curl left hand fingers downward to precise bottom row targets.',
    keysTrained: ['z', 'x', 'c', 'v'],
    targetAccuracy: 94,
    targetWpm: 30,
    content: 'zeal extra exact civil vocal vector civic canvas cave voice zinc context'
  },
  {
    id: 'bottomrow-2',
    category: 'bottomrow',
    title: 'Bottom Row: B, N, M, Comma, Period',
    description: 'Master right hand bottom row navigation and punctuation anchors.',
    keysTrained: ['b', 'n', 'm', ',', '.'],
    targetAccuracy: 95,
    targetWpm: 32,
    content: 'number, beacon, morning, banner, bloom. become, mountain, normal, name, moment.'
  },
  {
    id: 'bottomrow-3',
    category: 'bottomrow',
    title: 'Full 3-Row Fluidity Drill',
    description: 'Synthesize all three letter rows seamlessly without looking down.',
    keysTrained: ['all letters'],
    targetAccuracy: 97,
    targetWpm: 45,
    content: 'pack my box with five dozen liquor jugs. sphinx of black quartz, judge my vow.'
  },

  // Numbers
  {
    id: 'numbers-1',
    category: 'numbers',
    title: 'Top Number Row: 1 2 3 4 5',
    description: 'Extend left fingers upward to the number row.',
    keysTrained: ['1', '2', '3', '4', '5'],
    targetAccuracy: 93,
    targetWpm: 28,
    content: '12 34 51 23 45 123 451 234 512 11 22 33 44 55 145 235 412 531 425'
  },
  {
    id: 'numbers-2',
    category: 'numbers',
    title: 'Top Number Row: 6 7 8 9 0',
    description: 'Extend right fingers upward to upper numeric digits.',
    keysTrained: ['6', '7', '8', '9', '0'],
    targetAccuracy: 93,
    targetWpm: 28,
    content: '67 89 90 78 60 789 678 890 607 66 77 88 99 00 986 708 697 809 760'
  },
  {
    id: 'numbers-3',
    category: 'numbers',
    title: 'Integrated Numbers & Code Literals',
    description: 'Real-world data, port numbers, dates and timestamps.',
    keysTrained: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    targetAccuracy: 95,
    targetWpm: 35,
    content: 'room 204 port 8080 year 2026 value 1024 count 365 id 7749 ping 15ms page 404'
  },

  // Punctuation Category Drills
  {
    id: 'punct-1',
    category: 'punctuation',
    title: 'Essential Punctuation: Periods, Commas & Semicolons',
    description: 'Anchor bottom-row comma and period curls, plus home-row semicolon rhythm.',
    keysTrained: ['.', ',', ';', ':'],
    targetAccuracy: 95,
    targetWpm: 30,
    content: 'Pause, reflect, continue. Work hard; stay humble. Look here: focus, breathe, excel.'
  },
  {
    id: 'punct-2',
    category: 'punctuation',
    title: 'Quotes & Apostrophes: "Single" and "Double"',
    description: 'Drill the lateral right pinky quote reach and Left Shift combination.',
    keysTrained: ['\'', '"', ',', '.'],
    targetAccuracy: 94,
    targetWpm: 32,
    content: '"Don\'t stop now," she whispered; "it\'s just beginning." He asked, "Is that true?"'
  },
  {
    id: 'punct-3',
    category: 'punctuation',
    title: 'Questions & Exclamations: Shift Mastery (? & !)',
    description: 'Opposite-hand Shift execution for question marks and exclamation points.',
    keysTrained: ['?', '!', ',', '.'],
    targetAccuracy: 94,
    targetWpm: 32,
    content: 'What is next? Ready, set, go! Why wait? Now is the moment! Can you feel the rhythm?'
  },
  {
    id: 'punct-4',
    category: 'punctuation',
    title: 'Hyphens, Dashes & Parentheses (Prose & Technical)',
    description: 'Navigate top-row dashes and parentheses with balanced pinky-ring extension.',
    keysTrained: ['-', '_', '(', ')'],
    targetAccuracy: 92,
    targetWpm: 28,
    content: 'Step-by-step (with deliberate tempo) build high-speed flow -- never rush blindly.'
  },
  {
    id: 'punct-5',
    category: 'punctuation',
    title: 'Complete Punctuation & Dialogue Symphony',
    description: 'Full synthesis of punctuation marks, dialogic quotes, and structural pacing.',
    keysTrained: ['.', ',', ';', ':', '\'', '"', '?', '!', '-', '(', ')'],
    targetAccuracy: 95,
    targetWpm: 35,
    content: '"Hello, world!" exclaimed the typist; (with total confidence) "every key counts: 100% accuracy."'
  },

  // Symbols
  {
    id: 'symbols-1',
    category: 'symbols',
    title: 'Standard Punctuation & Quotes',
    description: 'Drill commas, periods, quotes, questions, and semicolons.',
    keysTrained: [',', '.', ';', '\'', '"', '?', '!'],
    targetAccuracy: 94,
    targetWpm: 32,
    content: 'Wait, what? "Yes," said Alex; "it is ready!" Is it true? Yes, indeed.'
  },
  {
    id: 'symbols-2',
    category: 'symbols',
    title: 'Brackets, Math & Code Symbols',
    description: 'Parentheses, braces, brackets, equals, plus, and dashes.',
    keysTrained: ['(', ')', '{', '}', '[', ']', '=', '+', '-', '_'],
    targetAccuracy: 92,
    targetWpm: 28,
    content: 'fn(x) = { [x + 1] - (y * 2) }; total += items[0]; config.mode = "fast";'
  },

  // Speed & Accuracy
  {
    id: 'speed-1',
    category: 'speed',
    title: 'Velocity Sprint: 100 Most Common Words',
    description: 'Pure muscle memory speed booster for top-frequency English vocabulary.',
    keysTrained: ['all'],
    targetAccuracy: 96,
    targetWpm: 55,
    content: 'the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get'
  },
  {
    id: 'accuracy-1',
    category: 'accuracy',
    title: 'Precision Zen: 100% Target Discipline',
    description: 'Zero error tolerance. Maintain a continuous rhythm with deliberate tempo.',
    keysTrained: ['all'],
    targetAccuracy: 99,
    targetWpm: 40,
    content: 'calm steady clear rhythm produces impeccable precision. breathe slowly and strike each mechanical key with centered intention.'
  }
];

// Dynamic Weak Keys Exercise Generator
export function generateWeakKeysExercise(weakKeys: string[], wordCount: number = 25): PracticeLesson {
  const keyList = weakKeys.length > 0 ? weakKeys : ['p', 'q', 'z', 'x'];
  const formattedKeys = keyList.map(k => k.toLowerCase());

  // Words containing weak keys
  const targetWords = [
    'quick', 'popup', 'pipe', 'quote', 'proper', 'question', 'puzzle', 'pixel',
    'zero', 'zone', 'complex', 'oxygen', 'quiet', 'liquid', 'equip', 'expert',
    'plaza', 'pizza', 'zephyr', 'quench', 'opaque', 'unique', 'expect', 'prefix',
    'maximum', 'syntax', 'breeze', 'bronze', 'equal', 'opaque', 'acquire', 'zipper'
  ].filter(w => formattedKeys.some(k => w.includes(k)));

  const resultWords: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    if (targetWords.length > 0) {
      resultWords.push(targetWords[Math.floor(Math.random() * targetWords.length)]);
    } else {
      resultWords.push(formattedKeys[Math.floor(Math.random() * formattedKeys.length)] + 'abc');
    }
  }

  return {
    id: `weak-keys-dynamic-${Date.now()}`,
    category: 'weakkeys',
    title: `Targeted Drill for Keys: ${formattedKeys.join(', ').toUpperCase()}`,
    description: `Intelligently targeted practice session targeting your most error-prone keys.`,
    keysTrained: formattedKeys,
    targetAccuracy: 95,
    targetWpm: 35,
    content: resultWords.join(' ')
  };
}
