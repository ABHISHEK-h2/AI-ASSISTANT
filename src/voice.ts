import { getVoiceLanguage } from './i18n.ts';

declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

export class VoiceManager {
  private recognition: any | null = null;
  private synthesis: SpeechSynthesis;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.loadVoices();
    if ('onvoiceschanged' in this.synthesis) {
      this.synthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  private loadVoices(): void {
    this.voices = this.synthesis.getVoices();
  }

  isRecognitionSupported(): boolean {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  isSynthesisSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  async requestMicPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch {
      return false;
    }
  }

  startRecognition(
    locale: string,
    onResult: (text: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd: () => void
  ): void {
    if (!this.isRecognitionSupported()) {
      onError('Recognition not supported');
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new Recognition();

    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = getVoiceLanguage(locale);

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      onResult(finalTranscript || interimTranscript, !!finalTranscript);
    };

    this.recognition.onerror = (event: any) => {
      onError(event.error);
    };
    this.recognition.onend = onEnd;

    this.recognition.start();
  }

  stopRecognition(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
  }

  speak(text: string, locale: string): void {
    if (!this.isSynthesisSupported() || !text) return;

    this.stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = getVoiceLanguage(locale);
    utterance.lang = targetLang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    let selectedVoice = this.voices.find(v => v.lang === targetLang);
    if (!selectedVoice) {
      selectedVoice = this.voices.find(v => v.lang.startsWith(targetLang.split('-')[0]));
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    } else {
      console.warn(`No specific voice found for locale: ${locale}. Using browser default.`);
    }

    this.synthesis.speak(utterance);
  }

  stopSpeaking(): void {
    if (this.synthesis.speaking) {
      this.synthesis.cancel();
    }
  }
}



