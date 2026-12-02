import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { type BlankOption, type CheckpointSituation } from '../data/lessonData';
import { shuffleArray } from '../utils/shuffle';
import { speakText, stopSpeech } from '../utils/speech';

interface FillBlankBottomSheetProps {
  open: boolean;
  situation: CheckpointSituation;
  isMuted: boolean;
  onClose: () => void;
  onCompleteNext: () => void;
}

export default function FillBlankBottomSheet({
  open,
  situation,
  isMuted,
  onClose,
  onCompleteNext,
}: FillBlankBottomSheetProps) {
  const blanks = situation.fillBlanks ?? [];
  const segments = situation.fillSegments ?? [];
  const speechSteps = situation.progressiveSpeechSteps ?? [];

  // Re-shuffle dropdown options every time the sheet opens for a situation
  const shuffledOptionsPerBlank = useMemo<BlankOption[][]>(() => {
    if (!open) return blanks.map((b) => shuffleArray(b.options));
    return blanks.map((b) => shuffleArray(b.options));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, situation.id]);

  const [selectedValues, setSelectedValues] = useState<Record<number, string>>({});
  const [statusPerBlank, setStatusPerBlank] = useState<Record<number, 'idle' | 'correct' | 'wrong'>>({});
  const [activeIndex, setActiveIndex] = useState(0);

  const allCompleted = blanks.length > 0 && activeIndex >= blanks.length;

  const handleSelectOption = (blankIndex: number, optionId: string) => {
    if (blankIndex !== activeIndex || !optionId) return;

    const blank = blanks[blankIndex];
    const chosenOption = blank.options.find((o) => o.id === optionId);
    if (!chosenOption) return;

    setSelectedValues((prev) => ({ ...prev, [blankIndex]: optionId }));

    if (chosenOption.isCorrect) {
      setStatusPerBlank((prev) => ({ ...prev, [blankIndex]: 'correct' }));
      const nextIdx = blankIndex + 1;
      setActiveIndex(nextIdx);

      const textToRead = speechSteps[blankIndex];
      if (textToRead) {
        speakText(textToRead, { muted: isMuted });
      }
    } else {
      setStatusPerBlank((prev) => ({ ...prev, [blankIndex]: 'wrong' }));
    }
  };

  const handleReplayCurrentProgress = () => {
    if (activeIndex > 0) {
      const textToRead = speechSteps[activeIndex - 1];
      if (textToRead) speakText(textToRead, { muted: isMuted });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Bottom Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="fill-sheet-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-3xl bg-white rounded-t-3xl shadow-2xl border-t border-black/10 max-h-[86dvh] flex flex-col safe-sheet-bottom"
          >
            {/* Drag handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-black/15" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="px-6 py-3 border-b border-black/8 flex items-start justify-between gap-4 shrink-0">
              <div>
                <h2 id="fill-sheet-title" className="text-lg sm:text-xl font-semibold text-[#1D1D1F]">
                  {situation.sheetTitle}
                </h2>
                <p className="text-sm text-[#6E6E73] mt-0.5">{situation.sheetSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                }}
                className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-full text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
                aria-label="ปิดหน้าต่างกิจกรรม"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Sentence with inline dropdowns */}
              <div className="rounded-2xl bg-[#F5F5F7] p-5 sm:p-6 text-[16px] sm:text-[17px] leading-[2.15] text-[#1D1D1F]">
                {segments.map((seg, idx) => {
                  if (seg.type === 'text') {
                    return <span key={idx}>{seg.text}</span>;
                  }

                  const bIdx = seg.blankIndex ?? 0;
                  const status = statusPerBlank[bIdx] ?? 'idle';
                  const isCurrent = bIdx === activeIndex;
                  const isLockedFuture = bIdx > activeIndex;
                  const isSolved = status === 'correct';
                  const options = shuffledOptionsPerBlank[bIdx] ?? [];

                  return (
                    <span key={idx} className="inline-flex flex-wrap items-center gap-1.5 mx-1 align-middle">
                      <select
                        aria-label={`เลือกคำตอบจุดที่ ${bIdx + 1}`}
                        disabled={isLockedFuture || isSolved}
                        value={selectedValues[bIdx] ?? ''}
                        onChange={(e) => handleSelectOption(bIdx, e.target.value)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[15px] font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                          isSolved
                            ? 'bg-[#16A34A]/10 border-[#16A34A] text-[#15803D] cursor-default'
                            : status === 'wrong'
                              ? 'bg-[#FF3B30]/8 border-[#FF3B30] text-[#C81E1E]'
                              : isCurrent
                                ? 'bg-white border-[#0071E3] text-[#1D1D1F] shadow-xs cursor-pointer'
                                : 'bg-black/5 border-black/10 text-[#86868B] cursor-not-allowed'
                        }`}
                      >
                        <option value="">
                          {isLockedFuture ? `จุดที่ ${bIdx + 1} (รอลำดับก่อนหน้า)` : `-- เลือกจุดที่ ${bIdx + 1} --`}
                        </option>
                        {options.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.text}
                          </option>
                        ))}
                      </select>

                      {isSolved && (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]"
                          aria-label="ถูกต้อง"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>ถูกต้อง</span>
                        </span>
                      )}

                      {status === 'wrong' && (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626]"
                          aria-label="ไม่ถูกต้อง"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>ไม่ถูกต้อง</span>
                        </span>
                      )}

                      {isLockedFuture && (
                        <span className="inline-flex items-center text-[#86868B]" aria-hidden="true">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>

              {/* Status Feedback & Step Progress */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="text-[#6E6E73] tabular-nums">
                  ความคืบหน้า: ตอบถูกแล้ว {Math.min(activeIndex, blanks.length)} จาก {blanks.length} ช่อง
                </div>

                {activeIndex > 0 && (
                  <button
                    type="button"
                    onClick={handleReplayCurrentProgress}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-black/8 text-[#1D1D1F] text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4 text-[#0071E3]" />
                    <span>ฟังเสียงอ่านล่าสุด</span>
                  </button>
                )}
              </div>

              {statusPerBlank[activeIndex] === 'wrong' && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-2xl bg-[#FF3B30]/8 border border-[#FF3B30]/25 px-4 py-3 text-sm font-medium text-[#C81E1E]"
                >
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>คำตอบในจุดที่ {activeIndex + 1} ยังไม่ถูกต้อง กรุณาเลือกใหม่อีกครั้ง</span>
                </div>
              )}

              {allCompleted && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 px-4 py-3.5 text-sm font-medium text-[#15803D]"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>เติมข้อความสมบูรณ์ครบถ้วนแล้ว สามารถกดปุ่ม “ถัดไป” ได้เลย</span>
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="px-6 pt-3 pb-2 border-t border-black/8 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                disabled={!allCompleted}
                onClick={() => {
                  stopSpeech();
                  onCompleteNext();
                }}
                className={`min-w-[150px] min-h-[48px] px-7 py-3 rounded-full text-base font-medium inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                  allCompleted
                    ? 'bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-sm cursor-pointer'
                    : 'bg-black/10 text-[#86868B] cursor-not-allowed'
                }`}
              >
                <span>ถัดไป</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
