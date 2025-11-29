import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMode, Message, LocationData, GroundingChunk } from '../types';
import { streamGeminiResponse } from '../services/geminiService';
import { MODEL_CONFIGS } from '../constants';
import { Content, Part } from '@google/genai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Placeholder icons
const UserIcon = () => (
  <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
);

const BotIcon = () => (
  <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
);

const ThinkingIcon = () => (
  <svg className="w-4 h-4 mr-2 animate-spin text-purple-400" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
);

const SearchIcon = () => (
  <svg className="w-4 h-4 mr-1 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
);

const MapIcon = () => (
  <svg className="w-4 h-4 mr-1 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
);

interface ChatInterfaceProps {
  currentMode: ChatMode;
}

const GroundingDisplay: React.FC<{ chunks?: GroundingChunk[] }> = ({ chunks }) => {
  if (!chunks || chunks.length === 0) return null;

  return (
    <div className="mt-3 text-xs border-t border-slate-700 pt-2 text-slate-400">
      <div className="font-semibold mb-1 flex items-center">
        <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider mr-2">情報源</span>
      </div>
      <div className="grid grid-cols-1 gap-1">
        {chunks.map((chunk, idx) => {
          if (chunk.web) {
            return (
              <a key={idx} href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-indigo-400 transition-colors truncate">
                <SearchIcon />
                <span className="truncate">{chunk.web.title}</span>
              </a>
            );
          }
          if (chunk.maps) {
            return (
               <a key={idx} href={chunk.maps.uri} target="_blank" rel="noopener noreferrer" className="flex flex-col hover:text-emerald-400 transition-colors">
                <div className="flex items-center">
                  <MapIcon />
                  <span className="font-medium truncate">{chunk.maps.title}</span>
                </div>
                {/* Maps specific review snippets if available */}
                {chunk.maps.placeAnswerSources?.[0]?.reviewSnippets?.[0]?.content && (
                   <span className="ml-5 text-slate-500 italic line-clamp-2">
                     "{chunk.maps.placeAnswerSources[0].reviewSnippets[0].content}"
                   </span>
                )}
              </a>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ currentMode }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [location, setLocation] = useState<LocationData | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial greeting
  useEffect(() => {
    setMessages([
      {
        id: 'init-1',
        role: 'model',
        content: `こんにちは！OmniMind AIです。現在は**${MODEL_CONFIGS[currentMode].displayName}**モードです。どのようなお手伝いをしましょうか？`,
        timestamp: Date.now(),
        mode: currentMode
      }
    ]);
  }, [currentMode]);

  // Get location if in Maps mode
  useEffect(() => {
    if (currentMode === ChatMode.MAPS && !location) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (error) => {
            console.error("Error getting location:", error);
            // Optionally notify user
          }
        );
      }
    }
  }, [currentMode, location]);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);

    const botMsgId = (Date.now() + 1).toString();
    const initialBotMsg: Message = {
      id: botMsgId,
      role: 'model',
      content: '', // Start empty for streaming
      timestamp: Date.now(),
      isStreaming: true,
      mode: currentMode
    };

    setMessages(prev => [...prev, initialBotMsg]);

    try {
      // Prepare history for API
      const history: Content[] = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content } as Part]
      }));

      const { stream, getGroundingMetadata } = await streamGeminiResponse(history, userMsg.content, currentMode, location);

      let accumulatedText = '';

      for await (const chunk of stream) {
        accumulatedText += chunk;
        setMessages(prev => prev.map(m => 
          m.id === botMsgId ? { ...m, content: accumulatedText } : m
        ));
      }

      // After stream finishes, fetch metadata (grounding)
      const grounding = await getGroundingMetadata();

      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, isStreaming: false, groundingChunks: grounding } : m
      ));

    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, content: m.content + "\n\n[応答の生成中にエラーが発生しました]", isStreaming: false } : m
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
              {/* Avatar */}
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-indigo-900/50' : 'bg-emerald-900/50'}`}>
                {msg.role === 'user' ? <UserIcon /> : <BotIcon />}
              </div>

              {/* Bubble */}
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                 <div className={`px-5 py-3 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed overflow-hidden
                  ${msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                  }`}>
                    {msg.isStreaming && msg.content === '' ? (
                      <div className="flex items-center space-x-2 h-6">
                        {currentMode === ChatMode.THINKING ? (
                          <>
                           <ThinkingIcon />
                           <span className="text-xs text-purple-300 font-medium">深く思考中...</span>
                          </>
                        ) : (
                          <span className="animate-pulse">...</span>
                        )}
                      </div>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    )}

                    {/* Grounding Source Display */}
                    {msg.role === 'model' && msg.groundingChunks && (
                      <GroundingDisplay chunks={msg.groundingChunks} />
                    )}
                 </div>
                 {/* Metadata / Timestamp */}
                 <div className="text-[10px] text-slate-500 mt-1 px-1">
                    {msg.role === 'model' && msg.mode && (
                      <span className="mr-2 opacity-75">{MODEL_CONFIGS[msg.mode].displayName}</span>
                    )}
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`${MODEL_CONFIGS[currentMode].displayName} にメッセージを送信...`}
            className="w-full bg-slate-800 text-slate-200 placeholder-slate-500 border border-slate-700 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none h-14 max-h-32 transition-all scrollbar-hide"
            disabled={isProcessing}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors"
          >
            {isProcessing ? (
               <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            )}
          </button>
          
          <div className="absolute -top-6 left-0 text-xs text-slate-500">
            使用モデル: <span className="text-indigo-400 font-medium">{MODEL_CONFIGS[currentMode].model}</span>
          </div>
        </div>
      </div>
    </div>
  );
};