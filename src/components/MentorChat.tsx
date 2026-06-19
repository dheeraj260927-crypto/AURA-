import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StudentProfile, ChatMessage } from '../types';
import { Send, Sparkles, MessageCircle, RefreshCw, User, Mic, MicOff, AlertCircle } from 'lucide-react';

interface MentorChatProps {
  profile: StudentProfile;
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  isSending: boolean;
  onClearHistory: () => void;
}

const CONVO_STARTERS = [
  "Hey Snow, how can I make my speech delivery warmer?",
  "What's a micro-routine for managing social speaking stress?",
  "Can you help me design a bulletproof morning schedule?",
  "I've got an interview coming up. What's the best way to prepare?"
];

export default function MentorChat({
  profile,
  messages,
  onSendMessage,
  isSending,
  onClearHistory
}: MentorChatProps) {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Voice record / Speech-to-text dictation state parameters
  const [isListening, setIsListening] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  // Initializing web speech API recognition hook
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setRecognitionError(null);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(prev => {
            const trimmed = prev.trim();
            return trimmed ? `${trimmed} ${transcript}` : transcript;
          });
        }
      };

      rec.onerror = (event: any) => {
        console.warn("Speech dictation error code:", event.error);
        if (event.error === 'not-allowed') {
          setRecognitionError("Microphone access blocked. Please enable browser permissions.");
        } else {
          setRecognitionError("Speech audio was not captured. Try again!");
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      setRecognitionError("Speech-to-text input is not fully supported on this web browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setRecognitionError(null);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    if (isListening) {
      recognitionRef.current?.stop();
    }
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div id="mentor-chat-viewport" className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[70vh] text-[#F3F4F6] animate-fade-in font-sans">
      
      {/* Side Profile Controls */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center space-x-3 pb-3 border-b border-white/5 font-mono">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#818CF8]/20 to-[#60A5FA]/20 text-[#818CF8] border border-[#818CF8]/30 flex items-center justify-center font-bold relative overflow-hidden">
              <span className="relative z-10 text-xs font-bold tracking-widest text-indigo-300">SN</span>
              <div className="absolute inset-0 bg-[#818CF8]/5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[#F3F4F6] flex items-center gap-1">
                Snow 
                <span className="text-[9px] px-1.5 py-0.2 bg-gradient-to-r from-amber-500/10 to-indigo-500/10 text-amber-300 rounded border border-amber-500/10">MENTOR</span>
              </h3>
              <span className="inline-flex items-center text-[10px] text-[#34D399] font-semibold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] mr-1.5 animate-pulse" />
                Active Link
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Snow's Core Advisory Focus</span>
            <div className="text-xs space-y-3">
              <p className="text-[#9CA3AF] leading-relaxed">
                <strong className="text-[#F3F4F6] font-mono block mb-0.5">Career Objective:</strong> {profile.careerGoal}
              </p>
              <p className="text-[#9CA3AF] leading-relaxed">
                <strong className="text-[#F3F4F6] font-mono block mb-0.5">Development Channels:</strong> {profile.interests.join(", ")}
              </p>
            </div>
          </div>

          <button
            id="clear-chat-history-btn"
            onClick={onClearHistory}
            className="w-full py-2.5 border border-white/10 hover:border-red-500/40 hover:text-red-400 rounded-xl text-[#9CA3AF] text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer bg-white/5"
          >
            Reset Session Logs
          </button>
        </div>

        {/* Suggestion Starters */}
        <div className="bg-[#1A1A1E] border border-white/5 rounded-3xl p-5 shadow-xl space-y-3">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#9CA3AF] block font-mono">Recommended Topics</span>
          <div className="space-y-2">
            {CONVO_STARTERS.map((starter, i) => (
              <button
                key={i}
                onClick={() => !isSending && onSendMessage(starter)}
                disabled={isSending}
                className="w-full text-left p-3 border border-white/5 hover:border-[#818CF8]/30 hover:bg-[#818CF8]/10 text-[#9CA3AF] hover:text-[#F3F4F6] text-xs rounded-xl leading-relaxed cursor-pointer transition-all duration-75 block disabled:opacity-50"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 bg-[#1A1A1E] border border-white/5 rounded-3xl shadow-xl flex flex-col justify-between overflow-hidden">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-white/5 bg-[#0F0F12]/30 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-[#818CF8]" />
            <h2 className="font-display font-bold text-sm text-[#F3F4F6]">One-On-One Coaching with Snow</h2>
          </div>
          <span className="text-xs text-[#9CA3AF] font-mono select-none">Identity Secured</span>
        </div>

        {/* Message Logs */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[480px]">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-[#9CA3AF] p-8 space-y-3 py-16">
              <div className="w-14 h-14 rounded-full bg-indigo-500/10 inline-flex items-center justify-center border border-indigo-500/10">
                <Sparkles className="w-7 h-7 text-[#818CF8] animate-pulse" />
              </div>
              <div className="space-y-1.5">
                <p className="font-semibold text-sm text-white">Start your personal development check-in</p>
                <p className="text-xs max-w-sm mx-auto leading-relaxed text-[#9CA3AF]/75">
                  Snow is loaded with holistic educational advice. Speak with Snow about public speaking, social skills, delegation frameworks, or daily routines.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'student';
              return (
                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                  <div className={`flex items-start max-w-[85%] space-x-3.5 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    {/* Unique Avatars */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                      isUser 
                        ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-md' 
                        : 'bg-gradient-to-tr from-indigo-500/15 to-purple-500/15 text-indigo-300 border border-indigo-500/20'
                    }`}>
                      {isUser ? <User className="w-4 h-4" /> : 'S'}
                    </div>

                    <div className={`p-4 rounded-3xl ${
                      isUser 
                        ? 'bg-[#818CF8] text-white rounded-tr-none text-sm shadow-md' 
                        : 'bg-[#0F0F12] text-[#F3F4F6] rounded-tl-none border border-white/5 text-sm leading-relaxed whitespace-pre-line shadow'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex justify-start">
              <div className="flex items-start space-x-3.5 max-w-[85%]">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 text-indigo-300 border border-[#818CF8]/10 flex items-center justify-center font-bold text-xs">
                  S
                </div>
                <div className="bg-[#0F0F12] text-[#9CA3AF] rounded-3xl rounded-tl-none p-4 border border-white/5 flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#818CF8] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-[#818CF8] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-[#818CF8] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Display speech recognition feedback error if any occurs */}
        <AnimatePresence>
          {recognitionError && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 py-2 border-t border-red-500/10 bg-red-500/5 text-xs text-red-400 font-medium flex items-center gap-2 select-none"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{recognitionError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action input bar */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-white/5 flex items-center space-x-2.5 bg-[#0F0F12]/20 relative">
          
          {/* Glowing pulse indicator when voice capture is activated */}
          <AnimatePresence>
            {isListening && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#818CF8]/5 pointer-events-none rounded-b-3xl border border-[#818CF8]/25 flex items-center justify-center animate-pulse"
              >
                <div className="flex items-center space-x-2 text-[11px] font-mono text-[#818CF8] tracking-widest font-bold">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 animate-ping mr-1" />
                  DICTATION CAPTURE LIVE (SPEAK NOW)
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Voice speaking button */}
          <button
            id="toggle-mic-input-btn"
            type="button"
            onClick={handleToggleListening}
            title={isListening ? "Stop voice dictation" : "Dictate your problem with Speech-to-Text"}
            className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl border transition-all cursor-pointer relative shrink-0 ${
              isListening
                ? 'bg-red-500/20 border-red-500/60 text-red-400 shadow-md shadow-red-500/10 animate-pulse'
                : 'bg-[#0F0F12] border-white/10 text-[#9CA3AF] hover:text-[#818CF8] hover:border-[#818CF8]/40'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
              </>
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <input
            id="chat-message-input"
            type="text"
            required
            disabled={isSending}
            placeholder={isListening ? "Listening... voice transcribing into text" : "Ask Snow about emotional wisdom, communication tips, study routines..."}
            className="flex-1 px-4 py-3 rounded-2xl border border-white/10 text-white placeholder-[#9CA3AF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#818CF8]/20 focus:border-[#818CF8] bg-[#0F0F12] transition-all disabled:opacity-50"
            value={input}
            onChange={e => setInput(e.target.value)}
          />

          <button
            id="send-chat-btn"
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#818CF8] hover:bg-[#818CF8]/90 disabled:opacity-40 text-white transition-all cursor-pointer shadow-lg shadow-[#818CF8]/10 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
