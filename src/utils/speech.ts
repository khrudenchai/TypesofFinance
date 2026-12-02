let isUnlocked = false;
let cachedVoices: SpeechSynthesisVoice[] = [];

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  cachedVoices = window.speechSynthesis.getVoices();
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
  }
}

function getPreferredThaiVoice(): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'th-th') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('th')) ||
    null
  );
}

/**
 * Must be called synchronously inside a user interaction handler (e.g. "เริ่มเรียน")
 * so mobile Safari / Android Chrome / Desktop browsers allow subsequent auto-read calls.
 */
export function unlockSpeechAudio(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    refreshVoices();
    window.speechSynthesis.cancel();
    const silentUtterance = new SpeechSynthesisUtterance(' ');
    silentUtterance.lang = 'th-TH';
    silentUtterance.volume = 0;
    silentUtterance.rate = 1.2;
    const voice = getPreferredThaiVoice();
    if (voice) {
      silentUtterance.voice = voice;
    }
    window.speechSynthesis.speak(silentUtterance);
    isUnlocked = true;
  } catch {
    // Ignore errors in restricted sandboxes
  }
}

export function isSpeechUnlocked(): boolean {
  return isUnlocked;
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

export interface SpeakOptions {
  muted?: boolean;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakText(text: string, options: SpeakOptions = {}): void {
  const { muted = false, rate = 0.96, onStart, onEnd } = options;

  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    stopSpeech();
    onEnd?.();
    return;
  }

  const trimmed = text.trim();
  if (!trimmed) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'th-TH';
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voice = getPreferredThaiVoice();
    if (voice) {
      utterance.voice = voice;
    }

    let finished = false;
    const handleDone = () => {
      if (!finished) {
        finished = true;
        onEnd?.();
      }
    };

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = handleDone;
    utterance.onerror = handleDone;

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
