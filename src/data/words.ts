export const EASY_WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "it",
  "for", "not", "on", "with", "he", "as", "you", "do", "at", "this",
  "but", "his", "by", "from", "they", "we", "say", "her", "she", "or",
  "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know",
  "take", "people", "into", "year", "your", "good", "some", "could",
  "them", "see", "other", "than", "then", "now", "look", "only", "come",
  "its", "over", "think", "also", "back", "after", "use", "two", "how",
  "our", "work", "first", "well", "way", "even", "new", "want", "day",
  "most", "us", "fast", "mind", "glow", "flow", "type", "play", "game",
  "test", "key", "hand", "hero", "star", "ring", "gold", "blue", "sun"
];

export const MEDIUM_WORDS = [
  "journey", "explore", "keyboard", "freedom", "rhythm", "practice",
  "accuracy", "champion", "velocity", "balance", "dynamic", "focus",
  "thunder", "mountain", "whisper", "crystal", "horizon", "breathe",
  "machine", "instant", "silent", "diamond", "courage", "reflect",
  "captain", "digital", "network", "system", "program", "develop",
  "engineer", "mastery", "triumph", "starlight", "vibrant", "infinite",
  "element", "cascade", "spectrum", "bravery", "harmony", "destiny",
  "fortune", "gravity", "nebula", "radiant", "zenith", "quantum",
  "phantom", "monarch", "catalyst", "odyssey", "pinnacle", "solitude",
  "resilient", "velocity", "glacier", "phoenix", "mystic", "luminary"
];

export const HARD_WORDS = [
  "perseverance", "metamorphosis", "quintessential", "unprecedented",
  "juxtaposition", "idiosyncratic", "kaleidoscope", "serendipity",
  "equilibrium", "magnanimous", "phenomenological", "reconnaissance",
  "ubiquitous", "anachronistic", "ephemeral", "cacophony", "grandiloquent",
  "sesquipedalian", "effervescent", "labyrinthine", "surreptitious",
  "vicissitude", "supercilious", "perspicacious", "circumnavigate",
  "antediluvian", "heterogeneous", "prognosticate", "discombobulate",
  "ineffable", "inconsequential", "pulchritude", "verisimilitude"
];

export const TECH_WORDS = [
  "algorithm", "bandwidth", "compiler", "database", "encryption",
  "framework", "gigabyte", "heuristic", "interface", "javascript",
  "kernel", "latency", "microservice", "namespace", "optimizer",
  "protocol", "query", "repository", "synchronous", "throughput",
  "unified", "virtualization", "websocket", "bytecode", "container",
  "distributed", "asynchronous", "refactoring", "polymorphism", "recursion"
];

export const QUOTES = [
  { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  { text: "Continuous effort, not strength or intelligence, is the key to unlocking our potential.", author: "Winston Churchill" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Consistency is what transforms average into excellence.", author: "Tony Robbins" },
  { text: "Do not wait; the time will never be 'just right.' Start where you stand.", author: "George Herbert" },
  { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { text: "Precision beats power, and timing beats speed.", author: "Conor McGregor" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Focus is a muscle. The more you practice, the stronger it grows.", author: "Anonymous" },
  { text: "First do it, then do it right, then do it better.", author: "Addy Osmani" },
  { text: "Flow is the state of mind where effort dissolves into grace.", author: "Mihaly Csikszentmihalyi" }
];

export const PARAGRAPHS = [
  "Typing is more than pressing keys on a mechanical board. It is the direct translation of human thought into digital form. When rhythm, finger placement, and spatial awareness unite, the physical keyboard fades into the background, leaving only pure, uninterrupted creative momentum.",
  "Deep practice requires mindful observation. Every micro-hesitation, every missed keystroke, and every burst of acceleration tells a story about neural pathways forming under your fingertips. Focus on clean accuracy first, and remarkable speed will naturally follow.",
  "In the quiet solitude of dedicated training, mastery is built line by line. Consistent daily sessions of ten focused minutes far surpass irregular hours of rushed practice. Build your foundation steadily and embrace the steady cadence of deliberate improvement."
];

export const NUMBERS_LIST = [
  "1024", "2048", "4096", "8192", "1984", "2026", "365", "100", "777", "999",
  "12345", "98765", "42", "31415", "27182", "555", "8080", "3000", "5173", "9000"
];

export const PUNCTUATION_SNIPPETS = [
  "Ready, set, go!", "What's next?", "Step-by-step; never give up.",
  "Flow: focus, rhythm, mastery.", "Speed & accuracy (a golden pair).",
  "Keep moving forward -- no matter what!", "Key[0] = 'success';",
  "Is this 100% accurate?", "Yes, indeed! It works like magic."
];

// Helper to generate text based on test config
export function generateTestText(
  type: string,
  difficulty: string,
  wordCount: number = 35
): string {
  if (type === 'quotes') {
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    return q.text;
  }
  
  if (type === 'paragraph') {
    return PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
  }

  if (type === 'numbers') {
    const pool = NUMBERS_LIST;
    const res: string[] = [];
    for (let i = 0; i < wordCount; i++) {
      res.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return res.join(' ');
  }

  if (type === 'punctuation') {
    const res: string[] = [];
    for (let i = 0; i < Math.max(6, Math.floor(wordCount / 4)); i++) {
      res.push(PUNCTUATION_SNIPPETS[Math.floor(Math.random() * PUNCTUATION_SNIPPETS.length)]);
    }
    return res.join(' ');
  }

  // Words / Sentences / Mixed selection
  let pool = EASY_WORDS;
  if (difficulty === 'medium') {
    pool = [...EASY_WORDS, ...MEDIUM_WORDS, ...TECH_WORDS];
  } else if (difficulty === 'hard') {
    pool = [...MEDIUM_WORDS, ...HARD_WORDS, ...TECH_WORDS];
  } else if (difficulty === 'expert') {
    pool = [...HARD_WORDS, ...TECH_WORDS, ...NUMBERS_LIST];
  }

  const generated: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    let word = pool[Math.floor(Math.random() * pool.length)];
    if (type === 'sentences' && i % 8 === 0) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    if (type === 'sentences' && i % 8 === 7 && i > 0) {
      word += (Math.random() > 0.3 ? '.' : Math.random() > 0.5 ? '!' : '?');
    }
    if (type === 'mixed' && Math.random() < 0.15) {
      word = `${word}${Math.floor(Math.random() * 99)}`;
    }
    generated.push(word);
  }

  return generated.join(' ');
}
