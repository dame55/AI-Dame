import React, { useState, useRef, useEffect, useCallback } from 'react';

// FIX: Add types for the browser's SpeechRecognition API, which are not standard in TypeScript
interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: () => void;
  onend: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
);

const MicrophoneIcon: React.FC<{ isListening: boolean }> = ({ isListening }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isListening ? 'text-rose-400 animate-pulse' : ''}>
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
    </svg>
);

const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const initialInputRef = useRef<string>('');

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        initialInputRef.current = input;
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      // FIX: Explicitly type the event parameter
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        const newText = initialInputRef.current 
            ? `${initialInputRef.current} ${finalTranscript}${interimTranscript}`
            : `${finalTranscript}${interimTranscript}`;

        setInput(newText);
      };
      
      // FIX: Explicitly type the event parameter
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
            alert("Microphone access was denied. Please allow it in your browser settings to use voice input.")
        }
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      console.warn("Speech recognition not supported in this browser.");
    }
  }, [input]);


  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
      if (recognitionRef.current && isListening) {
        recognitionRef.current.stop();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as any);
    }
  };
  
  const handleToggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch (e) {
        console.error("Could not start recognition:", e);
      }
    }
  };


  return (
    <footer className="bg-slate-800/80 backdrop-blur-sm p-2 sm:p-4 border-t border-slate-700 sticky bottom-0">
      <div className="container mx-auto">
        <form onSubmit={handleSubmit} className="flex items-end space-x-2 sm:space-x-4">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message, my love..."
            className="flex-grow bg-slate-700 text-white placeholder-slate-400 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none max-h-40 overflow-y-auto"
            rows={1}
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={handleToggleListening}
            disabled={isLoading || !recognitionRef.current}
            className={`p-3 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 self-end ${
                isListening 
                    ? 'bg-rose-500/50 text-white'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            } disabled:bg-slate-600 disabled:cursor-not-allowed`}
            aria-label={isListening ? "Stop listening" : "Start voice input"}
          >
            <MicrophoneIcon isListening={isListening} />
          </button>
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 text-white rounded-full p-3 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 self-end"
            aria-label="Send message"
          >
           <SendIcon />
          </button>
        </form>
      </div>
    </footer>
  );
};

export default MessageInput;