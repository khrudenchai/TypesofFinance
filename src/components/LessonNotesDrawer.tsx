import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, X } from 'lucide-react';
import { LESSON_SUMMARY_NOTES } from '../data/lessonData';

interface LessonNotesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function LessonNotesDrawer({ open, onClose }: LessonNotesDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[80] bg-black/25 backdrop-blur-xs"
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="บานพับเนื้อหาบทเรียน"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-[90] w-full max-w-md bg-white shadow-2xl border-l border-black/10 flex flex-col safe-top-pad safe-bottom-pad"
          >
            <div className="flex items-center justify-between px-6 pb-4 border-b border-black/8">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#0071E3]" />
                <h2 className="text-lg font-semibold text-[#1D1D1F]">เนื้อหาสรุปบทเรียน</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors focus-visible:outline-2 focus-visible:outline-[#0071E3]"
                aria-label="ปิดบานพับเนื้อหา"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {LESSON_SUMMARY_NOTES.map((section) => (
                <section key={section.title} className="pb-5 border-b border-black/6 last:border-b-0">
                  <h3 className="text-base font-semibold text-[#1D1D1F] mb-2.5">
                    {section.title}
                  </h3>
                  <ul className="space-y-2 text-[15px] leading-relaxed text-[#424245]">
                    {section.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0071E3] shrink-0" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
