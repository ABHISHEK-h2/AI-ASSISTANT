export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AssistantConfig {
  target: string;
  locale: 'hi' | 'en' | 'ne';
  voice: 'auto' | string;
  apiEndpoint: string;
}
