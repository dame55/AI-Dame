import React from 'react';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex justify-start mb-4">
      <div className="bg-indigo-600 text-white rounded-2xl rounded-bl-none px-5 py-3 shadow-md flex items-center space-x-1">
        <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '-0.3s' }}></span>
        <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '-0.15s' }}></span>
        <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
      </div>
    </div>
  );
};

export default TypingIndicator;
