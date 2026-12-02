import { useMemo, useState, type DragEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { type CheckpointSituation, type MatchingPair } from '../data/lessonData';
import { shuffleArray } from '../utils/shuffle';
import RibbonConfetti from './RibbonConfetti';

interface MatchingBottomSheetProps {
  open: boolean;
  situation: CheckpointSituation;
  onClose: () => void;
  onCompleteNext: () => void;
}

export default function MatchingBottomSheet({
  open,
  situation,
  onClose,
  onCompleteNext,
}: MatchingBottomSheetProps) {
  const pairs = situation.matchingPairs ?? [];

  // Always shuffle cards anew when opening
  const shuffledDescriptions = useMemo<MatchingPair[]>(() => {
    if (!open) return shuffleArray(pairs);
    return shuffleArray(pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, situation.id]);

  // categoryId -> assigned card pairId
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [wrongCategoryIds, setWrongCategoryIds] = useState<string[]>([]);

  const assignedCardIds = Object.values(assignments);
  const unassignedCards = shuffledDescriptions.filter(
    (card) => !assignedCardIds.includes(card.id)
  );
  const allSlotsFilled = pairs.length > 0 && pairs.every((p) => Boolean(assignments[p.id]));

  const assignCardToCategory = (cardId: string, categoryId: string) => {
    if (checkedState === 'correct') return;

    setAssignments((prev) => {
      const next = { ...prev };
      // Remove card from any previous category
      for (const key of Object.keys(next)) {
        if (next[key] === cardId) {
          delete next[key];
        }
      }
      next[categoryId] = cardId;
      return next;
    });
    setSelectedCardId(null);
    setDraggedCardId(null);
    setCheckedState('idle');
    setWrongCategoryIds([]);
  };

  const removeCardFromCategory = (categoryId: string) => {
    if (checkedState === 'correct') return;
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[categoryId];
      return next;
    });
    setCheckedState('idle');
    setWrongCategoryIds([]);
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, cardId: string) => {
    e.dataTransfer.setData('text/plain', cardId);
    setDraggedCardId(cardId);
    setSelectedCardId(cardId);
  };

  const handleDropOnCategory = (e: DragEvent<HTMLDivElement>, categoryId: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
    if (cardId) {
      assignCardToCategory(cardId, categoryId);
    }
  };

  const handleCheckAnswers = () => {
    const wrongIds = pairs
      .filter((pair) => assignments[pair.id] !== pair.id)
      .map((pair) => pair.id);

    if (wrongIds.length === 0) {
      setWrongCategoryIds([]);
      setCheckedState('correct');
    } else {
      setWrongCategoryIds(wrongIds);
      setCheckedState('wrong');
    }
  };

  const handleReset = () => {
    setAssignments({});
    setSelectedCardId(null);
    setDraggedCardId(null);
    setCheckedState('idle');
    setWrongCategoryIds([]);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center">
          <RibbonConfetti active={checkedState === 'correct'} />

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Bottom Sheet */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="matching-sheet-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-4xl bg-white rounded-t-3xl shadow-2xl border-t border-black/10 max-h-[88dvh] flex flex-col safe-sheet-bottom"
          >
            {/* Drag handle */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-black/15" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="px-6 py-3 border-b border-black/8 flex items-start justify-between gap-4 shrink-0">
              <div>
                <h2 id="matching-sheet-title" className="text-lg sm:text-xl font-semibold text-[#1D1D1F]">
                  {situation.sheetTitle}
                </h2>
                <p className="text-sm text-[#6E6E73] mt-0.5">{situation.sheetSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center rounded-full text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
                aria-label="ปิดหน้าต่างกิจกรรม"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Workspace */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Available Cards Pool */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-semibold text-[#1D1D1F]">
                    การ์ดคำอธิบาย ({unassignedCards.length} ใบที่ยังไม่จับคู่)
                  </h3>
                  {assignedCardIds.length > 0 && checkedState !== 'correct' && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs font-medium text-[#0071E3] hover:underline inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>ล้างการจับคู่</span>
                    </button>
                  )}
                </div>

                {unassignedCards.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {unassignedCards.map((card) => {
                      const isSelected = selectedCardId === card.id;
                      return (
                        <div
                          key={card.id}
                          draggable={checkedState !== 'correct'}
                          onDragStart={(e) => handleDragStart(e, card.id)}
                          onClick={() =>
                            setSelectedCardId((prev) => (prev === card.id ? null : card.id))
                          }
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCardId((prev) => (prev === card.id ? null : card.id));
                            }
                          }}
                          className={`rounded-2xl p-4 border text-left transition-all cursor-grab active:cursor-grabbing select-none ${
                            isSelected
                              ? 'bg-[#0071E3]/8 border-[#0071E3] ring-2 ring-[#0071E3]/25'
                              : 'bg-[#F5F5F7] border-black/8 hover:border-black/20 hover:bg-[#EFEFF4]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <GripVertical className="w-4 h-4 text-[#86868B] mt-1 shrink-0" />
                            <p className="text-sm sm:text-[15px] text-[#1D1D1F] leading-relaxed">
                              {card.description}
                            </p>
                          </div>
                          {isSelected && (
                            <p className="mt-2 text-xs font-medium text-[#0071E3]">
                              เลือกการ์ดนี้แล้ว — แตะที่กล่องประเภทด้านล่างเพื่อวาง
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#6E6E73] py-2">
                    วางการ์ดข้อความครบทุกช่องแล้ว กดปุ่ม “ตรวจคำตอบ” ด้านล่าง
                  </p>
                )}
              </div>

              {/* Target Category Drop Zones */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#1D1D1F]">
                  ประเภทของสถาบันการเงิน (วางการ์ดให้ตรงคู่)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {pairs.map((pair) => {
                    const assignedCardId = assignments[pair.id];
                    const assignedCard = pairs.find((p) => p.id === assignedCardId);
                    const isWrong = wrongCategoryIds.includes(pair.id);
                    const isCorrect = checkedState === 'correct';

                    return (
                      <div
                        key={pair.id}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropOnCategory(e, pair.id)}
                        onClick={() => {
                          if (selectedCardId) {
                            assignCardToCategory(selectedCardId, pair.id);
                          } else if (assignedCard && checkedState !== 'correct') {
                            removeCardFromCategory(pair.id);
                          }
                        }}
                        className={`rounded-2xl p-4 border-2 transition-all min-h-[140px] flex flex-col justify-between ${
                          isCorrect
                            ? 'bg-[#16A34A]/6 border-[#16A34A]'
                            : isWrong
                              ? 'bg-[#FF3B30]/6 border-[#FF3B30]'
                              : selectedCardId
                                ? 'bg-[#0071E3]/4 border-dashed border-[#0071E3] cursor-pointer'
                                : 'bg-white border-dashed border-black/15'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <h4 className="text-base font-semibold text-[#1D1D1F]">
                            {pair.categoryTitle}
                          </h4>
                          {isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                          )}
                          {isWrong && <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />}
                        </div>

                        {assignedCard ? (
                          <div
                            draggable={checkedState !== 'correct'}
                            onDragStart={(e) => handleDragStart(e, assignedCard.id)}
                            className="rounded-xl bg-[#F5F5F7] border border-black/8 p-3 text-sm text-[#1D1D1F] leading-relaxed"
                          >
                            <p>{assignedCard.description}</p>
                            {checkedState !== 'correct' && (
                              <span className="inline-block mt-1.5 text-xs font-medium text-[#0071E3]">
                                แตะเพื่อนำการ์ดออก
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex-1 flex items-center justify-center rounded-xl bg-[#F5F5F7]/60 px-3 py-4 text-center text-xs sm:text-sm text-[#86868B]">
                            {selectedCardId
                              ? 'แตะที่นี่เพื่อวางการ์ดที่เลือก'
                              : 'ลากการ์ดข้อความมาวางที่นี่'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Validation Feedback */}
              {checkedState === 'wrong' && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 rounded-2xl bg-[#FF3B30]/8 border border-[#FF3B30]/25 px-4 py-3.5 text-sm font-medium text-[#C81E1E]"
                >
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>ครั้งหน้าค่อยมาลองใหม่นะ (ลองสลับการ์ดในช่องที่มีกรอบสีแดงแล้วตรวจอีกครั้ง)</span>
                </div>
              )}

              {checkedState === 'correct' && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 px-4 py-3.5 text-sm sm:text-base font-medium text-[#15803D]"
                >
                  <Sparkles className="w-5 h-5 shrink-0" />
                  <span>ยินดีด้วย คุณจับคู่ได้ถูกต้อง</span>
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="px-6 pt-3 pb-2 border-t border-black/8 flex items-center justify-end gap-3 shrink-0">
              {checkedState !== 'correct' ? (
                <button
                  type="button"
                  disabled={!allSlotsFilled}
                  onClick={handleCheckAnswers}
                  className={`min-w-[160px] min-h-[48px] px-7 py-3 rounded-full text-base font-medium inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                    allSlotsFilled
                      ? 'bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-sm cursor-pointer'
                      : 'bg-black/10 text-[#86868B] cursor-not-allowed'
                  }`}
                >
                  <span>ตรวจคำตอบ</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onCompleteNext}
                  className="min-w-[160px] min-h-[48px] px-7 py-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <span>ถัดไป</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
