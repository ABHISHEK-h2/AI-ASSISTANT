// import { VoiceManager } from "./voice";
// import { getStrings, detectLanguage } from "./i18n";
// import type { Message, AssistantConfig } from "./types";

// function sanitizeHTML(str: string): string {
//   const div = document.createElement('div');
//   div.textContent = str;
//   return div.innerHTML.replace(/\n/g, '<br>');
// }

// export function mountAssistant(config: AssistantConfig): void {
//   const target = document.querySelector(config.target);
//   if (!target) {
//     console.error(`Target element '${config.target}' not found`);
//     return;
//   }

//   const locale = config.locale || detectLanguage();
//   const strings = getStrings(locale);
//   const voiceManager = new VoiceManager();
  
//   let messages: Message[] = [];
//   let isWaitingForResponse = false;
//   let isRecording = false;

//   target.innerHTML = `
//     <div class="assistant-widget">
//       <div class="assistant-header">
//         <h3>Monastery360 Assistant</h3>
//         <button id="mic-btn" class="mic-button" title="${strings.micUnsupported}">🎤</button>
//       </div>
//       <div class="messages-container">
//         <ul class="messages-list" id="messages"></ul>
//       </div>
//       <form class="input-form" id="chat-form">
//         <div class="input-group">
//           <textarea id="message-input" placeholder="${strings.placeholder}" rows="1"></textarea>
//           <button type="submit" id="send-btn" class="send-button" disabled>📤</button>
//         </div>
//       </form>
//     </div>
//   `;

//   const messagesEl = target.querySelector('.messages-list') as HTMLUListElement;
//   const inputEl = target.querySelector('#message-input') as HTMLTextAreaElement;
//   const sendBtn = target.querySelector('#send-btn') as HTMLButtonElement;
//   const micBtn = target.querySelector('#mic-btn') as HTMLButtonElement;

//   if (!voiceManager.isRecognitionSupported()) {
//     micBtn.disabled = true;
//   }

//   const addMessage = (role: 'user' | 'assistant', content: string) => {
//     const message: Message = {
//       id: `${role}-${Date.now()}`,
//       role,
//       content,
//       timestamp: new Date()
//     };
//     messages.push(message);

//     const li = document.createElement('li');
//     li.className = `message message--${role}`;
//     li.innerHTML = `<div class="message-bubble">${sanitizeHTML(content)}</div>`;
//     messagesEl.appendChild(li);
//     messagesEl.scrollTop = messagesEl.scrollHeight;
//     return li;
//   };

//   const sendMessage = async () => {
//     const content = inputEl.value.trim();
//     if (!content || isWaitingForResponse) return;

//     isWaitingForResponse = true;
//     sendBtn.disabled = true;
//     micBtn.disabled = true;

//     addMessage('user', content);
//     inputEl.value = '';
//     inputEl.style.height = 'auto';

//     const thinkingMessage = addMessage('assistant', strings.thinking);
    
//     try {
//       const response = await fetch(config.apiEndpoint, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ messages: messages.slice(-10) }) // Send last 10 messages for context
//       });

//       thinkingMessage.remove(); // Remove thinking message

//       if (!response.ok) {
//         throw new Error(strings.networkError);
//       }

//       const data = await response.json();
//       const assistantResponse = data.content || "Sorry, I couldn't get a response.";
//       addMessage('assistant', assistantResponse);
//       voiceManager.speak(assistantResponse, locale);

//     } catch (error) {
//       console.error('API Error:', error);
//       if(thinkingMessage) thinkingMessage.remove();
//       addMessage('assistant', strings.networkError);
//     } finally {
//       isWaitingForResponse = false;
//       sendBtn.disabled = !inputEl.value.trim();
//       micBtn.disabled = !voiceManager.isRecognitionSupported();
//     }
//   };

//   sendBtn.addEventListener('click', sendMessage);
//   inputEl.addEventListener('keydown', (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   });
  
//   inputEl.addEventListener('input', () => {
//     inputEl.style.height = 'auto';
//     inputEl.style.height = `${inputEl.scrollHeight}px`;
//     sendBtn.disabled = !inputEl.value.trim() || isWaitingForResponse;
//   });

//   micBtn.addEventListener('click', async () => {
//     if (isRecording) {
//       voiceManager.stopRecognition();
//       return;
//     }
    
//     // YAHAN BADLAV KIYA GAYA HAI: User ke bolna shuru karte hi, bot bolna band kar dega
//     voiceManager.stopSpeaking();

//     const hasPermission = await voiceManager.requestMicPermission();
//     if (!hasPermission) {
//       addMessage('assistant', strings.permissionDenied);
//       micBtn.disabled = true;
//       return;
//     }

//     isRecording = true;
//     micBtn.classList.add('recording');
//     inputEl.placeholder = strings.listening;

//     voiceManager.startRecognition(
//       locale,
//       (text, isFinal) => {
//         inputEl.value = text;
//         // YAHAN BADLAV KIYA GAYA HAI: Sirf final result par hi message bheja jaayega
//         if (isFinal && text.trim()) {
//           sendMessage();
//         }
//       },
//       (error) => {
//         console.error('Recognition Error:', error);
//         addMessage('assistant', strings.networkError);
//         isRecording = false;
//         micBtn.classList.remove('recording');
//         inputEl.placeholder = strings.placeholder;
//       },
//       () => {
//         isRecording = false;
//         micBtn.classList.remove('recording');
//         inputEl.placeholder = strings.placeholder;
//       }
//     );
//   });

//   // Initial welcome message
//   setTimeout(() => {
//     addMessage('assistant', strings.welcome);
//     // Hum user ke pehle click ka intezaar karenge
//     const playWelcomeMessage = () => {
//         voiceManager.speak(strings.welcome, locale);
//         window.removeEventListener('click', playWelcomeMessage);
//     };
//     window.addEventListener('click', playWelcomeMessage, { once: true });
//   }, 500);
// }

// // Mount the assistant
// mountAssistant({
//     target: '#assistant-root',
//     locale: 'en', // Default language is English
//     voice: 'auto',
//     apiEndpoint: '/api/claude'
// });

import { VoiceManager } from "./voice";
import { getStrings, detectLanguage } from "./i18n";
import type { Message, AssistantConfig } from "./types";

function sanitizeHTML(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML.replace(/\n/g, '<br>');
}

export function mountAssistant(config: AssistantConfig): void {
  const target = document.querySelector(config.target);
  if (!target) {
    console.error(`Target element '${config.target}' not found`);
    return;
  }

  const locale = config.locale || detectLanguage();
  const strings = getStrings(locale);
  const voiceManager = new VoiceManager();
  
  let messages: Message[] = [];
  let isWaitingForResponse = false;
  let isRecording = false;

  target.innerHTML = `
    <div class="assistant-widget">
      <div class="assistant-header">
        <h3>Monastery360 Assistant</h3>
        <button id="mic-btn" class="mic-button" title="Start Voice Conversation">
          <!-- New Microphone SVG Icon -->
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>
        </button>
      </div>
      <div class="messages-container">
        <ul class="messages-list" id="messages"></ul>
      </div>
      <form class="input-form" id="chat-form">
        <div class="input-group">
          <textarea id="message-input" placeholder="${strings.placeholder}" rows="1"></textarea>
          <button type="submit" id="send-btn" class="send-button" disabled>
            <!-- New Paper Plane SVG Icon -->
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.4-8.4c.8-.4.8-1.6 0-2L3.4 1.6c-.6-.3-1.4.1-1.4.8l.1 6.2c0 .5.4 1 .9 1h6.5c.4 0 .6.5.3.8l-1.6 1.3c-.2.2-.2.6 0 .8l1.6 1.3c.3.3.1.8-.3.8H3c-.5 0-.9.4-.9 1l-.1 6.2c0 .7.8 1.1 1.4.8z"/></svg>
          </button>
        </div>
      </form>
    </div>
  `;

  const messagesEl = target.querySelector('.messages-list') as HTMLUListElement;
  const form = target.querySelector('#chat-form') as HTMLFormElement;
  const inputEl = target.querySelector('#message-input') as HTMLTextAreaElement;
  const sendBtn = target.querySelector('#send-btn') as HTMLButtonElement;
  const micBtn = target.querySelector('#mic-btn') as HTMLButtonElement;

  if (!voiceManager.isRecognitionSupported()) {
    micBtn.disabled = true;
  }

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    const message: Message = {
      id: `${role}-${Date.now()}`,
      role,
      content,
      timestamp: new Date()
    };
    messages.push(message);

    const li = document.createElement('li');
    li.className = `message message--${role}`;
    li.innerHTML = `<div class="message-bubble">${sanitizeHTML(content)}</div>`;
    messagesEl.appendChild(li);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return li;
  };

  const sendMessage = async () => {
    const content = inputEl.value.trim();
    if (!content || isWaitingForResponse) return;

    isWaitingForResponse = true;
    sendBtn.disabled = true;
    micBtn.disabled = true;

    addMessage('user', content);
    inputEl.value = '';
    inputEl.style.height = 'auto';

    const thinkingMessage = addMessage('assistant', strings.thinking);
    
    try {
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.slice(-10) })
      });

      thinkingMessage.remove();

      if (!response.ok) {
        throw new Error(strings.networkError);
      }

      const data = await response.json();
      const assistantResponse = data.content || "Sorry, I couldn't get a response.";
      addMessage('assistant', assistantResponse);
      voiceManager.speak(assistantResponse, locale);

    } catch (error) {
      console.error('API Error:', error);
      if(thinkingMessage) thinkingMessage.remove();
      addMessage('assistant', strings.networkError);
    } finally {
      isWaitingForResponse = false;
      sendBtn.disabled = !inputEl.value.trim();
      micBtn.disabled = !voiceManager.isRecognitionSupported();
    }
  };

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
  
  inputEl.addEventListener('input', () => {
    inputEl.style.height = 'auto';
    inputEl.style.height = `${inputEl.scrollHeight}px`;
    sendBtn.disabled = !inputEl.value.trim() || isWaitingForResponse;
  });

  micBtn.addEventListener('click', async () => {
    if (isRecording) {
      voiceManager.stopRecognition();
      return;
    }
    
    voiceManager.stopSpeaking();

    const hasPermission = await voiceManager.requestMicPermission();
    if (!hasPermission) {
      addMessage('assistant', strings.permissionDenied);
      micBtn.disabled = true;
      return;
    }

    isRecording = true;
    micBtn.classList.add('recording');
    inputEl.placeholder = strings.listening;

    voiceManager.startRecognition(
      locale,
      (text, isFinal) => {
        inputEl.value = text;
        if (isFinal && text.trim()) {
          sendMessage();
        }
      },
      (error) => {
        console.error('Recognition Error:', error);
        addMessage('assistant', strings.networkError);
        isRecording = false;
        micBtn.classList.remove('recording');
        inputEl.placeholder = strings.placeholder;
      },
      () => {
        isRecording = false;
        micBtn.classList.remove('recording');
        inputEl.placeholder = strings.placeholder;
      }
    );
  });

  setTimeout(() => {
    addMessage('assistant', strings.welcome);
    const playWelcomeMessage = () => {
        voiceManager.speak(strings.welcome, locale);
        window.removeEventListener('click', playWelcomeMessage);
    };
    window.addEventListener('click', playWelcomeMessage, { once: true });
  }, 500);
}

mountAssistant({
    target: '#assistant-root',
    locale: 'en',
    voice: 'auto',
    apiEndpoint: '/api/claude'
});

