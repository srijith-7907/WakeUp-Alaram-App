/**
 * Adaptive Difficulty State Machine for WakeUp!
 * Adjusts puzzle difficulty and question format based on consecutive incorrect attempts
 * while keeping challenges mentally solvable without impossible spikes.
 */

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];

export const DIFFICULTY_LABELS = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

/**
 * Creates the initial adaptive difficulty tracking object when an alarm triggers.
 */
export function createAdaptiveState(initialDifficulty = 'easy', adaptiveEnabled = true) {
  const validInitial = DIFFICULTY_LEVELS.includes(initialDifficulty) ? initialDifficulty : 'easy';
  const startingDifficulty = validInitial;

  return {
    currentDifficulty: startingDifficulty,
    configuredDifficulty: validInitial,
    consecutiveWrong: 0,
    totalIncorrect: 0,
    preferAlternateFormat: false,
    enabled: Boolean(adaptiveEnabled),
    feedbackNote: adaptiveEnabled
      ? `Adaptive difficulty active (starting at ${DIFFICULTY_LABELS[startingDifficulty]}).`
      : `Fixed difficulty: ${DIFFICULTY_LABELS[validInitial]}.`,
  };
}

/**
 * Evaluates an incorrect answer and computes the next adaptive state.
 * Rules:
 * - 1st miss: Keep the same difficulty and allow retry on the current question.
 * - 2nd consecutive miss: Keep the same difficulty, generate a fresh question.
 * - 3rd consecutive miss: Step up difficulty slightly (easy -> medium, medium -> hard)
 *   or switch question format if already at hard.
 * - 4th+ consecutive miss: Alternate format and adjust sensibly without making it impossible.
 */
export function processIncorrectAttempt(state) {
  const nextConsecutive = state.consecutiveWrong + 1;
  const nextTotal = state.totalIncorrect + 1;

  if (!state.enabled) {
    const shouldReplace = nextConsecutive >= 2;
    return {
      nextState: {
        ...state,
        consecutiveWrong: nextConsecutive,
        totalIncorrect: nextTotal,
        feedbackNote: shouldReplace
          ? `Incorrect. Generating a fresh ${DIFFICULTY_LABELS[state.currentDifficulty]} question.`
          : 'Incorrect answer. Check your work and try again!',
      },
      shouldGenerateNewQuestion: shouldReplace,
    };
  }

  // Adaptive difficulty enabled
  if (nextConsecutive === 1) {
    return {
      nextState: {
        ...state,
        consecutiveWrong: 1,
        totalIncorrect: nextTotal,
        feedbackNote: `1st miss — staying at ${DIFFICULTY_LABELS[state.currentDifficulty]}. Try this one again!`,
      },
      shouldGenerateNewQuestion: false,
    };
  }

  if (nextConsecutive === 2) {
    return {
      nextState: {
        ...state,
        consecutiveWrong: 2,
        totalIncorrect: nextTotal,
        feedbackNote: `2nd consecutive miss — loading a fresh ${DIFFICULTY_LABELS[state.currentDifficulty]} question.`,
      },
      shouldGenerateNewQuestion: true,
    };
  }

  if (nextConsecutive === 3) {
    let nextDifficulty = state.currentDifficulty;
    let nextAlternate = state.preferAlternateFormat;
    let note = '';

    if (state.currentDifficulty === 'easy') {
      nextDifficulty = 'medium';
      note = '3rd consecutive miss — stepping up to Medium to engage your focus.';
    } else if (state.currentDifficulty === 'medium') {
      nextDifficulty = 'hard';
      note = '3rd consecutive miss — stepping up to Hard with a fresh challenge.';
    } else {
      nextAlternate = !state.preferAlternateFormat;
      note = '3rd consecutive miss at Hard — switching question format to reset your thinking.';
    }

    return {
      nextState: {
        ...state,
        currentDifficulty: nextDifficulty,
        consecutiveWrong: 3,
        totalIncorrect: nextTotal,
        preferAlternateFormat: nextAlternate,
        feedbackNote: note,
      },
      shouldGenerateNewQuestion: true,
    };
  }

  // 4th+ consecutive miss: vary format and keep difficulty solvable (ease hard -> medium after 5+ misses)
  const shouldEaseFromHard = nextConsecutive >= 5 && state.currentDifficulty === 'hard';
  const adjustedDifficulty = shouldEaseFromHard ? 'medium' : state.currentDifficulty;
  const nextAlternate = !state.preferAlternateFormat;

  return {
    nextState: {
      ...state,
      currentDifficulty: adjustedDifficulty,
      consecutiveWrong: nextConsecutive,
      totalIncorrect: nextTotal,
      preferAlternateFormat: nextAlternate,
      feedbackNote: shouldEaseFromHard
        ? 'Repeated misses — shifting to a fresh Medium format so you can solve it cleanly.'
        : `Repeated misses — switching question format at ${DIFFICULTY_LABELS[adjustedDifficulty]}.`,
    },
    shouldGenerateNewQuestion: true,
  };
}

/**
 * Resets the consecutive incorrect counter when the user answers correctly.
 */
export function processCorrectAttempt(state) {
  return {
    ...state,
    consecutiveWrong: 0,
    preferAlternateFormat: false,
    feedbackNote: 'Solved! Consecutive error streak reset.',
  };
}
