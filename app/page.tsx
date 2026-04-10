"use client";

import { useState, useCallback } from "react";
import { QUESTIONS, type Question } from "./questions";

type Phase = "start" | "question" | "result";

const STARS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  top: `${Math.floor((i * 97) % 100)}%`,
  left: `${Math.floor((i * 73) % 100)}%`,
  size: (i % 3) + 1,
  delay: (i % 30) / 10,
}));

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("start");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const handleStart = useCallback(() => {
    setQuestions(shuffle(QUESTIONS).slice(0, 5));
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setPhase("question");
  }, []);

  const quiz = questions[current];

  const handleSelect = (choice: string) => {
    if (selected) return;
    setSelected(choice);
    if (choice.charAt(0) === quiz.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (current + 1 >= 5) {
      setPhase("result");
    } else {
      setCurrent((c) => c + 1);
      setSelected(null);
    }
  };

  const isCorrect = selected ? selected.charAt(0) === quiz?.answer : false;

  return (
    <main className="min-h-screen bg-[#0a0a2e] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* 星背景 */}
      {STARS.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full bg-white animate-pulse"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            opacity: 0.6,
          }}
        />
      ))}

      <div className="relative z-10 w-full max-w-md">
        {/* スタート画面 */}
        {phase === "start" && (
          <div className="text-center space-y-6">
            <div className="text-8xl">🚀</div>
            <h1 className="text-3xl font-bold text-yellow-300 drop-shadow-lg">
              うちゅう<br />クイズ！
            </h1>
            <p className="text-blue-200 text-lg">
              ぜんぶで5もん<br />チャレンジしよう！
            </p>
            <button
              onClick={handleStart}
              className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-[#0a0a2e] font-bold text-xl py-4 px-10 rounded-full shadow-lg transition-all"
            >
              スタート！
            </button>
          </div>
        )}

        {/* 問題画面 */}
        {phase === "question" && quiz && (
          <div className="space-y-5">
            {/* 進捗 */}
            <div className="flex justify-between items-center text-sm text-blue-300">
              <span>{current + 1} / 5もん</span>
              <span>⭐ {score}てん</span>
            </div>
            <div className="w-full bg-blue-900/50 rounded-full h-2">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all"
                style={{ width: `${(current / 5) * 100}%` }}
              />
            </div>

            {/* 問題 */}
            <div className="bg-blue-900/60 backdrop-blur rounded-2xl p-5 border border-blue-700">
              <p className="text-lg font-bold leading-relaxed">{quiz.question}</p>
            </div>

            {/* 選択肢 */}
            <div className="space-y-3">
              {quiz.choices.map((choice) => {
                const label = choice.charAt(0);
                const isSelected = selected === choice;
                const correct = label === quiz.answer;

                let bg = "bg-blue-800/60 hover:bg-blue-700/80 border-blue-600";
                if (selected) {
                  if (correct) bg = "bg-green-600 border-green-400";
                  else if (isSelected) bg = "bg-red-600 border-red-400";
                  else bg = "bg-blue-900/40 border-blue-800 opacity-50";
                }

                return (
                  <button
                    key={choice}
                    onClick={() => handleSelect(choice)}
                    disabled={!!selected}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all active:scale-95 font-medium text-base ${bg}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            {/* 正誤フィードバック */}
            {selected && (
              <div
                className={`rounded-2xl p-4 border-2 ${
                  isCorrect
                    ? "bg-green-900/60 border-green-500"
                    : "bg-red-900/60 border-red-500"
                }`}
              >
                <p className="font-bold text-xl mb-2">
                  {isCorrect ? "🎉 せいかい！" : `😢 ざんねん… こたえは ${quiz.answer} だよ`}
                </p>
                <p className="text-sm text-blue-100 leading-relaxed">{quiz.explanation}</p>
              </div>
            )}

            {selected && (
              <button
                onClick={handleNext}
                className="w-full bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-[#0a0a2e] font-bold text-lg py-4 rounded-full shadow-lg transition-all"
              >
                {current + 1 >= 5 ? "けっかをみる！" : "つぎのもんだい →"}
              </button>
            )}
          </div>
        )}

        {/* 結果画面 */}
        {phase === "result" && (
          <div className="text-center space-y-6">
            <div className="text-7xl">
              {score === 5 ? "🏆" : score >= 3 ? "🌟" : "🚀"}
            </div>
            <h2 className="text-3xl font-bold text-yellow-300">けっか！</h2>
            <div className="bg-blue-900/60 backdrop-blur rounded-2xl p-6 border border-blue-700">
              <p className="text-5xl font-bold text-yellow-400">{score} / 5</p>
              <p className="text-blue-200 mt-2">
                {score === 5
                  ? "ぜんもんせいかい！すごい！！"
                  : score >= 3
                  ? "よくできました！"
                  : "つぎはもっとがんばろう！"}
              </p>
            </div>
            <button
              onClick={handleStart}
              className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-[#0a0a2e] font-bold text-xl py-4 px-10 rounded-full shadow-lg transition-all"
            >
              もういちどあそぶ！
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
