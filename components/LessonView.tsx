
import React, { useState, useEffect, useCallback } from 'react';
import { LessonData, UITranslations } from '../types';

interface LessonViewProps {
  data: LessonData;
  t: UITranslations;
  onBack: () => void;
  onStartChat: () => void;
}

const AudioButton: React.FC<{ text: string }> = ({ text }) => {
  const [playing, setPlaying] = useState(false);
  const [hasVoice, setHasVoice] = useState(true);

  const getSwedishVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    return voices.find(v => v.lang === 'sv-SE' || v.lang === 'sv_SE' || v.lang.startsWith('sv-')) 
        || voices.find(v => v.lang.startsWith('sv'));
  }, []);

  useEffect(() => {
    const checkVoice = () => {
      const svVoice = getSwedishVoice();
      setHasVoice(!!svVoice);
    };
    checkVoice();
    window.speechSynthesis.onvoiceschanged = checkVoice;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [getSwedishVoice]);

  const play = async () => {
    if (playing || !hasVoice) return;
    setPlaying(true);
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'sv-SE';
      
      const svVoice = getSwedishVoice();
      if (svVoice) {
        utterance.voice = svVoice;
      } else {
        setHasVoice(false);
        setPlaying(false);
        return;
      }

      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setPlaying(false);
    }
  };

  if (!hasVoice) return null;

  return (
    <button 
      onClick={play} 
      className={`p-2 rounded-full transition-colors ${playing ? 'bg-orange-100 text-orange-500' : 'hover:bg-blue-100 text-blue-500'}`}
      title="Listen to Swedish pronunciation"
    >
      <svg className={`w-5 h-5 ${playing ? 'animate-pulse' : ''}`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.85 14,18.71V20.77C18.03,19.86 21,16.28 21,12C21,7.72 18.03,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16.02C15.5,15.29 16.5,13.77 16.5,12M3,9V15H7L12,20V4L7,9H3Z" />
      </svg>
    </button>
  );
};

const SkeletonItem: React.FC = () => (
  <div className="bg-white/40 p-5 rounded-3xl animate-pulse flex justify-between items-center">
    <div className="space-y-2 w-full">
      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
    </div>
  </div>
);

export const LessonView: React.FC<LessonViewProps> = ({ data, t, onBack, onStartChat }) => {
  const [activeTab, setActiveTab] = useState<'vocab' | 'phrases' | 'tips'>('vocab');

  const hasVocab = data.vocabulary && data.vocabulary.length > 0;
  const hasPhrases = data.phrases && data.phrases.length > 0;
  const hasTips = data.tips && data.tips.length > 0;

  return (
    <div className="max-w-2xl mx-auto px-4 pb-28 w-full">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
          <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <h2 className="text-3xl font-fika font-bold text-slate-800">{data.scenario?.title || t.loadingText}</h2>
      </div>

      <div className="flex p-1.5 bg-white/50 backdrop-blur rounded-[2rem] mb-8 shadow-sm border border-white/50">
        {(['vocab', 'phrases', 'tips'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 px-2 rounded-[1.8rem] text-sm font-black transition-all duration-300 ${
              activeTab === tab ? 'bg-white text-[#8B4513] shadow-md scale-100' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab === 'vocab' ? t.lessonVocab : tab === 'phrases' ? t.lessonPhrases : t.lessonTips}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {activeTab === 'vocab' && (
          <div className="space-y-3">
            {hasVocab ? data.vocabulary.map((item, i) => (
              <div key={i} className="bg-white p-5 rounded-3xl border border-orange-50 shadow-sm flex justify-between items-center group">
                <div>
                  <div className="font-bold text-slate-800 text-lg leading-tight">{item.sv}</div>
                  <div className="text-slate-400 font-medium text-sm">{item.l1}</div>
                </div>
                <AudioButton text={item.sv} />
              </div>
            )) : <><SkeletonItem /><SkeletonItem /><SkeletonItem /></>}
          </div>
        )}

        {activeTab === 'phrases' && (
          <div className="space-y-4">
            {hasPhrases ? data.phrases.map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-orange-50 shadow-sm hover:border-blue-100 transition-all flex justify-between items-start gap-4">
                <div>
                  <div className="font-bold text-slate-800 mb-2 leading-relaxed italic text-lg">"{item.sv}"</div>
                  <div className="text-slate-400 font-medium">{item.l1}</div>
                </div>
                <AudioButton text={item.sv} />
              </div>
            )) : <><SkeletonItem /><SkeletonItem /><SkeletonItem /></>}
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="space-y-6">
            {hasTips ? data.tips.map((tip, i) => (
              <div key={i} className="bg-[#FFF4E6] p-8 rounded-[2.5rem] border border-orange-100 shadow-sm relative overflow-hidden">
                <div className="absolute -top-4 -left-4 text-orange-200/40 text-8xl font-black">!</div>
                <p className="text-slate-800 font-bold mb-4 leading-relaxed relative z-10 text-lg">{tip.explanation}</p>
                <div className="bg-white/60 p-5 rounded-2xl border border-orange-200/30 italic text-slate-600 relative z-10">
                  {tip.example}
                </div>
              </div>
            )) : <><div className="bg-white/40 h-32 rounded-[2.5rem] animate-pulse"></div><div className="bg-white/40 h-32 rounded-[2.5rem] animate-pulse"></div></>}
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-[#FFF9F2] via-[#FFF9F2] to-transparent flex justify-center z-30">
        <button
          onClick={onStartChat}
          disabled={!data.scenario}
          className="w-full max-w-sm bg-[#8B4513] text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-orange-900/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 text-lg disabled:opacity-50"
        >
          {t.lessonStartChat} ☕
        </button>
      </div>
    </div>
  );
};
