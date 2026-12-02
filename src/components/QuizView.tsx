import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS, type QuizOption } from '../data/lessonData';
import { shuffleArray } from '../utils/shuffle';
import { speakText, stopSpeech } from '../utils/speech';

interface QuizViewProps {
  quizRunId: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenNotes: () => void;
  onCompleteQuiz: (score: number, total: number) => void;
}

const THAI_CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง'];

export default function QuizView({
  quizRunId,
  isMuted,
  onToggleMute,
  onOpenNotes,
  onCompleteQuiz,
}: QuizViewProps) {
  // Shuffle both questions AND options every time the quiz starts
  const shuffledQuiz = useMemo(() => {
    const questions = shuffleArray(QUIZ_QUESTIONS);
    return questions.map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizRunId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [score, setScore] = useState(0);

  const currentQuestion = shuffledQuiz[currentIndex];
  const isAnswered = selectedOption !== null;
  const isLastQuestion = currentIndex === shuffledQuiz.length - 1;

  const fullQuestionSpeech = useMemo(() => {
    if (!currentQuestion) return '';
    return currentQuestion.scenario
      ? `ข้อที่ ${currentIndex + 1} สถานการณ์ ${currentQuestion.scenario} คำถาม ${currentQuestion.question}`
      : `ข้อที่ ${currentIndex + 1} ${currentQuestion.question}`;
  }, [currentQuestion, currentIndex]);

  // Auto-read every question when it appears (respects mute button)
  useEffect(() => {
    speakText(fullQuestionSpeech, { muted: isMuted });
    return () => {
      stopSpeech();
    };
  }, [fullQuestionSpeech, isMuted]);

  const handleSelectOption = (option: QuizOption) => {
    if (isAnswered) return;
    setSelectedOption(option);
    if (option.isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    stopSpeech();
    if (isLastQuestion) {
      onCompleteQuiz(score, shuffledQuiz.length);
    } else {
      setSelectedOption(null);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const progressPercentage = Math.round(((currentIndex + 1) / shuffledQuiz.length) * 100);

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <header className="w-full max-w-3xl mx-auto pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm font-medium text-[#6E6E73] tabular-nums whitespace-nowrap">
            <span>แบบทดสอบท้ายบทเรียน</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>ข้อที่ {currentIndex + 1} / {shuffledQuiz.length}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNotes}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#0071E3]" />
              <span>เนื้อหา</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isMuted) stopSpeech();
                onToggleMute();
              }}
              aria-label={isMuted ? 'เปิดเสียงอ่านคำถาม' : 'เงียบเสียงอ่านคำถาม'}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#DC2626]" />
                  <span>เงียบเสียงอยู่</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#0071E3]" />
                  <span>ปิดเสียง</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full rounded-full bg-black/8 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </header>

      {/* Question Card */}
      <main className="flex-1 w-full max-w-3xl mx-auto flex flex-col justify-center py-2">
        <AnimatePresence mode="wait">
          <motion.section
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-6 sm:p-9 space-y-6"
          >
            {/* Question & Audio Replay */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-[#0071E3] tabular-nums">
                  คำถามข้อที่ {currentIndex + 1}
                </p>

                {currentQuestion.scenario && (
                  <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 text-[15px] sm:text-base text-[#424245] leading-relaxed">
                    <span className="font-semibold text-[#1D1D1F]">สถานการณ์: </span>
                    {currentQuestion.scenario}
                  </div>
                )}

                <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] leading-snug">
                  {currentQuestion.question}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => speakText(fullQuestionSpeech, { muted: false })}
                aria-label="ฟังเสียงคำถามซ้ำ"
                className="min-w-[44px] min-h-[44px] rounded-full bg-[#F5F5F7] hover:bg-black/8 text-[#0071E3] inline-flex items-center justify-center shrink-0 transition-colors"
                title="ฟังเสียงคำถามซ้ำ"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Shuffled Choices */}
            <div className="space-y-3" role="radiogroup" aria-label="ตัวเลือกคำตอบ">
              {currentQuestion.shuffledOptions.map((option, idx) => {
                const label = THAI_CHOICE_LABELS[idx] ?? `${idx + 1}`;
                const isSelected = selectedOption?.id === option.id;
                const showCorrect = isAnswered && option.isCorrect;
                const showWrong = isAnswered && isSelected && !option.isCorrect;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(option)}
                    className={`w-full min-h-[56px] p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 ${
                      showCorrect
                        ? 'bg-[#16A34A]/8 border-[#16A34A] text-[#15803D]'
                        : showWrong
                          ? 'bg-[#FF3B30]/8 border-[#FF3B30] text-[#C81E1E]'
                          : isAnswered
                            ? 'bg-[#F5F5F7]/60 border-black/6 text-[#86868B] cursor-default'
                            : 'bg-[#F5F5F7] border-transparent hover:bg-[#EFEFF4] hover:border-black/15 text-[#1D1D1F] cursor-pointer active:scale-[0.995]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-sm font-semibold inline-flex items-center justify-center shrink-0 mt-0.5 ${
                        showCorrect
                          ? 'bg-[#16A34A] text-white'
                          : showWrong
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-white text-[#1D1D1F] border border-black/10'
                      }`}
                    >
                      {label}
                    </span>

                    <span className="flex-1 text-[15px] sm:text-base leading-relaxed font-medium">
                      {option.text}
                    </span>

                    {showCorrect && <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />}
                    {showWrong && <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback + Explanation */}
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl p-4 sm:p-5 border space-y-2 ${
                  selectedOption.isCorrect
                    ? 'bg-[#16A34A]/8 border-[#16A34A]/25'
                    : 'bg-[#FF3B30]/8 border-[#FF3B30]/25'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-base">
                  {selectedOption.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                      <span className="text-[#15803D]">คำตอบถูกต้อง!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#DC2626]" />
                      <span className="text-[#C81E1E]">ยังไม่ถูกต้อง</span>
                    </>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] text-[#1D1D1F] leading-relaxed">
                  <span className="font-semibold">เฉลยและเหตุผล: </span>
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}

            {/* Next Button */}
            {isAnswered && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full sm:w-auto min-w-[170px] min-h-[48px] px-8 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
                >
                  <span>{isLastQuestion ? 'ดูผลคะแนน' : 'ถัดไป'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  );
}
