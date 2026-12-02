import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Headphones,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHECKPOINT_SITUATIONS,
  COURSE_INFO,
  LEARNING_OBJECTIVES,
} from '../data/lessonData';
import { speakText, stopSpeech } from '../utils/speech';
import FillBlankBottomSheet from './FillBlankBottomSheet';
import MatchingBottomSheet from './MatchingBottomSheet';

interface CheckpointLessonViewProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenNotes: () => void;
  onFinishCheckpoints: () => void;
}

export default function CheckpointLessonView({
  isMuted,
  onToggleMute,
  onOpenNotes,
  onFinishCheckpoints,
}: CheckpointLessonViewProps) {
  // stage: 'objectives' (Checkpoint 1) or 'situation' (Checkpoint 2: index 0..5)
  const [stage, setStage] = useState<'objectives' | 'situation'>('objectives');
  const [situationIndex, setSituationIndex] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mediaUnlocked, setMediaUnlocked] = useState(false);

  const currentSituation = CHECKPOINT_SITUATIONS[situationIndex];

  // Auto-read for Checkpoint 1 (Objectives) and Checkpoint 2 Situations 1..5 (not Situation 6)
  useEffect(() => {
    if (stage === 'objectives') {
      const text = `จุดประสงค์การเรียนรู้ เรื่อง ประเภทของสถาบันการเงิน ${LEARNING_OBJECTIVES.map(
        (obj, idx) => `ข้อที่ ${idx + 1} ${obj}`
      ).join(' ')}`;
      speakText(text, { muted: isMuted });
    } else if (currentSituation) {
      if (currentSituation.autoReadInstruction) {
        speakText(currentSituation.instruction, { muted: isMuted });
      } else {
        stopSpeech();
      }
    }

    return () => {
      stopSpeech();
    };
  }, [stage, situationIndex, currentSituation, isMuted]);

  const handleNextFromObjectives = () => {
    stopSpeech();
    setMediaUnlocked(true);
    setStage('situation');
    setSituationIndex(0);
    setSheetOpen(false);
  };

  const handleAdvanceSituation = () => {
    stopSpeech();
    setSheetOpen(false);
    setMediaUnlocked(true);

    if (situationIndex < CHECKPOINT_SITUATIONS.length - 1) {
      setSituationIndex((prev) => prev + 1);
    } else {
      onFinishCheckpoints();
    }
  };

  const handleReplayAudio = () => {
    if (stage === 'objectives') {
      const text = `จุดประสงค์การเรียนรู้ เรื่อง ประเภทของสถาบันการเงิน ${LEARNING_OBJECTIVES.map(
        (obj, idx) => `ข้อที่ ${idx + 1} ${obj}`
      ).join(' ')}`;
      speakText(text, { muted: false });
    } else if (currentSituation?.autoReadInstruction) {
      speakText(currentSituation.instruction, { muted: false });
    }
  };

  const progressPercentage =
    stage === 'objectives'
      ? 12
      : Math.round(((situationIndex + 1) / CHECKPOINT_SITUATIONS.length) * 85) + 12;

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <header className="w-full max-w-4xl mx-auto pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-[#6E6E73] truncate">
              <span>{COURSE_INFO.subjectCode}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>
                {stage === 'objectives'
                  ? 'Checkpoint 1: จุดประสงค์การเรียนรู้'
                  : `Checkpoint 2: สถานการณ์ที่ ${currentSituation.stepNumber} / ${CHECKPOINT_SITUATIONS.length}`}
              </span>
            </p>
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
              aria-label={isMuted ? 'เปิดเสียงอ่านอัตโนมัติ' : 'ปิดเสียงอ่านอัตโนมัติ'}
              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#DC2626]" />
                  <span>ปิดเสียง</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#0071E3]" />
                  <span>เสียงเปิด</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Hairline Progress Bar */}
        <div className="mt-3 h-1.5 w-full rounded-full bg-black/8 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0071E3] transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-4xl mx-auto flex flex-col justify-center py-2">
        <AnimatePresence mode="wait">
          {stage === 'objectives' ? (
            <motion.section
              key="objectives"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-6 sm:p-10 space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#0071E3]">Checkpoint 1</p>
                  <h1 className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F] mt-1">
                    จุดประสงค์การเรียนรู้ เรื่อง ประเภทของสถาบันการเงิน
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={handleReplayAudio}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-[#F5F5F7] hover:bg-black/8 text-sm font-medium text-[#1D1D1F] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4 text-[#0071E3]" />
                  <span>ฟังอีกครั้ง</span>
                </button>
              </div>

              <ol className="space-y-4">
                {LEARNING_OBJECTIVES.map((obj, index) => (
                  <li
                    key={index}
                    className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 flex items-start gap-3.5"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#0071E3] text-white text-sm font-semibold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {index + 1}
                    </span>
                    <p className="text-[15px] sm:text-base text-[#1D1D1F] leading-relaxed">
                      {obj}
                    </p>
                  </li>
                ))}
              </ol>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextFromObjectives}
                  className="w-full sm:w-auto min-w-[180px] min-h-[48px] px-8 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
                >
                  <span>ถัดไป</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key={currentSituation.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 sm:p-8 space-y-5"
            >
              {/* Title & Instruction */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-xs sm:text-sm font-medium text-[#0071E3]">
                    สถานการณ์ที่ {currentSituation.stepNumber} จาก {CHECKPOINT_SITUATIONS.length}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F]">
                    {currentSituation.activityTitle}
                  </h1>
                  <p className="text-[15px] sm:text-base text-[#424245] leading-relaxed">
                    {currentSituation.instruction}
                  </p>
                </div>

                {currentSituation.autoReadInstruction && (
                  <button
                    type="button"
                    onClick={handleReplayAudio}
                    className="self-start min-h-[42px] px-4 py-2 rounded-full bg-[#F5F5F7] hover:bg-black/8 text-sm font-medium text-[#1D1D1F] inline-flex items-center gap-2 transition-colors shrink-0 whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4 text-[#0071E3]" />
                    <span>ฟังคำสั่ง</span>
                  </button>
                )}
              </div>

              {/* Media Embed Frame (Canva or YouTube Shorts) */}
              {currentSituation.mediaType === 'canva' ? (
                <div className="rounded-2xl overflow-hidden bg-[#F5F5F7] border border-black/8">
                  <div className="relative w-full aspect-video">
                    <iframe
                      key={`${currentSituation.id}-${mediaUnlocked ? 'unlocked' : 'locked'}`}
                      src={currentSituation.embedUrl}
                      title={`${currentSituation.activityTitle} สถานการณ์ที่ ${currentSituation.stepNumber}`}
                      className="absolute inset-0 w-full h-full border-0"
                      allow="autoplay; fullscreen; encrypted-media"
                      allowFullScreen
                      loading="eager"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F5F5F7] border border-black/8 p-4 flex justify-center">
                  <div className="relative w-full max-w-[300px] aspect-[9/16] max-h-[58dvh] rounded-2xl overflow-hidden bg-black shadow-md">
                    <iframe
                      key={`${currentSituation.id}-${mediaUnlocked ? 'unlocked' : 'locked'}`}
                      src={currentSituation.embedUrl}
                      title={currentSituation.activityTitle}
                      className="absolute inset-0 w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Bottom Action Bar */}
              <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <a
                  href={currentSituation.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3 py-2 text-sm font-medium text-[#6E6E73] hover:text-[#1D1D1F] inline-flex items-center justify-center sm:justify-start gap-1.5 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>เปิดสื่อในหน้าต่างแยก (กรณีแสดงผลไม่เต็ม)</span>
                </a>

                {currentSituation.type === 'summary-video' ? (
                  <button
                    type="button"
                    onClick={handleAdvanceSituation}
                    className="min-w-[180px] min-h-[48px] px-8 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
                  >
                    <span>{currentSituation.actionButtonLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setSheetOpen(true);
                    }}
                    className="min-w-[240px] min-h-[48px] px-7 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap"
                  >
                    <Headphones className="w-4 h-4" />
                    <span>{currentSituation.actionButtonLabel}</span>
                    <CheckCircle2 className="w-4 h-4 opacity-80" />
                  </button>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Sheet Activities */}
      {stage === 'situation' && currentSituation.type === 'fill-blank' && (
        <FillBlankBottomSheet
          key={currentSituation.id}
          open={sheetOpen}
          situation={currentSituation}
          isMuted={isMuted}
          onClose={() => setSheetOpen(false)}
          onCompleteNext={handleAdvanceSituation}
        />
      )}

      {stage === 'situation' && currentSituation.type === 'matching' && (
        <MatchingBottomSheet
          key={currentSituation.id}
          open={sheetOpen}
          situation={currentSituation}
          onClose={() => setSheetOpen(false)}
          onCompleteNext={handleAdvanceSituation}
        />
      )}
    </div>
  );
}
