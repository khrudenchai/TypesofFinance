import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Layers, AlertCircle } from 'lucide-react';
import { COURSE_INFO, type StudentProfile } from '../data/lessonData';
import { unlockSpeechAudio } from '../utils/speech';

interface RegistrationViewProps {
  initialProfile: StudentProfile;
  onStartLesson: (profile: StudentProfile) => void;
  onOpenFlashCards: () => void;
}

export default function RegistrationView({
  initialProfile,
  onStartLesson,
  onOpenFlashCards,
}: RegistrationViewProps) {
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [className, setClassName] = useState(initialProfile.className);
  const [studentNumber, setStudentNumber] = useState(initialProfile.studentNumber);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedClass = className.trim();
    const trimmedNum = studentNumber.trim();

    if (!trimmedName || !trimmedClass || !trimmedNum) {
      setErrorMsg('กรุณากรอก ชื่อ - นามสกุล ชั้น และเลขที่ให้ครบถ้วนก่อนเริ่มเรียน');
      return;
    }

    setErrorMsg('');
    // Unlock Web Speech Audio synchronously inside the user click gesture
    unlockSpeechAudio();
    onStartLesson({
      fullName: trimmedName,
      className: trimmedClass,
      studentNumber: trimmedNum,
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] flex flex-col justify-between safe-top-pad safe-bottom-pad px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl mx-auto my-auto py-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
        >
          {/* Left Editorial Course Header */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#6E6E73] tracking-normal">
              <span>{COURSE_INFO.subjectName}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>รหัส {COURSE_INFO.subjectCode}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{COURSE_INFO.gradeLevel}</span>
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight text-[#1D1D1F] leading-[1.28]">
              {COURSE_INFO.fullTitle}
            </h1>

            <p className="text-base text-[#424245] leading-relaxed max-w-xl">
              บทเรียนแบบมีส่วนร่วม (Inline Checkpoint) พร้อมกิจกรรมฝึกคิดวิเคราะห์และแบบทดสอบท้ายบทเรียน เพื่อทำความเข้าใจประเภทและบทบาทของสถาบันการเงินในชีวิตประจำวัน
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  unlockSpeechAudio();
                  onOpenFlashCards();
                }}
                className="min-h-[46px] px-5 py-2.5 rounded-full bg-white border border-black/12 text-[#1D1D1F] text-[15px] font-medium inline-flex items-center gap-2.5 hover:bg-[#FAFAFA] hover:border-black/20 active:scale-[0.99] transition-all shadow-xs focus-visible:outline-2 focus-visible:outline-[#0071E3] whitespace-nowrap"
              >
                <Layers className="w-4 h-4 text-[#0071E3]" />
                <span>FlashCard - ทบทวนเนื้อหา</span>
              </button>
            </div>
          </div>

          {/* Right Registration Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-black/8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-[#1D1D1F]">ลงทะเบียนเข้าเรียน</h2>
                <p className="text-sm text-[#6E6E73] mt-1">
                  ข้อมูลของนักเรียนจะแสดงบนการ์ดสรุปคะแนนท้ายบทเรียน
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="student-fullname"
                    className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                  >
                    ชื่อ - นามสกุล
                  </label>
                  <input
                    id="student-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="เช่น เด็กชายใจดี รักเรียน"
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:border-[#0071E3] focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="student-class"
                      className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                    >
                      ชั้น
                    </label>
                    <input
                      id="student-class"
                      type="text"
                      value={className}
                      onChange={(e) => {
                        setClassName(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="เช่น ม.1/1"
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:border-[#0071E3] focus:outline-none transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="student-number"
                      className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                    >
                      เลขที่
                    </label>
                    <input
                      id="student-number"
                      type="text"
                      inputMode="numeric"
                      value={studentNumber}
                      onChange={(e) => {
                        setStudentNumber(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="เช่น 12"
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:border-[#0071E3] focus:outline-none transition-colors tabular-nums"
                      required
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-[#FF3B30]/8 border border-[#FF3B30]/20 px-4 py-3 text-sm text-[#C81E1E]"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white text-base font-medium inline-flex items-center justify-center gap-2 transition-all shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071E3] whitespace-nowrap"
                  >
                    <span>เริ่มเรียน</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
