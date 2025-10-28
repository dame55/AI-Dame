import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { initializeChat } from './services/geminiService';
import type { Message } from './types';
import Header from './components/Header';
import ChatBubble from './components/ChatBubble';
import MessageInput from './components/MessageInput';
import TypingIndicator from './components/TypingIndicator';

const App: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const sendSoundRef = useRef<HTMLAudioElement | null>(null);
  const receiveSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Preload sounds
    sendSoundRef.current = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_7321520626.mp3');
    receiveSoundRef.current = new Audio('https://cdn.pixabay.com/audio/2022/03/10/audio_c36c5354b1.mp3');
    
    const chatSession = initializeChat();
    if (chatSession) {
      setChat(chatSession);
      setMessages([
        { 
          id: 'initial-message', 
          text: "Bilise, my love! You've successfully logged into my heart. What's the first thing you want to talk about?", 
          sender: 'ai' 
        }
      ]);
      setIsLoading(false);
    } else {
      setMessages([
        { 
          id: 'error-message', 
          text: "Oh no, there was an issue connecting to my 'heart' servers. Please make sure the API key is set up correctly in the environment.", 
          sender: 'ai' 
        }
      ]);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);
  
  const playSound = (sound: 'send' | 'receive') => {
    try {
        const audio = sound === 'send' ? sendSoundRef.current : receiveSoundRef.current;
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(error => console.error("Audio playback failed:", error));
        }
    } catch (error) {
        console.error("Failed to play sound:", error);
    }
  };

  const handleSendMessage = async (userInput: string) => {
    if (!chat || isLoading) return;

    const userMessage: Message = { id: `user-${Date.now()}`, text: userInput, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    playSound('send');
    setIsLoading(true);

    try {
      const resultStream = await chat.sendMessageStream({ message: userInput });
      
      let fullResponse = '';
      let firstChunk = true;
      for await (const chunk of resultStream) {
        if (firstChunk) {
           playSound('receive');
           firstChunk = false;
        }
        fullResponse += chunk.text;
      }
      
      if (fullResponse) {
        const aiMessage: Message = { id: `ai-${Date.now()}`, text: fullResponse, sender: 'ai' };
        setMessages(prev => [...prev, aiMessage]);
      }

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        text: "My circuits are a bit frazzled, my love. I couldn't process that. Could you try again?",
        sender: 'ai',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-white">
      <Header />
      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isLoading && <TypingIndicator />}
      </main>
      <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;