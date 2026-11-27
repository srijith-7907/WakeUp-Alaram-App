import React, { useEffect, useRef, useState } from 'react';
import { Delete, Keyboard, Send } from 'lucide-react';
import { DIFFICULTY_LABELS } from '../logic/adaptiveDifficulty';

const CATEGORY_BADGE = {
  math: { label: 'Mathematics', classes: 'bg-blue-500/15 text-blue-300 ring-blue-500/30' },
  english: { label: 'English', classes: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30' },
  logic: { label: 'Logical Reasoning', classes: 'bg-violet-500/15 text-violet-300 ring-violet-500/30' },
};

const DIFFICULTY_BADGE = {
  easy: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  medium: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  hard: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
};

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0'];

export default function QuestionDisplay({
  question,
  answerInput,
  onChangeAnswer,
  onSubmitAnswer,
  adaptiveState,
  errorMessage,
}) {
  const inputRef = useRef(null);
  const [showKeypad, setShowKeypad] = useState(
    question?.category === 'math' && question?.format === 'text'
  );

  // Focus text input whenever a new text question appears
  useEffect(() => {
    if (question?.format === 'text' && inputRef.current) {
      inputRef.current.focus();
    }
    if (question?.category === 'math' && question?.format === 'text') {
      setShowKeypad(true);
    } else {
      setShowKeypad(false);
    }
  }, [question?.id, question?.format, question?.category]);

  if (!question) {
    return null;
  }

  const catInfo = CATEGORY_BADGE[question.category] || CATEGORY_BADGE.math;

  const handleInputKeyDown = (e) => {
    // Enter submits ONLY when the answer input itself is focused
    if (e.key === 'Enter' && document.activeElement === inputRef.current) {
      e.preventDefault();
      onSubmitAnswer();
    }
  };

  const handleKeypadPress = (key) => {
    onChangeAnswer(`${answerInput}${key}`);
    inputRef.current?.focus();
  };

  const handleKeypadBackspace = () => {
    onChangeAnswer(answerInput.slice(0, -1));
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-700/80 bg-[#0d1322] p-5 sm:p-7">
      {/* Category & Difficulty Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${catInfo.classes}`}
          >
            {catInfo.label} • {question.subType}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
              DIFFICULTY_BADGE[adaptiveState.currentDifficulty] || DIFFICULTY_BADGE.easy
            }`}
          >
            Difficulty: {DIFFICULTY_LABELS[adaptiveState.currentDifficulty]}
          </span>
        </div>

        {question.format === 'text' && (
          <button
            type="button"
            onClick={() => setShowKeypad((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white"
          >
            <Keyboard className="h-3.5 w-3.5" />
            {showKeypad ? 'Hide Keypad' : 'Numeric Keypad'}
          </button>
        )}
      </div>

      {/* Adaptive Difficulty Status Note */}
      {adaptiveState.feedbackNote && (
        <p className="text-xs text-slate-400">{adaptiveState.feedbackNote}</p>
      )}

      {/* Question Prompt */}
      <div className="rounded-xl border border-slate-800 bg-[#090d16] p-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Solve to Dismiss Alarm
        </p>
        <h2 className="mt-2 text-xl font-bold leading-snug text-white sm:text-2xl">
          {question.prompt}
        </h2>
      </div>

      {/* Answer Area */}
      {question.format === 'mcq' && Array.isArray(question.options) ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {question.options.map((opt) => {
            const isSelected = answerInput === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChangeAnswer(opt)}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-violet-500 bg-violet-600/25 text-white ring-2 ring-violet-500/40'
                    : 'border-slate-700 bg-[#111827] text-slate-200 hover:border-slate-500 hover:bg-slate-800/80'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={answerInput}
            onChange={(e) => onChangeAnswer(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Enter your answer here..."
            aria-label="Challenge answer"
            className="w-full rounded-xl border border-slate-600 bg-[#111827] px-4 py-3.5 text-center font-mono text-lg font-semibold text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
          />

          {/* Optional On-Screen Numeric Keypad */}
          {showKeypad && (
            <div className="mx-auto grid max-w-xs grid-cols-3 gap-2 pt-1">
              {KEYPAD_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKeypadPress(key)}
                  className="rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 font-mono text-base font-bold text-white transition-colors hover:bg-slate-700 active:scale-95"
                >
                  {key}
                </button>
              ))}
              <button
                type="button"
                onClick={handleKeypadBackspace}
                aria-label="Backspace"
                className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-slate-200 transition-colors hover:bg-slate-700 active:scale-95"
              >
                <Delete className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-center text-sm font-medium text-rose-200"
        >
          {errorMessage}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="button"
        onClick={onSubmitAnswer}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-base font-bold tracking-wide text-white shadow-lg shadow-violet-950/50 transition-all hover:bg-violet-500 active:scale-[0.99]"
      >
        <Send className="h-4 w-4" />
        SUBMIT ANSWER
      </button>
    </div>
  );
}
