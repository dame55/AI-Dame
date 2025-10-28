import React from 'react';
import type { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isAI = message.sender === 'ai';

  return (
    <div className={`flex items-end gap-2 ${isAI ? 'justify-start' : 'justify-end'} animate-fade-in`}>
      <div
        className={`max-w-md lg:max-w-2xl px-5 py-3 rounded-2xl shadow-md ${
          isAI
            ? 'bg-indigo-600 text-white rounded-bl-none'
            : 'bg-rose-500 text-white rounded-br-none'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  );
};

// Simple fade-in animation for new bubbles
const tailwindConfig = {
  theme: {
    extend: {
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out forwards',
      },
    },
  },
};
// This is a placeholder for tailwind.config.js - the animation is used via className.

export default ChatBubble;
