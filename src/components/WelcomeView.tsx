import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, UserCheck } from 'lucide-react';
import { COURSE_INFO, WELCOME_SPEECH_TEXT, type StudentProfile } from '../data/lessonData';
import { speakText, stopSpeech } from '../utils/speech';

interface WelcomeViewProps {
  student: StudentProfile;
  isMuted: boolean;
  onNext: () => void;
}

export default function WelcomeView({ student, isMuted, onNext }: WelcomeViewProps) {
  useEffect(() => {
    // Auto-read hidden welcome message immediately upon entering the welcome page
    speakText(WELCOME_SPEECH_TEXT, { muted: isMuted });
    return () => {
      stopSpeech();
    };
  }, [isMuted]);

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col justify-center safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl mx-auto bg-white rounded-3xl border border-black/8 shadow-[0_10px_36px_rgba(0,0,0,0.05)] p-7 sm:p-10 text-center"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] inline-flex items-center justify-center mx-auto mb-5">
          <UserCheck className="w-6 h-6" />
        </div>

        <p className="text-sm font-medium text-[#6E6E73]">
          <span>{COURSE_INFO.subjectName}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>รหัส {COURSE_INFO.subjectCode}</span>
        </p>

        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F] mt-2 leading-snug">
          ข้อมูลผู้เรียนพร้อมเข้าสู่บทเรียน
        </h1>

        {/* Student Details */}
        <div className="mt-7 rounded-2xl bg-[#F5F5F7] p-5 sm:p-6 text-left grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-3 pb-3 border-b border-black/8">
            <span className="block text-xs text-[#6E6E73]">ชื่อ - นามสกุล</span>
            <span className="block text-lg font-semibold text-[#1D1D1F] mt-0.5">
              {student.fullName}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#6E6E73]">ชั้น</span>
            <span className="block text-base font-medium text-[#1D1D1F] mt-0.5">
              {student.className}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#6E6E73]">เลขที่</span>
            <span className="block text-base font-medium text-[#1D1D1F] mt-0.5 tabular-nums">
              {student.studentNumber}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#6E6E73]">เรื่องที่เรียน</span>
            <span className="block text-base font-medium text-[#1D1D1F] mt-0.5">
              {COURSE_INFO.topicName}
            </span>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onNext();
            }}
            className="min-w-[180px] min-h-[48px] px-8 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] whitespace-nowrap"
          >
            <span>ถัดไป</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
