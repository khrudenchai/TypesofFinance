import { useState } from 'react';
import { type StudentProfile } from './data/lessonData';
import { stopSpeech } from './utils/speech';
import RegistrationView from './components/RegistrationView';
import FlashCardView from './components/FlashCardView';
import WelcomeView from './components/WelcomeView';
import CheckpointLessonView from './components/CheckpointLessonView';
import QuizView from './components/QuizView';
import ScoreCardView from './components/ScoreCardView';
import LessonNotesDrawer from './components/LessonNotesDrawer';

type AppScreen = 'register' | 'flashcards' | 'welcome' | 'lesson' | 'quiz' | 'score';

const EMPTY_PROFILE: StudentProfile = {
  fullName: '',
  className: '',
  studentNumber: '',
};

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('register');
  const [flashCardReturnScreen, setFlashCardReturnScreen] = useState<AppScreen>('register');
  const [student, setStudent] = useState<StudentProfile>(EMPTY_PROFILE);
  const [isMuted, setIsMuted] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [quizRunId, setQuizRunId] = useState(1);
  const [quizScore, setQuizScore] = useState({ score: 0, total: 5 });

  const handleStartLesson = (profile: StudentProfile) => {
    setStudent(profile);
    setScreen('welcome');
  };

  const handleOpenFlashCards = (returnTo: AppScreen) => {
    stopSpeech();
    setFlashCardReturnScreen(returnTo);
    setScreen('flashcards');
  };

  const handleCompleteQuiz = (score: number, total: number) => {
    stopSpeech();
    setQuizScore({ score, total });
    setScreen('score');
  };

  const handleRetakeQuiz = () => {
    stopSpeech();
    setQuizRunId((prev) => prev + 1);
    setScreen('quiz');
  };

  const handleRestartAll = () => {
    stopSpeech();
    setScreen('register');
  };

  return (
    <>
      {screen === 'register' && (
        <RegistrationView
          initialProfile={student}
          onStartLesson={handleStartLesson}
          onOpenFlashCards={() => handleOpenFlashCards('register')}
        />
      )}

      {screen === 'flashcards' && (
        <FlashCardView onBack={() => setScreen(flashCardReturnScreen)} />
      )}

      {screen === 'welcome' && (
        <WelcomeView
          student={student}
          isMuted={isMuted}
          onNext={() => setScreen('lesson')}
        />
      )}

      {screen === 'lesson' && (
        <CheckpointLessonView
          isMuted={isMuted}
          onToggleMute={() => setIsMuted((prev) => !prev)}
          onOpenNotes={() => setNotesOpen(true)}
          onFinishCheckpoints={() => {
            setQuizRunId((prev) => prev + 1);
            setScreen('quiz');
          }}
        />
      )}

      {screen === 'quiz' && (
        <QuizView
          quizRunId={quizRunId}
          isMuted={isMuted}
          onToggleMute={() => setIsMuted((prev) => !prev)}
          onOpenNotes={() => setNotesOpen(true)}
          onCompleteQuiz={handleCompleteQuiz}
        />
      )}

      {screen === 'score' && (
        <ScoreCardView
          student={student}
          score={quizScore.score}
          total={quizScore.total}
          onRetakeQuiz={handleRetakeQuiz}
          onOpenFlashCards={() => handleOpenFlashCards('score')}
          onRestartAll={handleRestartAll}
        />
      )}

      <LessonNotesDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
    </>
  );
}
