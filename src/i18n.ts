export interface Strings {
  welcome: string;
  placeholder: string;
  send: string;
  listening: string;
  micUnsupported: string;
  permissionDenied: string;
  networkError: string;
  thinking: string;
}

const strings: Record<string, Strings> = {
  hi: {
    welcome: "नमस्ते! मैं Monastery360 सहायक हूँ।",
    placeholder: 'मठों के बारे में पूछें...',
    send: 'भेजें',
    listening: 'सुन रहे हैं...',
    micUnsupported: 'आवाज सुविधा समर्थित नहीं है',
    permissionDenied: 'माइक्रोफोन अनुमति आवश्यक है',
    networkError: 'नेटवर्क त्रुटि, कृपया पुनः प्रयास करें',
    thinking: 'सोच रहे हैं...'
  },
  en: {
    welcome: "Hello! I'm the Monastery360 assistant.",
    placeholder: 'Ask about monasteries...',
    send: 'Send',
    listening: 'Listening...',
    micUnsupported: 'Voice input not supported',
    permissionDenied: 'Microphone permission required',
    networkError: 'Network error, please retry',
    thinking: 'Thinking...'
  }
};

export function getStrings(locale: string): Strings {
  return strings[locale] || strings.en;
}

export function detectLanguage(): 'hi' | 'en' {
  const nav = navigator.language.toLowerCase();
  if (nav.startsWith('hi')) return 'hi';
  return 'en';
}

export function getVoiceLanguage(locale: string): string {
  const langMap = { hi: 'hi-IN', en: 'en-IN' };
  return langMap[locale as keyof typeof langMap] || 'en-US';
}

