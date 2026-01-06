
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Scenario, ChatMessage, UITranslations, SupportedLanguage, ChatTurnAnalysis, InputTip } from '../types';
import { geminiService } from '../geminiService';

interface ChatInterfaceProps {
  scenario: Scenario;
  t: UITranslations;
  uiLang: SupportedLanguage;
  onBack: () => void;
}

const BottomSheet: React.FC<{ 
  isOpen: boolean, 
  onClose: () => void, 
  analysis: ChatTurnAnalysis | null,
  t: UITranslations
}> = ({ isOpen, onClose, analysis, t }) => {
  if (!analysis) return null;

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div 
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] shadow-2xl z-50 p-8 transition-transform duration-300 ease-out transform ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-8" />
        
        <div className="space-y-6">
          <section>
            <h3 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">1️⃣ More natural Swedish</h3>
            <p className="text-xl font-bold text-slate-800 leading-tight">
              {analysis.naturalVersion}
            </p>
          </section>

          <section>
            <h3 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">2️⃣ Why this sounds more natural</h3>
            <p className="text-sm font-medium text-slate-500 leading-relaxed">
              {analysis.whyNatural}
            </p>
          </section>

          <section className="bg-[#FFFBF7] p-4 rounded-2xl border border-orange-50">
            <h3 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-3">3️⃣ Word or phrase focus</h3>
            <div className="space-y-2">
              <div className="flex gap-2 text-xs">
                <span className="text-slate-400 font-bold w-16">You said:</span>
                <span className="text-slate-600 italic">"{analysis.focus.youSaid}"</span>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="text-orange-500 font-bold w-16">Natural:</span>
                <span className="text-slate-800 font-bold">"{analysis.focus.better}"</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-2">
                {analysis.focus.explanation}
              </p>
            </div>
          </section>
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-8 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-colors"
        >
          Close
        </button>
      </div>
    </>
  );
};

const TipsBottomSheet: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  tips: InputTip[];
  t: UITranslations;
  isLoading: boolean;
}> = ({ isOpen, onClose, tips, t, isLoading }) => {
  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div 
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] shadow-2xl z-50 p-8 transition-transform duration-300 ease-out transform ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-8" />
        
        <h3 className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-6">{t.tipsTitle}</h3>

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex flex-col gap-3 py-4">
              <div className="h-12 bg-slate-50 animate-pulse rounded-2xl w-full" />
              <div className="h-12 bg-slate-50 animate-pulse rounded-2xl w-full" />
              <div className="h-12 bg-slate-50 animate-pulse rounded-2xl w-full" />
            </div>
          ) : tips.length > 0 ? (
            tips.map((tip, idx) => (
              <div key={idx} className="bg-[#FFFBF7] p-4 rounded-2xl border border-orange-50">
                <p className="text-lg font-bold text-slate-800 mb-1">{tip.sv}</p>
                <p className="text-xs font-medium text-slate-500">{tip.l1}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-400 text-center py-4 text-sm font-medium">No tips available for this moment.</p>
          )}
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-8 py-4 bg-[#8B4513] text-white font-black rounded-2xl shadow-lg transition-colors"
        >
          Got it!
        </button>
      </div>
    </>
  );
};

const ChatBubble: React.FC<{ 
  msg: ChatMessage, 
  isUser: boolean, 
  t: UITranslations,
  onSpeak: (text: string) => void,
  hasSwedishVoice: boolean
}> = ({ msg, isUser, t, onSpeak, hasSwedishVoice }) => {
  const [showTranslation, setShowTranslation] = useState(false);

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} w-full space-y-2`}>
      <div className={`max-w-[85%] relative ${isUser ? 'bg-[#8B4513] text-white rounded-2xl rounded-tr-none' : 'bg-white text-slate-800 rounded-2xl rounded-tl-none border border-orange-50'} shadow-sm p-5`}>
        <div className="text-lg leading-relaxed mb-1">
          {msg.text}
        </div>
        
        {msg.translation && showTranslation && !isUser && (
          <div className="text-sm border-t border-orange-100/20 pt-2 text-slate-500 italic">
            {msg.translation}
          </div>
        )}

        {!isUser && (
          <div className="flex gap-4 mt-2 border-t border-black/5 pt-2">
            {hasSwedishVoice && (
              <button 
                onClick={() => onSpeak(msg.text)}
                className="text-[10px] font-black uppercase tracking-widest text-orange-400 hover:text-orange-600 flex items-center gap-1"
              >
                🔊 {t.pronunciationToggle.split(' ')[1]}
              </button>
            )}
            <button 
              onClick={() => setShowTranslation(!showTranslation)}
              className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 flex items-center gap-1"
            >
              🌐 {t.translationToggle.split(' ')[1]}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ scenario, t, uiLang, onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const [isLoadingTips, setIsLoadingTips] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<ChatTurnAnalysis | null>(null);
  const [currentTips, setCurrentTips] = useState<InputTip[]>([]);
  const [hasSwedishVoice, setHasSwedishVoice] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatHistoryRef = useRef<any[]>([]);
  const hasStartedRef = useRef(false);

  const getSwedishVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v => v.lang === 'sv-SE' || v.lang === 'sv_SE' || v.lang.startsWith('sv-')) 
        || voices.find(v => v.lang.startsWith('sv'));
  }, []);

  useEffect(() => {
    const checkVoice = () => {
      setHasSwedishVoice(!!getSwedishVoice());
    };
    checkVoice();
    window.speechSynthesis.onvoiceschanged = checkVoice;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [getSwedishVoice]);

  useEffect(() => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      startConversation();
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isThinking]);

  const startConversation = async () => {
    setIsThinking(true);
    try {
      const data = await geminiService.generateChatResponse("START", scenario, []);
      const welcomeMsg: ChatMessage = { role: 'model', text: data.reply, translation: data.translation };
      setMessages([welcomeMsg]);
      chatHistoryRef.current.push({ role: 'model', parts: [{ text: JSON.stringify(data) }] });
    } catch (e) {
      console.error(e);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isThinking || isCompleted) return;

    const userText = inputText.trim();
    setInputText('');
    setCurrentTips([]); // Reset tips on send
    
    const pendingUserMsg: ChatMessage = { role: 'user', text: userText };
    setMessages(prev => [...prev, pendingUserMsg]);
    setIsThinking(true);

    try {
      const data = await geminiService.generateChatResponse(userText, scenario, chatHistoryRef.current);
      
      if (data.analysis) {
        setLastAnalysis(data.analysis);
      }

      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'user') {
          return [...prev.slice(0, -1), { ...last, analysis: data.analysis }];
        }
        return prev;
      });

      const modelMsg: ChatMessage = { 
        role: 'model', 
        text: data.reply, 
        translation: data.translation,
        isCompleted: data.isCompleted
      };
      setMessages(prev => [...prev, modelMsg]);

      if (data.isCompleted) {
        setIsCompleted(true);
      }

      chatHistoryRef.current.push({ role: 'user', parts: [{ text: userText }] });
      chatHistoryRef.current.push({ role: 'model', parts: [{ text: JSON.stringify(data) }] });
    } catch (e) {
      console.error(e);
    } finally {
      setIsThinking(false);
    }
  };

  const handleOpenTips = async () => {
    setIsTipsOpen(true);
    const lastModelMsg = messages.filter(m => m.role === 'model').slice(-1)[0];
    if (!lastModelMsg || currentTips.length > 0) return;

    setIsLoadingTips(true);
    try {
      const tips = await geminiService.generateInputTips(lastModelMsg.text, scenario, uiLang);
      setCurrentTips(tips);
    } catch (err) {
      console.error("Failed to load tips", err);
    } finally {
      setIsLoadingTips(false);
    }
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'sv-SE';
    
    const svVoice = getSwedishVoice();
    if (svVoice) {
      utterance.voice = svVoice;
    } else {
      setHasSwedishVoice(false);
      return;
    }

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto bg-white shadow-2xl rounded-t-[3rem] overflow-hidden border border-slate-100 relative">
      <div className="bg-white border-b border-orange-50 p-6 flex items-center justify-between">
        <button onClick={onBack} className="text-slate-300 hover:text-slate-500 p-2 rounded-full hover:bg-slate-50 transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div className="text-center">
          <h2 className="font-fika font-bold text-lg text-slate-800">{scenario.title}</h2>
          <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest">{scenario.roles.ai}</p>
        </div>
        <div className="w-10"></div>
      </div>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 bg-[#FFFBF7]">
        {messages.map((msg, i) => (
          <ChatBubble key={i} msg={msg} isUser={msg.role === 'user'} t={t} onSpeak={speak} hasSwedishVoice={hasSwedishVoice} />
        ))}
        {isThinking && (
          <div className="flex gap-2 p-4 bg-white rounded-2xl rounded-tl-none border border-orange-50 w-fit">
            <div className="w-2 h-2 bg-orange-200 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-orange-200 rounded-full animate-bounce" style={{animationDelay:'0.2s'}}></div>
            <div className="w-2 h-2 bg-orange-200 rounded-full animate-bounce" style={{animationDelay:'0.4s'}}></div>
          </div>
        )}
        
        {isCompleted && !isThinking && (
          <div className="flex justify-center pt-4 pb-8">
            <button 
              onClick={onBack}
              className="px-8 py-4 bg-green-500 text-white font-black rounded-2xl shadow-xl shadow-green-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              {t.finishButton}
            </button>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-orange-50">
        <div className="mb-4 flex gap-2">
          {lastAnalysis && (
            <button 
              onClick={() => setIsSheetOpen(true)}
              className="text-[10px] font-black text-orange-400 uppercase tracking-widest bg-orange-50 border border-orange-100 px-4 py-2 rounded-full hover:bg-orange-100 transition-colors flex items-center gap-2"
            >
              {t.naturalLabel}
            </button>
          )}
          {!isCompleted && (
            <button 
              onClick={handleOpenTips}
              className="text-[10px] font-black text-blue-400 uppercase tracking-widest bg-blue-50 border border-blue-100 px-4 py-2 rounded-full hover:bg-blue-100 transition-colors flex items-center gap-2"
            >
              {t.tipsButton}
            </button>
          )}
        </div>
        
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isThinking || isCompleted}
            placeholder={isCompleted ? "Conversation finished" : t.chatPlaceholder}
            className="flex-grow p-4 bg-[#FFFBF7] border-2 border-orange-50 rounded-2xl focus:ring-4 focus:ring-orange-50 outline-none font-medium text-slate-700 disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={isThinking || !inputText.trim() || isCompleted}
            className="p-4 bg-[#8B4513] text-white rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </form>
      </div>

      <BottomSheet 
        isOpen={isSheetOpen} 
        onClose={() => setIsSheetOpen(false)} 
        analysis={lastAnalysis} 
        t={t}
      />

      <TipsBottomSheet
        isOpen={isTipsOpen}
        onClose={() => setIsTipsOpen(false)}
        tips={currentTips}
        isLoading={isLoadingTips}
        t={t}
      />
    </div>
  );
};
