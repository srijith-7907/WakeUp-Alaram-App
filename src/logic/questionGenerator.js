/**
 * Dynamic Question Generation & Answer Validation Engine for WakeUp!
 * Generates engaging, brain-activating, unambiguous questions locally across
 * Mathematics, English, and Logical Reasoning.
 */

export const QUESTION_CATEGORIES = [
  { id: 'mixed', label: 'Mixed (All Categories)' },
  { id: 'math', label: 'Mathematics' },
  { id: 'english', label: 'English' },
  { id: 'logic', label: 'Logical Reasoning' },
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates 3 plausible unique integer distractors close to the true answer
 * (including same-last-digit traps so MCQ requires real calculation).
 */
function buildNumericOptions(correctNum) {
  const set = new Set([correctNum]);
  const offsets = [-20, -12, -10, -8, -6, -4, -3, -2, 2, 3, 4, 6, 8, 10, 12, 20];

  let guard = 0;
  while (set.size < 4 && guard < 60) {
    guard += 1;
    const offset = pickRandom(offsets);
    const candidate = correctNum + offset;
    if (candidate >= 0) {
      set.add(candidate);
    }
  }

  let fallback = 1;
  while (set.size < 4) {
    set.add(correctNum + fallback);
    fallback += 1;
  }

  return shuffleArray([...set]).map((n) => String(n));
}

// ============================================================================
// A. MATHEMATICS GENERATOR
// ============================================================================

function generateMathQuestion(difficulty, preferAlternateFormat = false) {
  let prompt = '';
  let answerNum = 0;
  let subType = 'Arithmetic';

  if (difficulty === 'easy') {
    // Engaging multi-step mental math even on Easy (no trivial single-digit facts)
    const variant = randomInt(1, 6);
    if (variant === 1) {
      const a = randomInt(13, 24);
      const b = randomInt(6, 9);
      const c = randomInt(27, 89);
      prompt = `(${a} × ${b}) + ${c} = ?`;
      answerNum = a * b + c;
      subType = 'Order of Operations';
    } else if (variant === 2) {
      const a = randomInt(7, 13);
      const b = randomInt(6, 12);
      const prod = a * b;
      const total = prod + randomInt(35, 115);
      prompt = `${total} - (${a} × ${b}) = ?`;
      answerNum = total - prod;
      subType = 'Order of Operations';
    } else if (variant === 3) {
      const a = randomInt(17, 34);
      const b = randomInt(6, 9);
      prompt = `${a} × ${b} = ?`;
      answerNum = a * b;
      subType = 'Mental Multiplication';
    } else if (variant === 4) {
      const divisor = randomInt(7, 15);
      const quotient = randomInt(13, 29);
      const dividend = divisor * quotient;
      prompt = `${dividend} ÷ ${divisor} = ?`;
      answerNum = quotient;
      subType = 'Exact Division';
    } else if (variant === 5) {
      const x = randomInt(8, 22);
      const mult = randomInt(6, 12);
      const sub = randomInt(14, 48);
      const rhs = mult * x - sub;
      prompt = `Solve for ?: (${mult} × ?) - ${sub} = ${rhs}`;
      answerNum = x;
      subType = 'Missing Number';
    } else {
      const percents = [15, 25, 35, 40, 60];
      const pct = pickRandom(percents);
      const step = pct % 25 === 0 ? 4 : pct % 5 === 0 ? 20 : 10;
      const base = randomInt(6, 18) * step;
      prompt = `What is ${pct}% of ${base}?`;
      answerNum = (pct * base) / 100;
      subType = 'Percentages';
    }
  } else if (difficulty === 'medium') {
    const variant = randomInt(1, 6);
    if (variant === 1) {
      const a = randomInt(18, 36);
      const b = randomInt(13, 24);
      prompt = `${a} × ${b} = ?`;
      answerNum = a * b;
      subType = '2-Digit Multiplication';
    } else if (variant === 2) {
      const c = randomInt(7, 14);
      const d = randomInt(6, 12);
      const a = randomInt(16, 29);
      const b = randomInt(11, 17);
      const prod1 = a * b;
      const prod2 = c * d;
      prompt = `(${a} × ${b}) - (${c} × ${d}) = ?`;
      answerNum = prod1 - prod2;
      subType = 'Multi-Step Expression';
    } else if (variant === 3) {
      const pairs = [
        { pct: 15, step: 20 },
        { pct: 35, step: 20 },
        { pct: 45, step: 20 },
        { pct: 25, step: 4 },
        { pct: 75, step: 4 },
      ];
      const p1 = pickRandom(pairs);
      const p2 = pickRandom(pairs);
      const b1 = randomInt(6, 16) * p1.step;
      const b2 = randomInt(4, 12) * p2.step;
      prompt = `(${p1.pct}% of ${b1}) + (${p2.pct}% of ${b2}) = ?`;
      answerNum = (p1.pct * b1) / 100 + (p2.pct * b2) / 100;
      subType = 'Compound Percentages';
    } else if (variant === 4) {
      const fracs = [
        { num: 3, den: 4 },
        { num: 2, den: 5 },
        { num: 3, den: 5 },
        { num: 5, den: 6 },
        { num: 3, den: 8 },
      ];
      const f1 = pickRandom(fracs);
      const f2 = pickRandom(fracs);
      const b1 = f1.den * randomInt(8, 24);
      const b2 = f2.den * randomInt(6, 18);
      prompt = `(${f1.num}/${f1.den} of ${b1}) + (${f2.num}/${f2.den} of ${b2}) = ?`;
      answerNum = (b1 / f1.den) * f1.num + (b2 / f2.den) * f2.num;
      subType = 'Compound Fractions';
    } else if (variant === 5) {
      const n = randomInt(13, 24);
      const offset = randomInt(25, 115);
      prompt = `${n}² - ${offset} = ?`;
      answerNum = n * n - offset;
      subType = 'Squares & Arithmetic';
    } else {
      const x = randomInt(9, 28);
      const m = randomInt(7, 16);
      const c = randomInt(19, 64);
      const rhs = m * x + c;
      prompt = `If ${m}x + ${c} = ${rhs}, what is x?`;
      answerNum = x;
      subType = 'Linear Equation';
    }
  } else {
    // Hard: genuinely challenging mental math & multi-step algebra
    const variant = randomInt(1, 6);
    if (variant === 1) {
      const a = randomInt(34, 78);
      const b = randomInt(19, 43);
      prompt = `${a} × ${b} = ?`;
      answerNum = a * b;
      subType = 'Heavy Multiplication';
    } else if (variant === 2) {
      const a = randomInt(24, 46);
      const b = randomInt(14, 22);
      const c = randomInt(11, 18);
      const d = randomInt(8, 15);
      const e = randomInt(25, 95);
      prompt = `(${a} × ${b}) - (${c} × ${d}) + ${e} = ?`;
      answerNum = a * b - c * d + e;
      subType = '3-Step Expression';
    } else if (variant === 3) {
      const pct = pickRandom([35, 45, 65, 85]);
      const base = randomInt(12, 36) * 20;
      const div = randomInt(11, 19);
      const q = randomInt(12, 26);
      prompt = `(${pct}% of ${base}) + (${div * q} ÷ ${div}) = ?`;
      answerNum = (pct * base) / 100 + q;
      subType = 'Percentage & Division';
    } else if (variant === 4) {
      // Two-step algebra: solve x then evaluate 2nd expression
      const x = randomInt(7, 21);
      const a = randomInt(4, 9);
      const b = randomInt(11, 35);
      const c = randomInt(3, 7);
      const d = randomInt(5, 19);
      const rhs = a * x + b;
      prompt = `If ${a}x + ${b} = ${rhs}, what is ${c}x - ${d}?`;
      answerNum = c * x - d;
      subType = 'Two-Step Algebra';
    } else if (variant === 5) {
      const f1 = pickRandom([
        { num: 5, den: 6 },
        { num: 7, den: 8 },
        { num: 4, den: 5 },
      ]);
      const f2 = pickRandom([
        { num: 2, den: 7 },
        { num: 3, den: 7 },
        { num: 1, den: 3 },
      ]);
      const b1 = f1.den * randomInt(20, 42);
      const b2 = f2.den * randomInt(8, 20);
      prompt = `(${f1.num}/${f1.den} of ${b1}) - (${f2.num}/${f2.den} of ${b2}) = ?`;
      answerNum = (b1 / f1.den) * f1.num - (b2 / f2.den) * f2.num;
      subType = 'Fraction Difference';
    } else {
      const a = randomInt(23, 49);
      const b = randomInt(17, 34);
      const c = randomInt(15, 60);
      const mod = pickRandom([7, 8, 9, 11, 12]);
      const total = a * b + c;
      prompt = `What is the remainder when (${a} × ${b}) + ${c} is divided by ${mod}?`;
      answerNum = total % mod;
      subType = 'Modular Arithmetic';
    }
  }

  const format = preferAlternateFormat ? 'mcq' : 'text';
  const answer = String(answerNum);

  return {
    id: `math_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'math',
    subType,
    difficulty,
    format,
    prompt,
    options: format === 'mcq' ? buildNumericOptions(answerNum) : null,
    answer,
    acceptedAnswers: [answer],
  };
}

// ============================================================================
// B. ENGLISH QUESTION BANK (CHALLENGING VOCAB, GRAMMAR TRAPS, & ANALOGIES)
// ============================================================================

const ENGLISH_BANK = {
  easy: [
    {
      subType: 'Grammar Trap',
      format: 'mcq',
      prompt: 'Choose the grammatically correct sentence:',
      answer: 'Neither the coach nor the players were satisfied with the score.',
      options: [
        'Neither the coach nor the players were satisfied with the score.',
        'Neither the coach nor the players was satisfied with the score.',
        'Neither the coach or the players were satisfied with the score.',
        'Neither the coach nor the players has been satisfied with the score.',
      ],
    },
    {
      subType: 'Confusable Words',
      format: 'text',
      prompt: 'Fill in the blank ("fewer" or "less"): There are ___ students in the lab today than yesterday.',
      answer: 'fewer',
      acceptedAnswers: ['fewer'],
    },
    {
      subType: 'Antonyms',
      format: 'text',
      prompt: 'Type a single-word antonym for "Abundant" (starts with "s"):',
      answer: 'scarce',
      acceptedAnswers: ['scarce', 'sparse', 'scant'],
    },
    {
      subType: 'Correct Spelling',
      format: 'mcq',
      prompt: 'Select the correctly spelled word:',
      answer: 'Separate',
      options: ['Separate', 'Seperate', 'Sepparate', 'Seperete'],
    },
    {
      subType: 'Subject-Verb Agreement',
      format: 'mcq',
      prompt: 'Complete the sentence: The quality of all the morning lectures ___ improved.',
      answer: 'has',
      options: ['has', 'have', 'are', 'were'],
    },
    {
      subType: 'Synonyms',
      format: 'mcq',
      prompt: 'Choose the closest synonym for "Candid":',
      answer: 'Frank and honest',
      options: ['Frank and honest', 'Secretive and shy', 'Overly dramatic', 'Carelessly rushed'],
    },
    {
      subType: 'Word Choice',
      format: 'text',
      prompt: 'Fill in the blank ("affect" or "effect"): Sleep deprivation can negatively ___ memory recall.',
      answer: 'affect',
      acceptedAnswers: ['affect'],
    },
    {
      subType: 'Correct Spelling',
      format: 'text',
      prompt: 'Type the correct spelling of the word meaning "without doubt": "definately" or "definitely"?',
      answer: 'definitely',
      acceptedAnswers: ['definitely'],
    },
  ],
  medium: [
    {
      subType: 'Confusable Words',
      format: 'text',
      prompt: 'Fill in the blank ("complement" or "compliment"): Good lighting and clean typography ___ each other.',
      answer: 'complement',
      acceptedAnswers: ['complement'],
    },
    {
      subType: 'Confusable Words',
      format: 'text',
      prompt: 'Fill in the blank ("principal" or "principle"): She refused to compromise on her core ethical ___.',
      answer: 'principle',
      acceptedAnswers: ['principle', 'principles'],
    },
    {
      subType: 'Correct Spelling',
      format: 'mcq',
      prompt: 'Select the ONLY correctly spelled word:',
      answer: 'Perseverance',
      options: ['Perseverance', 'Perseverence', 'Perserverance', 'Perseveranse'],
    },
    {
      subType: 'Correct Spelling',
      format: 'text',
      prompt: 'Type the correct spelling of the noun from "occur" ("occurence" or "occurrence"):',
      answer: 'occurrence',
      acceptedAnswers: ['occurrence'],
    },
    {
      subType: 'Sentence Correction',
      format: 'mcq',
      prompt: 'Identify the sentence with NO grammatical error:',
      answer: 'Between you and me, the exam was tougher than expected.',
      options: [
        'Between you and me, the exam was tougher than expected.',
        'Between you and I, the exam was tougher than expected.',
        'Between you and myself, the exam was tougher than expected.',
        'Me and you agree the exam was tougher than expected.',
      ],
    },
    {
      subType: 'Verbal Analogy',
      format: 'mcq',
      prompt: 'Complete the analogy: "Benevolent is to Kind as Malevolent is to ___"',
      answer: 'Malicious',
      options: ['Malicious', 'Generous', 'Indifferent', 'Timid'],
    },
    {
      subType: 'Vocabulary Precision',
      format: 'mcq',
      prompt: 'What does "Equivocal" mean?',
      answer: 'Open to more than one interpretation; ambiguous',
      options: [
        'Open to more than one interpretation; ambiguous',
        'Equal in size and weight',
        'Spoken loudly and confidently',
        'Impossible to reverse once started',
      ],
    },
    {
      subType: 'Grammar Trap',
      format: 'mcq',
      prompt: 'Choose the sentence that fixes the dangling modifier correctly:',
      answer: 'Walking across campus, I heard the morning bell ring.',
      options: [
        'Walking across campus, I heard the morning bell ring.',
        'Walking across campus, the morning bell rang loudly.',
        'Having walked across campus, the bell was heard.',
        'Walking across campus, it started ringing loudly.',
      ],
    },
  ],
  hard: [
    {
      subType: 'Vocabulary Precision',
      format: 'mcq',
      prompt: 'Which word means "to make a problem less severe or painful"?',
      answer: 'Ameliorate',
      options: ['Ameliorate', 'Exacerbate', 'Obfuscate', 'Proliferate'],
    },
    {
      subType: 'Antonyms',
      format: 'mcq',
      prompt: 'What is the closest antonym for "Taciturn"?',
      answer: 'Garrulous',
      options: ['Garrulous', 'Reticent', 'Stoic', 'Laconic'],
    },
    {
      subType: 'Correct Spelling',
      format: 'mcq',
      prompt: 'Identify the ONLY correctly spelled word:',
      answer: 'Supersede',
      options: ['Supersede', 'Supercede', 'Superseed', 'Suppersede'],
    },
    {
      subType: 'Correct Spelling',
      format: 'text',
      prompt: 'Type the correct spelling of the word meaning "scrupulously careful" ("concientious" or "conscientious"):',
      answer: 'conscientious',
      acceptedAnswers: ['conscientious'],
    },
    {
      subType: 'Subjunctive & Inversion',
      format: 'mcq',
      prompt: 'Identify the grammatically flawless sentence:',
      answer: 'Scarcely had the lecture begun when the power went out.',
      options: [
        'Scarcely had the lecture begun when the power went out.',
        'Scarcely had the lecture begun than the power went out.',
        'Scarcely the lecture had begun when the power went out.',
        'Scarcely did the lecture began when the power went out.',
      ],
    },
    {
      subType: 'Verbal Analogy',
      format: 'mcq',
      prompt: 'Complete the analogy: "Cacophony is to Noise as Euphony is to ___"',
      answer: 'Harmony',
      options: ['Harmony', 'Silence', 'Chaos', 'Echo'],
    },
    {
      subType: 'Confusable Words',
      format: 'text',
      prompt: 'Fill in the blank ("elicit" or "illicit"): The sharp question was designed to ___ an immediate answer.',
      answer: 'elicit',
      acceptedAnswers: ['elicit'],
    },
    {
      subType: 'Subjunctive Mood',
      format: 'text',
      prompt: 'Fill in the blank with the proper subjunctive verb: "If I ___ in charge of scheduling, exams would start at 10 AM."',
      answer: 'were',
      acceptedAnswers: ['were'],
    },
  ],
};

function generateEnglishQuestion(difficulty, preferAlternateFormat = false) {
  const pool = ENGLISH_BANK[difficulty] || ENGLISH_BANK.easy;
  const formatFiltered = preferAlternateFormat
    ? pool.filter((item) => item.format === 'text')
    : pool;
  const chosen = pickRandom(formatFiltered.length > 0 ? formatFiltered : pool);

  return {
    id: `eng_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'english',
    subType: chosen.subType,
    difficulty,
    format: chosen.format,
    prompt: chosen.prompt,
    options: chosen.options ? shuffleArray(chosen.options) : null,
    answer: chosen.answer,
    acceptedAnswers: chosen.acceptedAnswers || [chosen.answer],
  };
}

// ============================================================================
// C. LOGICAL REASONING GENERATOR
// ============================================================================

function generateLogicQuestion(difficulty, preferAlternateFormat = false) {
  if (difficulty === 'easy') {
    const variant = randomInt(1, 5);
    if (variant === 1) {
      // ×2 + offset sequence (e.g. 4, 9, 19, 39, 79, __?)
      const start = randomInt(2, 6);
      const offset = randomInt(1, 3);
      const seq = [start];
      for (let i = 0; i < 4; i += 1) {
        seq.push(seq[seq.length - 1] * 2 + offset);
      }
      const nextVal = seq[seq.length - 1] * 2 + offset;
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Recursive Sequence',
        difficulty,
        format,
        prompt: `Find the next number in the sequence: ${seq.join(', ')}, __?`,
        options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
        answer: String(nextVal),
        acceptedAnswers: [String(nextVal)],
      };
    }

    if (variant === 2) {
      // Increasing difference sequence (+4, +7, +10, +13...)
      const start = randomInt(3, 12);
      const initDiff = randomInt(3, 6);
      const stepInc = randomInt(2, 4);
      const seq = [start];
      let diff = initDiff;
      for (let i = 0; i < 4; i += 1) {
        seq.push(seq[seq.length - 1] + diff);
        diff += stepInc;
      }
      const nextVal = seq[seq.length - 1] + diff;
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Difference Pattern',
        difficulty,
        format,
        prompt: `Complete the pattern: ${seq.join(', ')}, __?`,
        options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
        answer: String(nextVal),
        acceptedAnswers: [String(nextVal)],
      };
    }

    if (variant === 3) {
      // Tricky odd one out: 3 primes vs 1 sneaky composite (39, 51, 57, 87, 91)
      const primes = shuffleArray([19, 29, 37, 43, 53, 61, 71, 73]).slice(0, 3);
      const odd = pickRandom([39, 51, 57, 87, 91, 93]);
      const options = shuffleArray([...primes, odd]).map(String);
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Odd One Out',
        difficulty,
        format: 'mcq',
        prompt: `Find the odd one out (hint: check divisibility): ${options.join(', ')}`,
        options,
        answer: String(odd),
        acceptedAnswers: [String(odd)],
      };
    }

    if (variant === 4) {
      // Multi-letter alphabet coding sum
      const words = ['BRAIN', 'SMART', 'CLOCK', 'ALERT', 'FOCUS', 'SHARP'];
      const word = pickRandom(words);
      const sum = [...word].reduce((acc, ch) => acc + (ch.charCodeAt(0) - 64), 0);
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Coding Puzzle',
        difficulty,
        format,
        prompt: `If A = 1, B = 2, C = 3, ..., Z = 26, what is the sum of letter values for "${word}"?`,
        options: format === 'mcq' ? buildNumericOptions(sum) : null,
        answer: String(sum),
        acceptedAnswers: [String(sum)],
      };
    }

    // Alphabet jump sequence (+2, +3, +4, +5, +6)
    const startCode = randomInt(65, 69); // A..E
    const letters = [];
    let current = startCode;
    for (let step = 2; step <= 5; step += 1) {
      letters.push(String.fromCharCode(current));
      current += step;
    }
    letters.push(String.fromCharCode(current));
    const nextChar = String.fromCharCode(current + 6);
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Alphabet Sequence',
      difficulty,
      format: 'text',
      prompt: `What capital letter comes next: ${letters.join(', ')}, __?`,
      options: null,
      answer: nextChar,
      acceptedAnswers: [nextChar.toLowerCase()],
    };
  }

  if (difficulty === 'medium') {
    const variant = randomInt(1, 5);
    if (variant === 1) {
      // Alternating dual-operation sequence: ×mult, -sub, ×mult, -sub
      const start = randomInt(3, 7);
      const mult = pickRandom([2, 3]);
      const sub = randomInt(2, 5);
      const seq = [start];
      for (let i = 0; i < 5; i += 1) {
        const prev = seq[seq.length - 1];
        seq.push(i % 2 === 0 ? prev * mult : prev - sub);
      }
      const last = seq[seq.length - 1];
      // i=5 is odd -> next step subtracts sub
      const nextVal = last - sub;
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Alternating Rule',
        difficulty,
        format,
        prompt: `Deduce the alternating rule and find the next number: ${seq.join(', ')}, __?`,
        options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
        answer: String(nextVal),
        acceptedAnswers: [String(nextVal)],
      };
    }

    if (variant === 2) {
      // Prime-difference sequence (+3, +5, +7, +11, +13, +17)
      const base = randomInt(2, 11);
      const primeDiffs = [3, 5, 7, 11, 13, 17];
      const seq = [base];
      for (let i = 0; i < 5; i += 1) {
        seq.push(seq[seq.length - 1] + primeDiffs[i]);
      }
      const nextVal = seq[seq.length - 1] + primeDiffs[5];
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Prime-Step Sequence',
        difficulty,
        format,
        prompt: `Find the next number (look closely at the differences): ${seq.join(', ')}, __?`,
        options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
        answer: String(nextVal),
        acceptedAnswers: [String(nextVal)],
      };
    }

    if (variant === 3) {
      // Clock angle puzzle (even minutes guarantee exact integer degrees!)
      const h = randomInt(1, 11);
      const m = pickRandom([10, 20, 30, 40, 50]);
      const rawAngle = Math.abs(30 * h - 5.5 * m);
      const smallerAngle = Math.min(rawAngle, 360 - rawAngle);
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Clock Geometry',
        difficulty,
        format,
        prompt: `What is the smaller angle (in degrees) between the hour and minute hands at ${h}:${m}?`,
        options: format === 'mcq' ? buildNumericOptions(smallerAngle) : null,
        answer: String(smallerAngle),
        acceptedAnswers: [String(smallerAngle)],
      };
    }

    if (variant === 4) {
      // Reverse alphabet cipher (Z=1, Y=2, ..., A=26)
      const words = ['ACE', 'BAD', 'WIZ', 'JOG', 'BOX', 'VEX'];
      const word = pickRandom(words);
      const sum = [...word].reduce((acc, ch) => acc + (91 - ch.charCodeAt(0)), 0);
      const format = preferAlternateFormat ? 'mcq' : 'text';
      return {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        category: 'logic',
        subType: 'Reverse Cipher',
        difficulty,
        format,
        prompt: `In a reverse cipher where Z = 1, Y = 2, X = 3, ..., A = 26, what is the sum for "${word}"?`,
        options: format === 'mcq' ? buildNumericOptions(sum) : null,
        answer: String(sum),
        acceptedAnswers: [String(sum)],
      };
    }

    // Two-sided day offset puzzle
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const pastOffset = randomInt(9, 20);
    const futureOffset = randomInt(12, 31);
    const pastDayIdx = randomInt(0, 6);
    const todayIdx = (pastDayIdx + pastOffset) % 7;
    const targetDay = days[(todayIdx + futureOffset) % 7];
    const distractors = shuffleArray(days.filter((d) => d !== targetDay)).slice(0, 3);
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Modular Calendar',
      difficulty,
      format: 'mcq',
      prompt: `If ${pastOffset} days ago was ${days[pastDayIdx]}, what day of the week will it be ${futureOffset} days from today?`,
      options: shuffleArray([targetDay, ...distractors]),
      answer: targetDay,
      acceptedAnswers: [targetDay.toLowerCase()],
    };
  }

  // Hard logic
  const variant = randomInt(1, 5);
  if (variant === 1) {
    // Square-step sequence (+4, +9, +16, +25, +36)
    const base = randomInt(2, 12);
    const seq = [base];
    for (let k = 2; k <= 5; k += 1) {
      seq.push(seq[seq.length - 1] + k * k);
    }
    const nextVal = seq[seq.length - 1] + 36;
    const format = preferAlternateFormat ? 'mcq' : 'text';
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Square-Step Sequence',
      difficulty,
      format,
      prompt: `Find the next number in this sequence: ${seq.join(', ')}, __?`,
      options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
      answer: String(nextVal),
      acceptedAnswers: [String(nextVal)],
    };
  }

  if (variant === 2) {
    // Interleaved dual sequence:
    // Odd indices (0, 2, 4, 6): squares n², (n+1)², (n+2)², (n+3)²
    // Even indices (1, 3, 5, 7): start +5, +7, +9, +11
    const n = randomInt(2, 5);
    const bStart = randomInt(14, 24);
    const seq = [
      n * n,
      bStart,
      (n + 1) * (n + 1),
      bStart + 5,
      (n + 2) * (n + 2),
      bStart + 12,
      (n + 3) * (n + 3),
    ];
    const nextVal = bStart + 21; // +5, +7, +9
    const format = preferAlternateFormat ? 'mcq' : 'text';
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Interleaved Sequence',
      difficulty,
      format,
      prompt: `Two sequences are interleaved here. Find the next number: ${seq.join(', ')}, __?`,
      options: format === 'mcq' ? buildNumericOptions(nextVal) : null,
      answer: String(nextVal),
      acceptedAnswers: [String(nextVal)],
    };
  }

  if (variant === 3) {
    // Weighted cipher (A=2, B=4, C=6...)
    const words = ['LOGIC', 'WAKE', 'MIND', 'CODE', 'PULSE', 'QUIZ'];
    const word = pickRandom(words);
    const sum = [...word].reduce((acc, ch) => acc + (ch.charCodeAt(0) - 64) * 2, 0);
    const format = preferAlternateFormat ? 'mcq' : 'text';
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Weighted Cipher',
      difficulty,
      format,
      prompt: `If A = 2, B = 4, C = 6, ..., Z = 52, what is the sum of letter values for "${word}"?`,
      options: format === 'mcq' ? buildNumericOptions(sum) : null,
      answer: String(sum),
      acceptedAnswers: [String(sum)],
    };
  }

  if (variant === 4) {
    // Dynamic age-ratio deduction:
    // Father is 3x son now. In Y years, father is 2x son -> 3s + Y = 2(s + Y) -> s = Y!
    const years = randomInt(10, 18);
    const format = preferAlternateFormat ? 'mcq' : 'text';
    return {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: 'logic',
      subType: 'Algebraic Puzzle',
      difficulty,
      format,
      prompt: `A mentor is currently 3 times as old as her student. In ${years} years, she will be exactly twice as old as the student. How old is the student right now?`,
      options: format === 'mcq' ? buildNumericOptions(years) : null,
      answer: String(years),
      acceptedAnswers: [String(years)],
    };
  }

  // Truth-teller / Liar & Constraint Deduction Puzzles
  const puzzles = [
    {
      prompt:
        'Four students (Ananya, Rohan, Vikram, Meera) sit in a row facing North. Vikram is to the immediate left of Meera. Rohan is not at either end, and Ananya sits at the extreme right. Who sits at the extreme LEFT?',
      answer: 'Vikram',
      options: ['Vikram', 'Rohan', 'Meera', 'Ananya'],
    },
    {
      prompt:
        'Exactly one of three boxes (Red, Blue, Green) contains a key. Red says: "The key is in Blue." Blue says: "The key is not in me." Green says: "The key is not in me." If ONLY ONE box tells the truth, which box holds the key?',
      answer: 'Green',
      options: ['Green', 'Red', 'Blue', 'Cannot be determined'],
    },
    {
      prompt:
        'If all Engineers are Problem-Solvers, and some Problem-Solvers are Musicians, which statement MUST be true?',
      answer: 'Some Problem-Solvers are Engineers',
      options: [
        'Some Problem-Solvers are Engineers',
        'Some Engineers are Musicians',
        'No Musician is an Engineer',
        'All Problem-Solvers are Engineers',
      ],
    },
    {
      prompt:
        'A clock loses 4 minutes every hour. It is set to the exact time at 6:00 AM. What time does this faulty clock show when the true time is 11:00 AM the same morning?',
      answer: '10:40 AM',
      options: ['10:40 AM', '10:44 AM', '10:36 AM', '11:20 AM'],
    },
  ];
  const chosen = pickRandom(puzzles);
  return {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: 'logic',
    subType: 'Logical Deduction',
    difficulty,
    format: 'mcq',
    prompt: chosen.prompt,
    options: shuffleArray(chosen.options),
    answer: chosen.answer,
    acceptedAnswers: [chosen.answer.toLowerCase()],
  };
}

// ============================================================================
// PUBLIC API: GENERATE & VALIDATE
// ============================================================================

/**
 * Generates a single unambiguous question based on category and difficulty.
 * Retries up to 5 times if the prompt duplicates avoidPrompt.
 */
export function generateQuestion({
  category = 'mixed',
  difficulty = 'easy',
  avoidPrompt = '',
  preferAlternateFormat = false,
} = {}) {
  const concreteCategories = ['math', 'english', 'logic'];
  const resolvedCategory =
    category === 'mixed' || !concreteCategories.includes(category)
      ? pickRandom(concreteCategories)
      : category;

  let question = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    if (resolvedCategory === 'math') {
      question = generateMathQuestion(difficulty, preferAlternateFormat);
    } else if (resolvedCategory === 'english') {
      question = generateEnglishQuestion(difficulty, preferAlternateFormat);
    } else {
      question = generateLogicQuestion(difficulty, preferAlternateFormat);
    }

    if (question.prompt !== avoidPrompt) {
      break;
    }
  }

  return question;
}

/**
 * Normalizes text input for resilient, unambiguous answer checking.
 */
function normalizeAnswer(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Validates a user's submitted answer against the generated question.
 */
export function validateAnswer(question, rawInput) {
  const normalizedInput = normalizeAnswer(rawInput);
  if (!normalizedInput) {
    return {
      isEmpty: true,
      isCorrect: false,
      message: 'Please enter or select an answer before submitting.',
    };
  }

  if (!question) {
    return {
      isEmpty: false,
      isCorrect: false,
      message: 'No active question found.',
    };
  }

  const accepted = (question.acceptedAnswers || [question.answer]).map(normalizeAnswer);

  if (accepted.includes(normalizedInput)) {
    return {
      isEmpty: false,
      isCorrect: true,
      message: 'Correct! Alarm dismissed.',
    };
  }

  const inputNumber = Number(normalizedInput);
  const answerNumber = Number(normalizeAnswer(question.answer));
  if (
    !Number.isNaN(inputNumber) &&
    !Number.isNaN(answerNumber) &&
    normalizedInput !== '' &&
    inputNumber === answerNumber
  ) {
    return {
      isEmpty: false,
      isCorrect: true,
      message: 'Correct! Alarm dismissed.',
    };
  }

  return {
    isEmpty: false,
    isCorrect: false,
    message: 'Incorrect answer. Focus and try again!',
  };
}
