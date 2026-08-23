import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Sliders,
  Sparkles,
  RotateCcw,
  Play,
  Check,
  X,
  Trophy,
  Zap,
  Target,
  Hand,
  CheckSquare,
  Square,
  Layers,
  Info,
  Clock,
  AlertCircle
} from 'lucide-react';
import { AppStateData, KeyStats } from '../types';
import { calculateAccuracy, calculateWpm } from '../utils/metrics';
import { sound } from '../utils/sound';

interface SelectKeysViewProps {
  state: AppStateData;
  onUpdateKeyStats: (key: string, isCorrect: boolean, timeMs: number) => void;
  onCompleteDrill?: (wpm: number, accuracy: number, xp: number) => void;
}

// Finger color mapping
const FINGER_COLORS: Record<string, string> = {
  'Left Pinky': 'text-rose-400 bg-rose-400/10 border-rose-400/30',
  'Left Ring': 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  'Left Middle': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  'Left Index': 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30',
  'Right Index': 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  'Right Middle': 'text-indigo-400 bg-indigo-400/10 border-indigo-400/30',
  'Right Ring': 'text-violet-400 bg-violet-400/10 border-violet-400/30',
  'Right Pinky': 'text-pink-400 bg-pink-400/10 border-pink-400/30',
  'Thumbs': 'text-white/60 bg-white/10 border-white/20'
};

const KEY_FINGER_MAP: Record<string, { hand: 'Left' | 'Right' | 'Both'; finger: string }> = {
  // Numbers & Shift symbols
  '`': { hand: 'Left', finger: 'Left Pinky' },
  '~': { hand: 'Left', finger: 'Left Pinky' },
  '1': { hand: 'Left', finger: 'Left Pinky' },
  '!': { hand: 'Left', finger: 'Left Pinky' },
  '2': { hand: 'Left', finger: 'Left Ring' },
  '@': { hand: 'Left', finger: 'Left Ring' },
  '3': { hand: 'Left', finger: 'Left Middle' },
  '#': { hand: 'Left', finger: 'Left Middle' },
  '4': { hand: 'Left', finger: 'Left Index' },
  '$': { hand: 'Left', finger: 'Left Index' },
  '5': { hand: 'Left', finger: 'Left Index' },
  '%': { hand: 'Left', finger: 'Left Index' },
  '6': { hand: 'Right', finger: 'Right Index' },
  '^': { hand: 'Right', finger: 'Right Index' },
  '7': { hand: 'Right', finger: 'Right Index' },
  '&': { hand: 'Right', finger: 'Right Index' },
  '8': { hand: 'Right', finger: 'Right Middle' },
  '*': { hand: 'Right', finger: 'Right Middle' },
  '9': { hand: 'Right', finger: 'Right Ring' },
  '(': { hand: 'Right', finger: 'Right Ring' },
  '0': { hand: 'Right', finger: 'Right Pinky' },
  ')': { hand: 'Right', finger: 'Right Pinky' },
  '-': { hand: 'Right', finger: 'Right Pinky' },
  '_': { hand: 'Right', finger: 'Right Pinky' },
  '=': { hand: 'Right', finger: 'Right Pinky' },
  '+': { hand: 'Right', finger: 'Right Pinky' },

  // Top Row
  'q': { hand: 'Left', finger: 'Left Pinky' },
  'w': { hand: 'Left', finger: 'Left Ring' },
  'e': { hand: 'Left', finger: 'Left Middle' },
  'r': { hand: 'Left', finger: 'Left Index' },
  't': { hand: 'Left', finger: 'Left Index' },
  'y': { hand: 'Right', finger: 'Right Index' },
  'u': { hand: 'Right', finger: 'Right Index' },
  'i': { hand: 'Right', finger: 'Right Middle' },
  'o': { hand: 'Right', finger: 'Right Ring' },
  'p': { hand: 'Right', finger: 'Right Pinky' },
  '[': { hand: 'Right', finger: 'Right Pinky' },
  '{': { hand: 'Right', finger: 'Right Pinky' },
  ']': { hand: 'Right', finger: 'Right Pinky' },
  '}': { hand: 'Right', finger: 'Right Pinky' },
  '\\': { hand: 'Right', finger: 'Right Pinky' },
  '|': { hand: 'Right', finger: 'Right Pinky' },

  // Home Row
  'a': { hand: 'Left', finger: 'Left Pinky' },
  's': { hand: 'Left', finger: 'Left Ring' },
  'd': { hand: 'Left', finger: 'Left Middle' },
  'f': { hand: 'Left', finger: 'Left Index' },
  'g': { hand: 'Left', finger: 'Left Index' },
  'h': { hand: 'Right', finger: 'Right Index' },
  'j': { hand: 'Right', finger: 'Right Index' },
  'k': { hand: 'Right', finger: 'Right Middle' },
  'l': { hand: 'Right', finger: 'Right Ring' },
  ';': { hand: 'Right', finger: 'Right Pinky' },
  ':': { hand: 'Right', finger: 'Right Pinky' },
  "'": { hand: 'Right', finger: 'Right Pinky' },
  '"': { hand: 'Right', finger: 'Right Pinky' },

  // Bottom Row
  'z': { hand: 'Left', finger: 'Left Pinky' },
  'x': { hand: 'Left', finger: 'Left Ring' },
  'c': { hand: 'Left', finger: 'Left Middle' },
  'v': { hand: 'Left', finger: 'Left Index' },
  'b': { hand: 'Left', finger: 'Left Index' },
  'n': { hand: 'Right', finger: 'Right Index' },
  'm': { hand: 'Right', finger: 'Right Index' },
  ',': { hand: 'Right', finger: 'Right Middle' },
  '<': { hand: 'Right', finger: 'Right Middle' },
  '.': { hand: 'Right', finger: 'Right Ring' },
  '>': { hand: 'Right', finger: 'Right Ring' },
  '/': { hand: 'Right', finger: 'Right Pinky' },
  '?': { hand: 'Right', finger: 'Right Pinky' },
  ' ': { hand: 'Both', finger: 'Thumbs' }
};

// Keyboard Rows for Visual Selection Grid
const KEYBOARD_ROWS = [
  [
    { key: '`', label: '`', shift: '~' },
    { key: '1', label: '1', shift: '!' },
    { key: '2', label: '2', shift: '@' },
    { key: '3', label: '3', shift: '#' },
    { key: '4', label: '4', shift: '$' },
    { key: '5', label: '5', shift: '%' },
    { key: '6', label: '6', shift: '^' },
    { key: '7', label: '7', shift: '&' },
    { key: '8', label: '8', shift: '*' },
    { key: '9', label: '9', shift: '(' },
    { key: '0', label: '0', shift: ')' },
    { key: '-', label: '-', shift: '_' },
    { key: '=', label: '=', shift: '+' }
  ],
  [
    { key: 'q', label: 'Q' },
    { key: 'w', label: 'W' },
    { key: 'e', label: 'E' },
    { key: 'r', label: 'R' },
    { key: 't', label: 'T' },
    { key: 'y', label: 'Y' },
    { key: 'u', label: 'U' },
    { key: 'i', label: 'I' },
    { key: 'o', label: 'O' },
    { key: 'p', label: 'P' },
    { key: '[', label: '[', shift: '{' },
    { key: ']', label: ']', shift: '}' }
  ],
  [
    { key: 'a', label: 'A' },
    { key: 's', label: 'S' },
    { key: 'd', label: 'D' },
    { key: 'f', label: 'F', isHoming: true },
    { key: 'g', label: 'G' },
    { key: 'h', label: 'H' },
    { key: 'j', label: 'J', isHoming: true },
    { key: 'k', label: 'K' },
    { key: 'l', label: 'L' },
    { key: ';', label: ';', shift: ':' },
    { key: "'", label: "'", shift: '"' }
  ],
  [
    { key: 'z', label: 'Z' },
    { key: 'x', label: 'X' },
    { key: 'c', label: 'C' },
    { key: 'v', label: 'V' },
    { key: 'b', label: 'B' },
    { key: 'n', label: 'N' },
    { key: 'm', label: 'M' },
    { key: ',', label: ',', shift: '<' },
    { key: '.', label: '.', shift: '>' },
    { key: '/', label: '/', shift: '?' }
  ]
];

// Curated dictionary for key-filtered word generator
const COMPREHENSIVE_WORD_LIST = [
  'a', 'ad', 'ah', 'all', 'am', 'an', 'and', 'as', 'ask', 'at',
  'be', 'bed', 'been', 'best', 'big', 'bit', 'blue', 'book', 'both', 'boy', 'but', 'by',
  'call', 'can', 'car', 'care', 'case', 'cat', 'city', 'clean', 'clear', 'close', 'cold', 'come', 'cool',
  'dad', 'dark', 'day', 'deal', 'deep', 'did', 'do', 'dog', 'door', 'down', 'draw', 'dry',
  'each', 'early', 'earth', 'east', 'easy', 'eat', 'edge', 'end', 'even', 'ever', 'eye',
  'face', 'fact', 'fall', 'far', 'fast', 'feel', 'few', 'fill', 'find', 'fine', 'fire', 'first', 'fish', 'five', 'flat', 'fly', 'food', 'foot', 'for', 'form', 'four', 'free', 'from', 'full',
  'game', 'get', 'girl', 'give', 'glad', 'glass', 'go', 'gold', 'good', 'great', 'green', 'grow',
  'had', 'half', 'hand', 'hard', 'has', 'have', 'he', 'head', 'hear', 'heat', 'help', 'her', 'here', 'high', 'hill', 'him', 'his', 'hold', 'home', 'hope', 'hot', 'hour', 'house', 'how',
  'if', 'in', 'into', 'is', 'it', 'its',
  'job', 'join', 'joy', 'jump', 'just',
  'keep', 'key', 'kind', 'king', 'knew', 'know',
  'land', 'large', 'last', 'late', 'lay', 'lead', 'left', 'leg', 'let', 'life', 'light', 'like', 'line', 'list', 'live', 'long', 'look', 'love', 'low',
  'made', 'main', 'make', 'man', 'many', 'map', 'mark', 'may', 'me', 'mean', 'men', 'might', 'mind', 'miss', 'moon', 'more', 'most', 'move', 'much', 'must', 'my',
  'name', 'near', 'need', 'never', 'new', 'next', 'nice', 'night', 'no', 'none', 'noon', 'north', 'not', 'note', 'now', 'number',
  'of', 'off', 'often', 'oil', 'old', 'on', 'once', 'one', 'only', 'open', 'or', 'order', 'other', 'our', 'out', 'over', 'own',
  'page', 'paper', 'part', 'pass', 'past', 'pay', 'path', 'people', 'pick', 'piece', 'place', 'plain', 'plan', 'plant', 'play', 'point', 'poor', 'port', 'pose', 'post', 'pull', 'pure', 'push', 'put',
  'rain', 'ran', 'read', 'real', 'red', 'rest', 'rich', 'ride', 'right', 'ring', 'river', 'road', 'rock', 'room', 'root', 'round', 'row', 'rule', 'run',
  'said', 'sail', 'same', 'sat', 'saw', 'say', 'sea', 'see', 'seem', 'self', 'send', 'set', 'seven', 'shall', 'she', 'ship', 'shoe', 'shop', 'short', 'show', 'side', 'sign', 'simple', 'sing', 'sir', 'sit', 'six', 'size', 'skin', 'sky', 'sleep', 'slow', 'small', 'snow', 'so', 'soft', 'some', 'son', 'song', 'soon', 'sound', 'south', 'space', 'speak', 'speed', 'spell', 'spend', 'stand', 'star', 'start', 'state', 'stay', 'step', 'still', 'stone', 'stop', 'story', 'study', 'such', 'sun', 'sure', 'sweet',
  'table', 'tail', 'take', 'talk', 'tall', 'tell', 'ten', 'test', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'thick', 'thin', 'thing', 'think', 'third', 'this', 'those', 'though', 'three', 'through', 'time', 'tiny', 'to', 'today', 'together', 'told', 'too', 'took', 'top', 'total', 'touch', 'toward', 'town', 'track', 'tree', 'true', 'try', 'turn', 'two',
  'under', 'unit', 'until', 'up', 'upon', 'us', 'use', 'usual',
  'vary', 'very', 'view', 'voice',
  'wait', 'walk', 'wall', 'want', 'war', 'warm', 'was', 'wash', 'watch', 'water', 'wave', 'way', 'we', 'week', 'well', 'went', 'were', 'west', 'what', 'wheel', 'when', 'where', 'which', 'while', 'white', 'who', 'whole', 'why', 'wide', 'wild', 'will', 'wind', 'window', 'winter', 'wish', 'with', 'without', 'wood', 'word', 'work', 'world', 'would', 'write',
  'year', 'yes', 'yet', 'you', 'young', 'your',
  'zero', 'zone'
];

export const SelectKeysView: React.FC<SelectKeysViewProps> = ({
  state,
  onUpdateKeyStats,
  onCompleteDrill
}) => {
  // Selected Keys Set
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['f', 'j', 'd', 'k']);
  const [drillMode, setDrillMode] = useState<'words' | 'ngrams' | 'cadence' | 'punctuation'>('words');
  const [drillLength, setDrillLength] = useState<number>(30); // word count
  const [includeShift, setIncludeShift] = useState<boolean>(false);

  // Active Drill State
  const [generatedText, setGeneratedText] = useState<string>('');
  const [typedInput, setTypedInput] = useState<string>('');
  const [isDrillActive, setIsDrillActive] = useState<boolean>(false);
  const [drillCompleted, setDrillCompleted] = useState<boolean>(false);

  // Stats for the active drill
  const [correctKeystrokes, setCorrectKeystrokes] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [drillKeyStats, setDrillKeyStats] = useState<Record<string, { attempts: number; correct: number; errors: number }>>({});
  const [lastCompletedStats, setLastCompletedStats] = useState<{
    wpm: number;
    accuracy: number;
    duration: number;
    xp: number;
  } | null>(null);

  // Live Refs for non-stale timing and accuracy calculations
  const inputRef = useRef<HTMLInputElement>(null);
  const lastKeyTimeRef = useRef<number>(Date.now());
  const drillStartTimeRef = useRef<number>(0);
  const correctCountRef = useRef<number>(0);
  const totalCountRef = useRef<number>(0);
  const drillStatsRef = useRef<Record<string, { attempts: number; correct: number; errors: number }>>({});

  // Preset Handlers
  const applyPreset = (preset: string) => {
    sound.playKeyClick();
    switch (preset) {
      case 'homerow':
        setSelectedKeys(['a', 's', 'd', 'f', 'j', 'k', 'l', ';']);
        break;
      case 'index':
        setSelectedKeys(['f', 'g', 'r', 't', 'v', 'b', 'j', 'h', 'u', 'y', 'm', 'n']);
        break;
      case 'toprow':
        setSelectedKeys(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']);
        break;
      case 'bottomrow':
        setSelectedKeys(['z', 'x', 'c', 'v', 'b', 'n', 'm']);
        break;
      case 'vowels':
        setSelectedKeys(['a', 'e', 'i', 'o', 'u']);
        break;
      case 'lefthand':
        setSelectedKeys(['q', 'w', 'e', 'r', 't', 'a', 's', 'd', 'f', 'g', 'z', 'x', 'c', 'v', 'b']);
        break;
      case 'righthand':
        setSelectedKeys(['y', 'u', 'i', 'o', 'p', 'h', 'j', 'k', 'l', ';', 'n', 'm', ',', '.', '/']);
        break;
      case 'numbers':
        setSelectedKeys(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
        break;
      case 'punctuation':
        setSelectedKeys(['.', ',', ';', "'", '-', '/', '[', ']']);
        break;
      case 'weak': {
        const stats = (state.keyboardStats || {}) as Record<string, KeyStats>;
        const weakList = Object.entries(stats)
          .map(([key, stat]) => ({
            key: key.toLowerCase(),
            acc: stat && stat.attempts > 0 ? (stat.correct / stat.attempts) * 100 : 100,
            errors: stat ? stat.errors : 0
          }))
          .filter(k => k.key.length === 1 && k.key !== ' ' && (k.errors > 0 || k.acc < 92))
          .sort((a, b) => a.acc - b.acc || b.errors - a.errors)
          .slice(0, 6)
          .map(k => k.key);

        if (weakList.length > 0) {
          setSelectedKeys(weakList);
        } else {
          // Default fallbacks
          setSelectedKeys(['q', 'z', 'x', 'p', 'b', 'y']);
        }
        break;
      }
      case 'all':
        setSelectedKeys([
          'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
          'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
          '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
          '.', ',', ';', "'", '-', '/'
        ]);
        break;
      case 'clear':
        setSelectedKeys([]);
        break;
      default:
        break;
    }
  };

  // Toggle single key
  const toggleKey = (k: string) => {
    sound.playKeyClick();
    const lower = k.toLowerCase();
    setSelectedKeys(prev => {
      if (prev.includes(lower)) {
        return prev.filter(x => x !== lower);
      } else {
        return [...prev, lower];
      }
    });
  };

  // Generate drill text based on selected keys and mode
  const generateDrillText = useCallback(() => {
    if (selectedKeys.length === 0) {
      setGeneratedText('');
      setTypedInput('');
      setIsDrillActive(false);
      setDrillCompleted(false);
      return;
    }

    const keySet = new Set(selectedKeys.map(k => k.toLowerCase()));
    let words: string[] = [];

    if (drillMode === 'cadence') {
      // Single key or paired alternating rhythmic patterns (e.g. "fff jjj fff jjj", "fjfjf jfjfj")
      const patterns: string[] = [];
      const keys = [...selectedKeys];

      for (let i = 0; i < drillLength; i++) {
        if (keys.length === 1) {
          const k = keys[0];
          const len = 3 + (i % 4);
          patterns.push(k.repeat(len));
        } else {
          const k1 = keys[i % keys.length];
          const k2 = keys[(i + 1) % keys.length];
          const k3 = keys[(i + 2) % keys.length];
          if (i % 3 === 0) {
            patterns.push(`${k1}${k2}${k1}${k2}`);
          } else if (i % 3 === 1) {
            patterns.push(`${k1}${k1}${k2}${k2}`);
          } else {
            patterns.push(`${k1}${k2}${k3}`);
          }
        }
      }
      words = patterns.slice(0, drillLength);
    } else if (drillMode === 'ngrams') {
      // High-frequency n-grams using selected keys
      const ngrams: string[] = [];
      const keys = [...selectedKeys];

      for (let i = 0; i < drillLength; i++) {
        const wordLen = 3 + Math.floor(Math.random() * 3);
        let word = '';
        for (let j = 0; j < wordLen; j++) {
          word += keys[Math.floor(Math.random() * keys.length)];
        }
        ngrams.push(word);
      }
      words = ngrams;
    } else if (drillMode === 'words') {
      // Find dictionary words containing ONLY selected keys
      const strictlyMatch = COMPREHENSIVE_WORD_LIST.filter(w => {
        const letters = w.toLowerCase().split('');
        return letters.every(ch => keySet.has(ch));
      });

      if (strictlyMatch.length >= 4) {
        // Pure dictionary words matching the exact subset
        for (let i = 0; i < drillLength; i++) {
          const w = strictlyMatch[Math.floor(Math.random() * strictlyMatch.length)];
          words.push(w);
        }
      } else {
        // If not enough strict dictionary words exist (e.g. only 1-2 keys selected),
        // generate smart syllable words using ONLY the selected keys
        const keys = [...selectedKeys];
        for (let i = 0; i < drillLength; i++) {
          if (keys.length === 1) {
            const k = keys[0];
            words.push(k.repeat(2 + (i % 4)));
          } else {
            const tokenLen = 2 + (i % 4);
            let token = '';
            for (let j = 0; j < tokenLen; j++) {
              token += keys[Math.floor(Math.random() * keys.length)];
            }
            words.push(token);
          }
        }
      }
    } else if (drillMode === 'punctuation') {
      // Punctuation emphasis drills
      const punctKeys = selectedKeys.filter(k => ['.', ',', ';', "'", '-', '/', '!', '?', ':', '"', '[', ']'].includes(k));
      const activePunct = punctKeys.length > 0 ? punctKeys : ['.', ',', ';', "'"];
      const baseWords = ['focus', 'speed', 'precision', 'cadence', 'rhythm', 'mastery', 'steady', 'flow', 'rapid', 'tactile'];

      for (let i = 0; i < drillLength; i++) {
        const w = baseWords[i % baseWords.length];
        const p = activePunct[i % activePunct.length];
        if (i % 3 === 0) {
          words.push(`${w}${p}`);
        } else if (i % 3 === 1) {
          words.push(`${p}${w}`);
        } else {
          words.push(w);
        }
      }
    }

    // Apply capitalization if requested
    if (includeShift && words.length > 0) {
      words = words.map((w, idx) => {
        if (idx % 3 === 0 && w.length > 0) {
          return w.charAt(0).toUpperCase() + w.slice(1);
        }
        return w;
      });
    }

    const fullText = words.join(' ');
    setGeneratedText(fullText);
    setTypedInput('');
    setIsDrillActive(false);
    setDrillCompleted(false);
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setMistakes(0);
    setCombo(0);
    setDrillKeyStats({});

    correctCountRef.current = 0;
    totalCountRef.current = 0;
    drillStatsRef.current = {};
    drillStartTimeRef.current = 0;
  }, [selectedKeys, drillMode, drillLength, includeShift]);

  // Auto generate on selection change
  useEffect(() => {
    generateDrillText();
  }, [selectedKeys, drillMode, drillLength, includeShift, generateDrillText]);

  // Start or reset the drill
  const handleStartDrill = useCallback(() => {
    sound.playKeyClick();
    setTypedInput('');
    setIsDrillActive(true);
    setDrillCompleted(false);

    const now = Date.now();
    drillStartTimeRef.current = now;
    lastKeyTimeRef.current = now;
    correctCountRef.current = 0;
    totalCountRef.current = 0;
    drillStatsRef.current = {};

    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setMistakes(0);
    setCombo(0);
    setDrillKeyStats({});

    // Focus hidden input
    inputRef.current?.focus();
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }, []);

  // Complete Drill
  const handleFinishDrill = useCallback(() => {
    setDrillCompleted(true);
    setIsDrillActive(false);

    const now = Date.now();
    const startTime = drillStartTimeRef.current > 0 ? drillStartTimeRef.current : now - 1000;
    const durationSec = Math.max(1, (now - startTime) / 1000);
    const finalWpm = calculateWpm(correctCountRef.current, durationSec);
    const finalAcc = calculateAccuracy(correctCountRef.current, totalCountRef.current);
    const xpEarned = Math.round(30 + finalWpm * 1.5 + (finalAcc >= 95 ? 40 : 15));

    setLastCompletedStats({
      wpm: finalWpm,
      accuracy: finalAcc,
      duration: Math.round(durationSec),
      xp: xpEarned
    });

    if (finalAcc >= 95) {
      confetti({ particleCount: 70, spread: 60 });
      sound.playLevelUp();
    } else {
      sound.playSuccess();
    }

    if (onCompleteDrill) {
      onCompleteDrill(finalWpm, finalAcc, xpEarned);
    }
  }, [onCompleteDrill]);

  // Typing Input Handling
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (drillCompleted || selectedKeys.length === 0 || !generatedText) return;

    const val = e.target.value;

    // Auto-start drill immediately if not active yet
    if (!isDrillActive || drillStartTimeRef.current === 0) {
      const now = Date.now();
      setIsDrillActive(true);
      drillStartTimeRef.current = now;
      lastKeyTimeRef.current = now;
    }

    const prevLen = typedInput.length;
    const now = Date.now();
    const timeDelta = Math.min(2000, now - lastKeyTimeRef.current);
    lastKeyTimeRef.current = now;

    if (val.length > prevLen) {
      // Key pressed
      const typedChar = val[val.length - 1];
      const expectedChar = generatedText[val.length - 1];
      const isCorrect = typedChar === expectedChar;

      totalCountRef.current += 1;
      setTotalKeystrokes(totalCountRef.current);

      // Track key stats
      if (expectedChar) {
        const lowerKey = expectedChar.toLowerCase();
        onUpdateKeyStats(lowerKey, isCorrect, timeDelta);

        const currentStat = drillStatsRef.current[lowerKey] || { attempts: 0, correct: 0, errors: 0 };
        const updatedStat = {
          attempts: currentStat.attempts + 1,
          correct: currentStat.correct + (isCorrect ? 1 : 0),
          errors: currentStat.errors + (isCorrect ? 0 : 1)
        };
        drillStatsRef.current[lowerKey] = updatedStat;
        setDrillKeyStats({ ...drillStatsRef.current });
      }

      if (isCorrect) {
        sound.playKeyClick();
        correctCountRef.current += 1;
        setCorrectKeystrokes(correctCountRef.current);
        setCombo(c => {
          const next = c + 1;
          if (next > 0 && next % 20 === 0) sound.playCombo(next / 20);
          return next;
        });
      } else {
        sound.playError();
        setMistakes(m => m + 1);
        setCombo(0);
      }
    } else if (val.length < prevLen) {
      // Backspace
      sound.playKeyClick();
    }

    setTypedInput(val);

    // Check completion
    if (val.length >= generatedText.length && generatedText.length > 0) {
      handleFinishDrill();
    }
  };

  // Keyboard Shortcuts (Tab to restart/shuffle, Escape to reset)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (drillCompleted) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      generateDrillText();
      handleStartDrill();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      handleStartDrill();
      return;
    }
  };

  // Global keydown listener to focus the input automatically
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in another input / textarea
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') &&
        document.activeElement !== inputRef.current
      ) {
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        generateDrillText();
        handleStartDrill();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        handleStartDrill();
        return;
      }

      // Ignore isolated modifier keys
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) {
        return;
      }

      // Auto-focus the input if not already focused
      if (!drillCompleted && selectedKeys.length > 0) {
        if (document.activeElement !== inputRef.current) {
          inputRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [drillCompleted, selectedKeys, generateDrillText, handleStartDrill]);

  // Live active key guidance
  const nextTargetChar = generatedText[typedInput.length] || '';
  const nextKeyInfo = KEY_FINGER_MAP[nextTargetChar] || KEY_FINGER_MAP[nextTargetChar.toLowerCase()] || null;

  // Selected key summary info
  const selectedCount = selectedKeys.length;
  const now = Date.now();
  const startTime = drillStartTimeRef.current > 0 ? drillStartTimeRef.current : now;
  const liveElapsed = Math.max(1, (now - startTime) / 1000);
  const liveWpm = isDrillActive ? calculateWpm(correctKeystrokes, liveElapsed) : 0;
  const liveAccuracy = calculateAccuracy(correctKeystrokes, totalKeystrokes);

  return (
    <div id="select-keys-section" className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-[#0a0a0a] border border-white/5 shadow-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] uppercase tracking-widest font-mono mb-2">
            <Sliders className="w-3 h-3" />
            <span>Custom Key Targeter</span>
          </div>
          <h1 className="font-editorial text-3xl font-light text-white tracking-wide">Select Keys</h1>
          <p className="text-xs text-white/40 mt-1 max-w-xl leading-relaxed">
            Pick any single key or custom combination of keys. The engine generates focused, tactile practice drills tailored specifically to your chosen keystrokes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0d0d0d] border border-white/5 text-xs font-mono text-white/60">
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              <strong className="text-white">{selectedCount}</strong> {selectedCount === 1 ? 'Key' : 'Keys'} Selected
            </span>
          </div>
        </div>
      </div>

      {/* Preset Filter Bar */}
      <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-white/50" />
            <span>Quick Key Presets</span>
          </span>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => applyPreset('all')}
              className="text-[10px] uppercase tracking-wider font-mono text-white/40 hover:text-white transition-colors cursor-pointer"
            >
              Select All
            </button>
            <span className="text-white/20">•</span>
            <button
              onClick={() => applyPreset('clear')}
              className="text-[10px] uppercase tracking-wider font-mono text-rose-400/60 hover:text-rose-400 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'homerow', label: 'Home Row (ASDF JKL;)' },
            { id: 'index', label: 'Index Fingers (FG RT VB JH UY MN)' },
            { id: 'toprow', label: 'Top Row (QWERTY...)' },
            { id: 'bottomrow', label: 'Bottom Row (ZXCVBNM)' },
            { id: 'vowels', label: 'Vowels (AEIOU)' },
            { id: 'weak', label: 'My Weakest Keys (Auto)' },
            { id: 'lefthand', label: 'Left Hand Only' },
            { id: 'righthand', label: 'Right Hand Only' },
            { id: 'numbers', label: 'Number Row (1-0)' },
            { id: 'punctuation', label: 'Punctuation Marks' },
          ].map(preset => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              className="px-3 py-1.5 rounded-lg bg-[#0d0d0d] hover:bg-white/10 text-white/70 hover:text-white border border-white/5 hover:border-white/20 text-xs font-mono transition-all cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Visual Keyboard Selector Grid */}
      <div className="p-6 rounded-xl bg-[#080808] border border-white/10 shadow-2xl space-y-3 select-none">
        <div className="flex items-center justify-between pb-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Hand className="w-4 h-4 text-emerald-400" />
            <span className="text-xs uppercase tracking-wider font-mono text-white/70">
              Interactive Keyboard Map (Click keys to toggle)
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-mono text-white/40">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-emerald-400/80 inline-block" /> Selected
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-white/10 inline-block" /> Unselected
            </span>
          </div>
        </div>

        {/* Keyboard Layout Rows */}
        <div className="flex flex-col items-center gap-2 py-2 overflow-x-auto">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-1.5 w-full justify-center min-w-[620px]">
              {row.map(k => {
                const lowerKey = k.key.toLowerCase();
                const isSelected = selectedKeys.includes(lowerKey);
                const stat = state.keyboardStats?.[lowerKey];
                const keyAccuracy = stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;

                return (
                  <button
                    key={k.key}
                    id={`select-key-${lowerKey}`}
                    onClick={() => toggleKey(lowerKey)}
                    className={`relative flex flex-col items-center justify-center rounded-lg font-mono transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400 scale-[1.03]'
                        : 'bg-[#121212] border-white/10 text-white/50 hover:border-white/30 hover:text-white'
                    } ${
                      rowIdx === 0
                        ? 'w-10 h-11 sm:w-11 sm:h-12 text-xs border'
                        : 'w-11 h-12 sm:w-12 sm:h-13 text-sm border'
                    }`}
                  >
                    {/* Shift character if any */}
                    {k.shift && (
                      <span className="text-[9px] opacity-40 leading-none mb-0.5">
                        {k.shift}
                      </span>
                    )}

                    <span className={`font-semibold ${isSelected ? 'text-emerald-300 font-bold' : ''}`}>
                      {k.label}
                    </span>

                    {/* Homing nub for F & J */}
                    {k.isHoming && (
                      <span className="w-2.5 h-0.5 bg-white/40 rounded-full mt-0.5" />
                    )}

                    {/* Checkmark badge when selected */}
                    {isSelected && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 text-black flex items-center justify-center text-[8px] font-bold shadow">
                        ✓
                      </span>
                    )}

                    {/* Accuracy mini dot if user has typed this key */}
                    {keyAccuracy !== null && (
                      <span
                        className={`absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full ${
                          keyAccuracy >= 95 ? 'bg-emerald-400' : keyAccuracy >= 80 ? 'bg-amber-400' : 'bg-rose-400'
                        }`}
                        title={`${keyAccuracy}% Accuracy (${stat?.attempts || 0} hits)`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Spacebar Row */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => toggleKey(' ')}
              className={`w-64 sm:w-80 h-10 rounded-lg border font-mono text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
                selectedKeys.includes(' ')
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400'
                  : 'bg-[#121212] border-white/10 text-white/40 hover:border-white/30 hover:text-white'
              }`}
            >
              <span>Space Bar Rhythm</span>
              {selectedKeys.includes(' ') && <Check className="w-3 h-3 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* Selected Keys Chips Pillbox */}
        <div className="pt-3 border-t border-white/5 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
            Active Targets:
          </span>
          {selectedKeys.length === 0 ? (
            <span className="text-xs text-rose-400/80 font-mono">No keys selected. Click keys above to select.</span>
          ) : (
            selectedKeys.map(k => (
              <span
                key={k}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold"
              >
                <span>{k === ' ' ? '␣ Space' : k.toUpperCase()}</span>
                <button
                  onClick={() => toggleKey(k)}
                  className="hover:text-white cursor-pointer ml-0.5"
                  title="Remove Key"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      {/* Drill Generator Configuration Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-xl bg-[#0a0a0a] border border-white/5">
        {/* Drill Generation Mode */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-mono tracking-wider text-white/40 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-white/50" />
            <span>Practice Drill Mode</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0d0d0d] border border-white/5 text-xs font-mono">
            {[
              { id: 'words', label: 'Filtered Words' },
              { id: 'cadence', label: 'Rhythm Repetition' },
              { id: 'ngrams', label: 'N-Gram Flow' },
              { id: 'punctuation', label: 'Punctuation Drills' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => {
                  sound.playKeyClick();
                  setDrillMode(m.id as any);
                }}
                className={`py-1.5 px-2 rounded text-center transition-colors cursor-pointer ${
                  drillMode === m.id
                    ? 'bg-white text-black font-semibold shadow'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Word Length */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-mono tracking-wider text-white/40 flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-white/50" />
            <span>Drill Length</span>
          </label>
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#0d0d0d] border border-white/5 text-xs font-mono">
            {[
              { count: 15, label: '15 Words' },
              { count: 30, label: '30 Words' },
              { count: 50, label: '50 Words' },
              { count: 80, label: '80 Words' },
            ].map(l => (
              <button
                key={l.count}
                onClick={() => {
                  sound.playKeyClick();
                  setDrillLength(l.count);
                }}
                className={`flex-1 py-1.5 rounded text-center transition-colors cursor-pointer ${
                  drillLength === l.count
                    ? 'bg-white text-black font-semibold shadow'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modifiers & Actions */}
        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-mono tracking-wider text-white/40 flex items-center gap-1.5">
            <Hand className="w-3 h-3 text-white/50" />
            <span>Modifiers & Guides</span>
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playKeyClick();
                setIncludeShift(s => !s);
              }}
              className={`flex-1 py-2 px-3 rounded-lg border text-xs font-mono transition-colors cursor-pointer flex items-center justify-between ${
                includeShift
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-semibold'
                  : 'bg-[#0d0d0d] border-white/5 text-white/40 hover:text-white/80'
              }`}
            >
              <span>⇧ Capitalization</span>
              {includeShift ? <CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> : <Square className="w-3.5 h-3.5 text-white/30" />}
            </button>

            <button
              onClick={() => {
                sound.playKeyClick();
                generateDrillText();
              }}
              className="py-2 px-3.5 rounded-lg bg-[#0d0d0d] hover:bg-white/10 border border-white/5 text-white/60 hover:text-white text-xs font-mono transition-colors cursor-pointer flex items-center gap-1.5"
              title="Regenerate drill text"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Finger Guidance Indicator */}
      {isDrillActive && nextKeyInfo && (
        <div className="p-3.5 rounded-xl bg-[#080808] border border-white/10 flex items-center justify-between shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center font-mono font-bold text-emerald-400 text-lg">
              {nextTargetChar === ' ' ? '␣' : nextTargetChar}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="text-white/40">Next Strike:</span>
                <span className="text-white font-bold">{nextTargetChar === ' ' ? 'Spacebar' : `Key [ ${nextTargetChar} ]`}</span>
              </div>
              <p className="text-[11px] text-white/50">
                Use <strong className="text-emerald-300">{nextKeyInfo.hand} Hand</strong> — {nextKeyInfo.finger}
              </p>
            </div>
          </div>

          <div className={`px-3 py-1 rounded-full border text-[11px] font-mono uppercase tracking-wider ${FINGER_COLORS[nextKeyInfo.finger] || 'text-white/60 bg-white/5 border-white/10'}`}>
            {nextKeyInfo.finger}
          </div>
        </div>
      )}

      {/* Live Drill Typing Arena */}
      <div
        id="select-keys-typing-arena"
        onClick={() => {
          inputRef.current?.focus();
          if (!isDrillActive && !drillCompleted && selectedKeys.length > 0) {
            handleStartDrill();
          }
        }}
        className={`relative p-8 sm:p-10 rounded-xl bg-[#0a0a0a] border transition-all duration-200 text-center space-y-6 shadow-2xl cursor-text min-h-[260px] flex flex-col justify-between ${
          isDrillActive
            ? 'border-emerald-500/40 ring-1 ring-emerald-500/20'
            : 'border-white/10 hover:border-white/20'
        }`}
      >
        {/* Hidden input capturing typed characters */}
        <input
          ref={inputRef}
          type="text"
          id="select-keys-hidden-input"
          value={typedInput}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          className="absolute opacity-0 pointer-events-none w-0 h-0"
          tabIndex={0}
        />

        {/* Top Arena Header info */}
        <div className="flex items-center justify-between text-xs font-mono text-white/40 border-b border-white/5 pb-3 pointer-events-none">
          <div className="flex items-center gap-3">
            <span>
              Target Keys: <strong className="text-emerald-400">{selectedKeys.length > 0 ? selectedKeys.map(k => k === ' ' ? 'SPACE' : k.toUpperCase()).join(' ') : 'NONE'}</strong>
            </span>
            <span>•</span>
            <span>Mode: <strong className="text-white uppercase">{drillMode}</strong></span>
          </div>

          <div className="flex items-center gap-4">
            {generatedText && (
              <span>Progress: <strong className="text-white">{typedInput.length} / {generatedText.length}</strong></span>
            )}
            {isDrillActive && (
              <span>Speed: <strong className="text-emerald-400">{liveWpm} WPM</strong></span>
            )}
            {isDrillActive && (
              <span>Accuracy: <strong className="text-white">{liveAccuracy}%</strong></span>
            )}
          </div>
        </div>

        {/* Text Display Area with Letter Highlighting */}
        {selectedKeys.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[140px] text-white/40 space-y-2 select-none">
            <AlertCircle className="w-8 h-8 text-amber-400/60" />
            <p className="text-sm font-mono text-white/60">No keys selected.</p>
            <p className="text-xs font-mono text-white/40">Select one or more keys from the keyboard above or choose a preset.</p>
          </div>
        ) : (
          <div className="font-mono text-2xl sm:text-3xl leading-relaxed tracking-wider text-left min-h-[140px] select-none pointer-events-none flex flex-wrap items-center">
            {generatedText.split('').map((char, index) => {
              const isTyped = index < typedInput.length;
              const typedChar = typedInput[index];
              const isCorrect = isTyped && typedChar === char;
              const isCurrent = index === typedInput.length;

              return (
                <span
                  key={index}
                  className={`relative transition-colors duration-75 ${
                    isTyped
                      ? isCorrect
                        ? 'text-white font-medium'
                        : 'text-rose-400 bg-rose-500/20 underline decoration-rose-500'
                      : isCurrent
                      ? 'text-emerald-400 font-bold'
                      : 'text-white/30'
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute -left-[2px] top-1 bottom-1 w-[2px] bg-emerald-400 animate-pulse rounded-full" />
                  )}
                  {char === ' ' ? (isCurrent ? '␣' : ' ') : char}
                </span>
              );
            })}
          </div>
        )}

        {/* Footer Prompt / Controls */}
        <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10 pointer-events-auto">
          <div className="text-[11px] font-mono text-white/40">
            {selectedKeys.length === 0 ? (
              <span>Pick target keys above to activate drill.</span>
            ) : !isDrillActive && !drillCompleted ? (
              <span>Click anywhere in arena or <strong className="text-emerald-400">Start Practice Drill</strong> to type.</span>
            ) : isDrillActive ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Typing in progress... Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">ESC</kbd> to restart or <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono text-[10px]">TAB</kbd> for new words.</span>
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {!isDrillActive && !drillCompleted ? (
              <button
                id="start-selected-keys-drill"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartDrill();
                }}
                disabled={selectedKeys.length === 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-30 disabled:cursor-not-allowed text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>Start Practice Drill</span>
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  sound.playKeyClick();
                  handleStartDrill();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restart Drill</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Post-Drill Results Card */}
      {drillCompleted && lastCompletedStats && (
        <div className="p-8 rounded-xl bg-[#0a0a0a] border border-emerald-500/30 text-center space-y-6 shadow-2xl animate-in fade-in zoom-in duration-300">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-xs">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <span>Target Drill Completed!</span>
          </div>

          <h2 className="font-editorial text-3xl font-light text-white">Custom Key Drill Summary</h2>

          {/* Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Drill Speed</div>
              <div className="font-editorial text-3xl font-light text-emerald-400 font-mono mt-1">
                {lastCompletedStats.wpm} <span className="text-xs text-white/40">WPM</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Accuracy</div>
              <div className="font-editorial text-3xl font-light text-white font-mono mt-1">
                {lastCompletedStats.accuracy}%
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">Duration</div>
              <div className="font-editorial text-3xl font-light text-white font-mono mt-1">
                {lastCompletedStats.duration}s
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">XP Gained</div>
              <div className="font-editorial text-3xl font-light text-amber-400 font-mono mt-1">
                +{lastCompletedStats.xp}
              </div>
            </div>
          </div>

          {/* Key-by-key breakdown for this drill */}
          {Object.keys(drillKeyStats).length > 0 && (
            <div className="p-4 rounded-xl bg-[#0d0d0d] border border-white/5 max-w-2xl mx-auto text-left space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                Key Performance Breakdown
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {(Object.entries(drillKeyStats) as [string, { attempts: number; correct: number; errors: number }][]).map(([key, s]) => {
                  const acc = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 100;
                  return (
                    <div
                      key={key}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 font-mono text-xs flex items-center gap-2"
                    >
                      <span className="font-bold text-white uppercase">{key === ' ' ? '␣' : key}</span>
                      <span className={acc >= 95 ? 'text-emerald-400' : acc >= 80 ? 'text-amber-400' : 'text-rose-400'}>
                        {acc}% ({s.correct}/{s.attempts})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleStartDrill}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Practice Again</span>
            </button>

            <button
              onClick={() => {
                generateDrillText();
                handleStartDrill();
              }}
              className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>New Words with Same Keys</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
