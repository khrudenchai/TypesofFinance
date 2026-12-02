import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { FLASHCARDS } from '../data/lessonData';
import { speakText, stopSpeech } from '../utils/speech';

interface FlashCardViewProps {
  onBack: () => void;
}

export default function FlashCardView({ onBack }: FlashCardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [understoodIds, setUnderstoodIds] = useState<string[]>([]);

  const currentCard = FLASHCARDS[currentIndex];
  const isUnderstood = understoodIds.includes(currentCard.id);

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handlePrev = () => {
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : FLASHCARDS.length - 1));
  };

  const handleNext = () => {
    stopSpeech();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev < FLASHCARDS.length - 1 ? prev + 1 : 0));
  };

  const handleToggleUnderstood = () => {
    setUnderstoodIds((prev) =>
      prev.includes(currentCard.id)
        ? prev.filter((id) => id !== currentCard.id)
        : [...prev, currentCard.id]
    );
  };

  const handleListenCard = () => {
    const textToSpeak = isFlipped
      ? `${currentCard.back} ตัวอย่างเช่น ${currentCard.example}`
      : currentCard.front;
    speakText(textToSpeak);
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <header className="w-full max-w-3xl mx-auto flex items-center justify-between gap-4 pb-6">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onBack();
          }}
          className="min-h-[44px] px-3 py-2 -ml-3 rounded-full text-[15px] font-medium text-[#0071E3] hover:bg-black/5 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าหลัก</span>
        </button>

        <div className="text-sm text-[#6E6E73] tabular-nums whitespace-nowrap">
          <span>การ์ดที่ {currentIndex + 1} / {FLASHCARDS.length}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>เข้าใจแล้ว {understoodIds.length} ใบ</span>
        </div>
      </header>

      {/* Main Flashcard Stage */}
      <main className="flex-1 w-full max-w-3xl mx-auto flex flex-col justify-center py-2">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6E6E73]">FlashCard - ทบทวนเนื้อหา</p>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] mt-0.5">
              {currentCard.category}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleListenCard}
            className="min-h-[44px] px-4 py-2 rounded-full bg-white border border-black/10 text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-2 transition-colors shrink-0 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-[#0071E3]" />
            <span>ฟังเสียง</span>
          </button>
        </div>

        {/* Interactive 3D Card */}
        <div className="perspective-1200 w-full">
          <button
            type="button"
            onClick={handleToggleFlip}
            aria-label={isFlipped ? 'พลิกกลับด้านหน้าการ์ด' : 'พลิกดูคำอธิบายด้านหลังการ์ด'}
            className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071E3] rounded-3xl"
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full min-h-[300px] sm:min-h-[340px] preserve-3d cursor-pointer"
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-6 sm:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#6E6E73]">
                  <span>ด้านหน้า · คำสำคัญ</span>
                  {isUnderstood && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#16A34A]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>จำได้แล้ว</span>
                    </span>
                  )}
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F] leading-snug">
                    {currentCard.front}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-[#0071E3] font-medium">
                  <RotateCw className="w-4 h-4" />
                  <span>แตะการ์ดเพื่อพลิกดูคำอธิบาย</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#1D1D1F] text-white rounded-3xl border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 sm:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span>ด้านหลัง · ความหมายและตัวอย่าง</span>
                  {isUnderstood && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#34C759]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>เข้าใจแล้ว</span>
                    </span>
                  )}
                </div>

                <div className="my-auto py-4 space-y-4">
                  <p className="text-lg sm:text-xl font-medium text-white leading-relaxed">
                    {currentCard.back}
                  </p>
                  <div className="pt-3 border-t border-white/15">
                    <p className="text-sm text-white/75 leading-relaxed">
                      <span className="font-semibold text-white">ตัวอย่าง: </span>
                      {currentCard.example}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm text-white/70">
                  <RotateCw className="w-4 h-4" />
                  <span>แตะอีกครั้งเพื่อพลิกกลับด้านหน้า</span>
                </div>
              </div>
            </motion.div>
          </button>
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              className="flex-1 sm:flex-initial min-h-[46px] px-4 py-2.5 rounded-full bg-white border border-black/10 text-[15px] font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>ก่อนหน้า</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-initial min-h-[46px] px-4 py-2.5 rounded-full bg-white border border-black/10 text-[15px] font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>ถัดไป</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleUnderstood}
            className={`min-h-[46px] px-5 py-2.5 rounded-full text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              isUnderstood
                ? 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                : 'bg-[#0071E3] text-white hover:bg-[#0077ED]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isUnderstood ? 'จำได้แล้ว / เข้าใจแล้ว' : 'ทำเครื่องหมายว่าเข้าใจแล้ว'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
