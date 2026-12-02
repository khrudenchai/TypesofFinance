import { motion } from 'motion/react';
import { Award, Camera, Layers, RotateCcw } from 'lucide-react';
import { COURSE_INFO, type StudentProfile } from '../data/lessonData';

interface ScoreCardViewProps {
  student: StudentProfile;
  score: number;
  total: number;
  onRetakeQuiz: () => void;
  onOpenFlashCards: () => void;
  onRestartAll: () => void;
}

export default function ScoreCardView({
  student,
  score,
  total,
  onRetakeQuiz,
  onOpenFlashCards,
  onRestartAll,
}: ScoreCardViewProps) {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col justify-center safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        {/* Screenshot-ready Score Summary Card */}
        <motion.article
          initial={{ opacity: 0, scale: 0.98, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          aria-label="การ์ดสรุปคะแนน"
          className="bg-white rounded-3xl border border-black/10 shadow-[0_12px_40px_rgba(0,0,0,0.06)] overflow-hidden"
        >
          {/* Top Accent Header */}
          <div className="bg-[#1D1D1F] text-white px-6 sm:px-8 py-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs sm:text-sm text-white/70">
                  <span>{COURSE_INFO.subjectName}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>รหัส {COURSE_INFO.subjectCode}</span>
                </p>
                <h1 className="text-xl sm:text-2xl font-semibold mt-1">
                  การ์ดสรุปคะแนนผลการเรียนรู้
                </h1>
              </div>

              <div className="w-11 h-11 rounded-2xl bg-white/10 inline-flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-[#FFCC00]" />
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Score Display */}
            <div className="rounded-2xl bg-[#F5F5F7] p-6 text-center">
              <p className="text-sm font-medium text-[#6E6E73]">คะแนนที่ได้</p>
              <div className="mt-2 flex items-baseline justify-center gap-2 tabular-nums">
                <span className="text-5xl sm:text-6xl font-bold tracking-tight text-[#0071E3]">
                  {score}
                </span>
                <span className="text-2xl font-medium text-[#6E6E73]">/ {total}</span>
              </div>
              <p className="text-sm font-medium text-[#1D1D1F] mt-2 tabular-nums">
                คิดเป็นร้อยละ {percentage}%
              </p>
            </div>

            {/* Student & Lesson Metadata */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/8">
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#6E6E73]">ชื่อ - นามสกุล</dt>
                <dd className="text-lg font-semibold text-[#1D1D1F] mt-0.5">
                  {student.fullName}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[#6E6E73]">ชั้น / เลขที่</dt>
                <dd className="text-base font-medium text-[#1D1D1F] mt-0.5 tabular-nums">
                  {student.className} · เลขที่ {student.studentNumber}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-[#6E6E73]">เรื่องที่เรียน</dt>
                <dd className="text-base font-medium text-[#1D1D1F] mt-0.5">
                  {COURSE_INFO.unitName} · {COURSE_INFO.topicName}
                </dd>
              </div>
            </dl>

            {/* D-Classroom Screenshot Instruction */}
            <div className="rounded-2xl bg-[#0071E3]/8 border border-[#0071E3]/20 p-4 flex items-start gap-3">
              <Camera className="w-5 h-5 text-[#0071E3] mt-0.5 shrink-0" />
              <p className="text-sm sm:text-[15px] font-medium text-[#1D1D1F] leading-relaxed">
                คำแนะนำ: ให้นักเรียนถ่ายภาพหน้าจอ “การ์ดสรุปคะแนน” นี้ เพื่อส่งครูในระบบ D-Classroom
              </p>
            </div>
          </div>
        </motion.article>

        {/* Secondary Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenFlashCards}
            className="min-h-[46px] px-5 py-2.5 rounded-full bg-white border border-black/10 text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Layers className="w-4 h-4 text-[#0071E3]" />
            <span>ทบทวนด้วย FlashCard</span>
          </button>

          <button
            type="button"
            onClick={onRetakeQuiz}
            className="min-h-[46px] px-5 py-2.5 rounded-full bg-white border border-black/10 text-sm font-medium text-[#1D1D1F] hover:bg-[#FAFAFA] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#0071E3]" />
            <span>ทำแบบทดสอบอีกครั้ง</span>
          </button>

          <button
            type="button"
            onClick={onRestartAll}
            className="min-h-[46px] px-5 py-2.5 rounded-full text-sm font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors whitespace-nowrap"
          >
            กลับหน้าแรก
          </button>
        </div>
      </div>
    </div>
  );
}
