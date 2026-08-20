export interface KeystrokeGuide {
  char: string;
  keyLabel: string;
  isShiftRequired: boolean;
  shiftHand?: 'left' | 'right';
  shiftFinger?: string;
  targetHand: 'left' | 'right';
  targetFinger: string;
  fingerColor: string;
  baseKey: string;
  description: string;
  proTip?: string;
}

export interface WordTypingPlan {
  word: string;
  characters: KeystrokeGuide[];
  punctuationCount: number;
  shiftCount: number;
  complexity: 'simple' | 'moderate' | 'complex';
  summaryTip: string;
}

// Map of punctuation/symbol specific guides
export const PUNCTUATION_MAP: Record<string, Omit<KeystrokeGuide, 'char'>> = {
  // Common Punctuation
  '.': {
    keyLabel: '.',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Ring',
    fingerColor: '#c084fc',
    baseKey: '.',
    description: 'Curl Right Ring finger down to bottom row.',
    proTip: 'Keep right index anchored on J while ring finger reaches .'
  },
  ',': {
    keyLabel: ',',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Middle',
    fingerColor: '#818cf8',
    baseKey: ',',
    description: 'Curl Right Middle finger down to bottom row.',
    proTip: 'Quick down-tap with right middle finger without moving wrist.'
  },
  ';': {
    keyLabel: ';',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: ';',
    description: 'Natural home-row resting position for Right Pinky.',
    proTip: 'No reach needed! Right pinky naturally rests on ; on QWERTY.'
  },
  ':': {
    keyLabel: ':',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: ';',
    description: 'Hold Left Shift with Left Pinky, press ; with Right Pinky.',
    proTip: 'Use Left Shift so your right hand stays relaxed on the home row.'
  },
  '\'': {
    keyLabel: '\'',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '\'',
    description: 'Reach Right Pinky one key to the right of ; on home row.',
    proTip: 'A slight lateral flick of the right pinky reaches single quote.'
  },
  '"': {
    keyLabel: '"',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '\'',
    description: 'Hold Left Shift with Left Pinky, tap \' with Right Pinky.',
    proTip: 'Keep Left Pinky firmly down before striking the quote key.'
  },
  '?': {
    keyLabel: '?',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '/',
    description: 'Hold Left Shift with Left Pinky, tap / with Right Pinky.',
    proTip: 'Curl Right Pinky down to bottom row while Left Pinky holds Shift.'
  },
  '!': {
    keyLabel: '!',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Pinky',
    fingerColor: '#f43f5e',
    baseKey: '1',
    description: 'Hold Right Shift with Right Pinky, reach Left Pinky up to 1.',
    proTip: 'Use Opposite-Hand Shift: Right Shift anchors while Left Pinky reaches 1.'
  },
  '-': {
    keyLabel: '-',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '-',
    description: 'Reach Right Pinky up to the number row past 0.',
    proTip: 'Extend pinky upward-right without lifting wrist off desk.'
  },
  '_': {
    keyLabel: '_',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '-',
    description: 'Hold Left Shift with Left Pinky, reach Right Pinky to - key.',
    proTip: 'Often used in snake_case programming and filenames.'
  },
  '(': {
    keyLabel: '(',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Ring',
    fingerColor: '#c084fc',
    baseKey: '9',
    description: 'Hold Left Shift with Left Pinky, reach Right Ring finger to 9.',
    proTip: 'Right Ring extends up from L to 9 while Left Pinky holds Shift.'
  },
  ')': {
    keyLabel: ')',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '0',
    description: 'Hold Left Shift with Left Pinky, reach Right Pinky to 0.',
    proTip: 'Right Pinky extends straight up from ; to 0.'
  },
  '[': {
    keyLabel: '[',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '[',
    description: 'Reach Right Pinky up-right to bracket key next to P.',
    proTip: 'Direct strike next to P key.'
  },
  ']': {
    keyLabel: ']',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: ']',
    description: 'Reach Right Pinky to bracket key two past P.',
    proTip: 'Direct strike one key right of [.'
  },
  '{': {
    keyLabel: '{',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '[',
    description: 'Hold Left Shift with Left Pinky, tap [ with Right Pinky.',
    proTip: 'Essential for JavaScript / TypeScript curly braces {}.'
  },
  '}': {
    keyLabel: '}',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: ']',
    description: 'Hold Left Shift with Left Pinky, tap ] with Right Pinky.',
    proTip: 'Essential closing brace for code blocks.'
  },
  '/': {
    keyLabel: '/',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '/',
    description: 'Curl Right Pinky down to bottom-right key next to Shift.',
    proTip: 'Direct strike bottom row next to right Shift.'
  },
  '\\': {
    keyLabel: '\\',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '\\',
    description: 'Reach Right Pinky up-right above Enter key.',
    proTip: 'Direct strike above Enter key.'
  },
  '@': {
    keyLabel: '@',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Ring',
    fingerColor: '#fb923c',
    baseKey: '2',
    description: 'Hold Right Shift with Right Pinky, reach Left Ring up to 2.',
    proTip: 'Opposite-Hand Shift: Right Shift anchors left hand upward movement.'
  },
  '#': {
    keyLabel: '#',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Middle',
    fingerColor: '#facc15',
    baseKey: '3',
    description: 'Hold Right Shift with Right Pinky, reach Left Middle up to 3.',
    proTip: 'Opposite-Hand Shift: Right Pinky holds Shift, Left Middle taps 3.'
  },
  '$': {
    keyLabel: '$',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Index',
    fingerColor: '#4ade80',
    baseKey: '4',
    description: 'Hold Right Shift with Right Pinky, reach Left Index up to 4.',
    proTip: 'Left Index moves diagonally up-left from F to 4.'
  },
  '%': {
    keyLabel: '%',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Index',
    fingerColor: '#4ade80',
    baseKey: '5',
    description: 'Hold Right Shift with Right Pinky, reach Left Index up-right to 5.',
    proTip: 'Left Index reaches up-right from F to 5.'
  },
  '^': {
    keyLabel: '^',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Index',
    fingerColor: '#38bdf8',
    baseKey: '6',
    description: 'Hold Left Shift with Left Pinky, reach Right Index up-left to 6.',
    proTip: 'Right Index reaches up-left from J to 6.'
  },
  '&': {
    keyLabel: '&',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Index',
    fingerColor: '#38bdf8',
    baseKey: '7',
    description: 'Hold Left Shift with Left Pinky, reach Right Index up to 7.',
    proTip: 'Right Index reaches straight up from J to 7.'
  },
  '*': {
    keyLabel: '*',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Middle',
    fingerColor: '#818cf8',
    baseKey: '8',
    description: 'Hold Left Shift with Left Pinky, reach Right Middle up to 8.',
    proTip: 'Right Middle reaches up from K to 8.'
  },
  '+': {
    keyLabel: '+',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '=',
    description: 'Hold Left Shift with Left Pinky, reach Right Pinky to =.',
    proTip: 'Top-right corner key reached with Right Pinky.'
  },
  '=': {
    keyLabel: '=',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Right Pinky',
    fingerColor: '#f472b6',
    baseKey: '=',
    description: 'Reach Right Pinky up-right past the minus key.',
    proTip: 'Direct strike top right number row.'
  },
  '<': {
    keyLabel: '<',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Middle',
    fingerColor: '#818cf8',
    baseKey: ',',
    description: 'Hold Left Shift with Left Pinky, curl Right Middle to , key.',
    proTip: 'Left Pinky Shift + Right Middle finger down to comma.'
  },
  '>': {
    keyLabel: '>',
    isShiftRequired: true,
    shiftHand: 'left',
    shiftFinger: 'Left Pinky',
    targetHand: 'right',
    targetFinger: 'Right Ring',
    fingerColor: '#c084fc',
    baseKey: '.',
    description: 'Hold Left Shift with Left Pinky, curl Right Ring to . key.',
    proTip: 'Left Pinky Shift + Right Ring finger down to period.'
  },
  '~': {
    keyLabel: '~',
    isShiftRequired: true,
    shiftHand: 'right',
    shiftFinger: 'Right Pinky',
    targetHand: 'left',
    targetFinger: 'Left Pinky',
    fingerColor: '#f43f5e',
    baseKey: '`',
    description: 'Hold Right Shift with Right Pinky, reach Left Pinky up-left to `.',
    proTip: 'Top-left backtick key.'
  },
  '`': {
    keyLabel: '`',
    isShiftRequired: false,
    targetHand: 'left',
    targetFinger: 'Left Pinky',
    fingerColor: '#f43f5e',
    baseKey: '`',
    description: 'Reach Left Pinky up-left to the top-left key before 1.',
    proTip: 'Direct tap top left corner key.'
  },
  ' ': {
    keyLabel: 'Space',
    isShiftRequired: false,
    targetHand: 'right',
    targetFinger: 'Thumbs',
    fingerColor: '#2dd4bf',
    baseKey: 'Space',
    description: 'Tap Spacebar using either thumb (Right thumb recommended).',
    proTip: 'Rest thumbs gently on spacebar; light downward tap.'
  }
};

// General Letter/Number guide generator
export function getCharGuide(char: string): KeystrokeGuide {
  // Check exact punctuation match first
  if (PUNCTUATION_MAP[char]) {
    return {
      char,
      ...PUNCTUATION_MAP[char]
    };
  }

  const isUpper = char >= 'A' && char <= 'Z';
  const lower = char.toLowerCase();

  // Left Hand Letters
  const leftPinky = ['1', 'q', 'a', 'z'];
  const leftRing = ['2', 'w', 's', 'x'];
  const leftMiddle = ['3', 'e', 'd', 'c'];
  const leftIndex = ['4', '5', 'r', 't', 'f', 'g', 'v', 'b'];

  // Right Hand Letters
  const rightIndex = ['6', '7', 'y', 'u', 'h', 'j', 'n', 'm'];
  const rightMiddle = ['8', 'i', 'k'];
  const rightRing = ['9', 'o', 'l'];
  const rightPinky = ['0', 'p'];

  let targetHand: 'left' | 'right' = 'left';
  let targetFinger = 'Left Index';
  let fingerColor = '#4ade80';

  if (leftPinky.includes(lower)) {
    targetHand = 'left';
    targetFinger = 'Left Pinky';
    fingerColor = '#f43f5e';
  } else if (leftRing.includes(lower)) {
    targetHand = 'left';
    targetFinger = 'Left Ring';
    fingerColor = '#fb923c';
  } else if (leftMiddle.includes(lower)) {
    targetHand = 'left';
    targetFinger = 'Left Middle';
    fingerColor = '#facc15';
  } else if (leftIndex.includes(lower)) {
    targetHand = 'left';
    targetFinger = 'Left Index';
    fingerColor = '#4ade80';
  } else if (rightIndex.includes(lower)) {
    targetHand = 'right';
    targetFinger = 'Right Index';
    fingerColor = '#38bdf8';
  } else if (rightMiddle.includes(lower)) {
    targetHand = 'right';
    targetFinger = 'Right Middle';
    fingerColor = '#818cf8';
  } else if (rightRing.includes(lower)) {
    targetHand = 'right';
    targetFinger = 'Right Ring';
    fingerColor = '#c084fc';
  } else if (rightPinky.includes(lower)) {
    targetHand = 'right';
    targetFinger = 'Right Pinky';
    fingerColor = '#f472b6';
  }

  // Opposite-Hand Shift Rule for uppercase
  const shiftHand: 'left' | 'right' = targetHand === 'left' ? 'right' : 'left';
  const shiftFinger = shiftHand === 'left' ? 'Left Pinky' : 'Right Pinky';

  let description = '';
  if (isUpper) {
    description = `Hold ${shiftHand.toUpperCase()} Shift with ${shiftFinger}, strike '${lower.toUpperCase()}' with ${targetFinger}.`;
  } else {
    description = `Strike '${lower}' with ${targetFinger}.`;
  }

  return {
    char,
    keyLabel: char,
    isShiftRequired: isUpper,
    shiftHand: isUpper ? shiftHand : undefined,
    shiftFinger: isUpper ? shiftFinger : undefined,
    targetHand,
    targetFinger,
    fingerColor,
    baseKey: lower,
    description,
    proTip: isUpper ? `Opposite Shift Rule: use ${shiftHand} hand Shift when typing ${targetHand} hand letters.` : undefined
  };
}

// Generate complete word typing plan
export function analyzeWordTypingPlan(word: string): WordTypingPlan {
  const characters = word.split('').map(getCharGuide);
  const punctuationCount = characters.filter(c => Object.keys(PUNCTUATION_MAP).includes(c.char) && c.char !== ' ').length;
  const shiftCount = characters.filter(c => c.isShiftRequired).length;

  let complexity: 'simple' | 'moderate' | 'complex' = 'simple';
  if (punctuationCount >= 2 || shiftCount >= 2 || (punctuationCount >= 1 && shiftCount >= 1)) {
    complexity = 'complex';
  } else if (punctuationCount >= 1 || shiftCount >= 1) {
    complexity = 'moderate';
  }

  let summaryTip = 'Standard rhythm. Keep fingers hovering gently over home row.';
  if (punctuationCount > 0 && shiftCount > 0) {
    summaryTip = 'Compound Word: Coordinate Shift modifier with opposite hand and return pinky to anchor immediately.';
  } else if (punctuationCount > 0) {
    summaryTip = 'Punctuation Anchor: Keep index fingers (F/J) anchored while reaching peripheral punctuation keys.';
  } else if (shiftCount > 0) {
    summaryTip = 'Capitalization: Use Opposite-Hand Shift to maintain uninterrupted typing cadence.';
  }

  return {
    word,
    characters,
    punctuationCount,
    shiftCount,
    complexity,
    summaryTip
  };
}

// Common Punctuation Cheat Sheet data for explorer view
export const PUNCTUATION_EXPLORER_ITEMS = [
  { symbol: '.', name: 'Period / Full Stop', key: '.', combo: '.', finger: 'Right Ring', hand: 'Right Hand', note: 'Bottom row direct curl from L key' },
  { symbol: ',', name: 'Comma', key: ',', combo: ',', finger: 'Right Middle', hand: 'Right Hand', note: 'Bottom row direct curl from K key' },
  { symbol: ';', name: 'Semicolon', key: ';', combo: ';', finger: 'Right Pinky', hand: 'Right Hand', note: 'Home row resting key (QWERTY anchor)' },
  { symbol: ':', name: 'Colon', key: ';', combo: 'Shift + ;', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap semicolon' },
  { symbol: '\'', name: 'Single Quote / Apostrophe', key: '\'', combo: '\'', finger: 'Right Pinky', hand: 'Right Hand', note: 'One key right of semicolon on home row' },
  { symbol: '"', name: 'Double Quote', key: '\'', combo: 'Shift + \'', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap quote key' },
  { symbol: '?', name: 'Question Mark', key: '/', combo: 'Shift + /', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap slash on bottom row' },
  { symbol: '!', name: 'Exclamation Point', key: '1', combo: 'Shift + 1', finger: 'Left Pinky', hand: 'Right Shift + Left Pinky', note: 'Hold Right Shift, reach Left Pinky up to 1' },
  { symbol: '-', name: 'Hyphen / Dash', key: '-', combo: '-', finger: 'Right Pinky', hand: 'Right Hand', note: 'Top number row past 0' },
  { symbol: '_', name: 'Underscore', key: '-', combo: 'Shift + -', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap hyphen key' },
  { symbol: '(', name: 'Open Parenthesis', key: '9', combo: 'Shift + 9', finger: 'Right Ring', hand: 'Left Shift + Right Ring', note: 'Hold Left Shift, reach Right Ring to 9' },
  { symbol: ')', name: 'Close Parenthesis', key: '0', combo: 'Shift + 0', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, reach Right Pinky to 0' },
  { symbol: '[', name: 'Open Bracket', key: '[', combo: '[', finger: 'Right Pinky', hand: 'Right Hand', note: 'Top row right of P key' },
  { symbol: ']', name: 'Close Bracket', key: ']', combo: ']', finger: 'Right Pinky', hand: 'Right Hand', note: 'Top row one key past [' },
  { symbol: '{', name: 'Open Curly Brace', key: '[', combo: 'Shift + [', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap [' },
  { symbol: '}', name: 'Close Curly Brace', key: ']', combo: 'Shift + ]', finger: 'Right Pinky', hand: 'Left Shift + Right Pinky', note: 'Hold Left Shift, tap ]' },
  { symbol: '/', name: 'Forward Slash', key: '/', combo: '/', finger: 'Right Pinky', hand: 'Right Hand', note: 'Bottom row next to Right Shift' },
  { symbol: '&', name: 'Ampersand', key: '7', combo: 'Shift + 7', finger: 'Right Index', hand: 'Left Shift + Right Index', note: 'Hold Left Shift, reach Right Index up to 7' }
];
