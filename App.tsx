
import React, { useState, useEffect } from 'react';
import { ViewMode, SupportedLanguage, LessonData, GoalPath } from './types';
import { TRANSLATIONS } from './translations';
import { geminiService } from './geminiService';
import { ChatInterface } from './components/ChatInterface';
import { LessonView } from './components/LessonView';
import { GoalPathView } from './components/GoalPathView';

type Mode = 'scene' | 'goal';

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>('scene');
  const [viewMode, setViewMode] = useState<ViewMode>('selection');
  const [uiLang, setUiLang] = useState<SupportedLanguage>('en');
  
  // Scene Mode State
  const [situation, setSituation] = useState('');
  
  // Goal Mode State
  const [goalText, setGoalText] = useState('');
  const [level, setLevel] = useState('beginner');
  const [goalPath, setGoalPath] = useState<GoalPath | null>(null);
  const [currentModuleIndex, setCurrentModuleIndex] = useState<number | null>(null);

  // Shared State
  const [lessonData, setLessonData] = useState<LessonData | null>(null);
  const [error, setError] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingPhaseIdx, setLoadingPhaseIdx] = useState(0);

  const t = TRANSLATIONS[uiLang];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % t.placeholders.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [t.placeholders]);

  useEffect(() => {
    let progressTimer: number;
    let phaseTimer: number;
    
    if (viewMode === 'loading') {
      setLoadingProgress(0);
      setLoadingPhaseIdx(0);

      progressTimer = window.setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 92) return prev;
          const increment = (95 - prev) * 0.15;
          return Math.min(prev + increment, 95);
        });
      }, 400);

      phaseTimer = window.setInterval(() => {
        setLoadingPhaseIdx(prev => (prev + 1) % t.loadingPhases.length);
      }, 2000);

    } else if (viewMode === 'lesson' || viewMode === 'chat') {
      setLoadingProgress(100);
    }

    return () => {
      clearInterval(progressTimer);
      clearInterval(phaseTimer);
    };
  }, [viewMode, t.loadingPhases.length]);

  const handleStartSceneGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    const seed = situation.trim() || t.placeholders[placeholderIdx];

    setViewMode('loading');
    setError('');
    
    try {
      const data = await geminiService.getLessonData(seed, uiLang);
      setLessonData(data);
      setViewMode('lesson');
    } catch (err) {
      console.error(err);
      setError(t.errorText);
      setViewMode('selection');
    }
  };

  const handleGenerateGoalPath = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalText.trim()) return;

    setViewMode('loading');
    setError('');

    try {
      const path = await geminiService.decomposeGoal(goalText, level, uiLang);
      setGoalPath(path);
      setViewMode('goal-path');
    } catch (err) {
      console.error(err);
      setError(t.errorText);
      setViewMode('goal-setup');
    }
  };

  const handleSelectModule = async (index: number) => {
    if (!goalPath) return;
    setCurrentModuleIndex(index);
    const module = goalPath.modules[index];

    setViewMode('loading');
    setError('');

    try {
      const data = await geminiService.getLessonData(module.scenario.title, uiLang);
      // Ensure we use the exact scenario from the goal decomposition
      data.scenario = module.scenario;
      setLessonData(data);
      setViewMode('lesson');
    } catch (err) {
      console.error(err);
      setError(t.errorText);
      setViewMode('goal-path');
    }
  };

  const handleCompleteModule = () => {
    if (goalPath && currentModuleIndex !== null) {
      const newPath = { ...goalPath };
      newPath.modules[currentModuleIndex].isCompleted = true;
      setGoalPath(newPath);
      setViewMode('goal-path');
    } else {
      setViewMode('selection');
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-orange-100">
      <header className="px-6 pt-10 pb-2 flex flex-col items-center">
        <div className="flex items-center gap-4 mb-1">
          <div className="w-10 h-10 bg-white rounded-[1rem] flex items-center justify-center text-xl shadow-md transform -rotate-6 border-2 border-orange-50">☕</div>
          <h1 className="text-3xl font-fika font-black tracking-tight text-[#8B4513] cursor-pointer" onClick={() => setViewMode('selection')}>{t.title}</h1>
        </div>
        <p className="text-[#A0522D] font-bold text-[10px] uppercase tracking-[0.1em] opacity-70 text-center max-w-xs">{t.subtitle}</p>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        {viewMode === 'selection' && (
          <div className="w-full max-w-2xl flex flex-col items-center">
            {/* Mode Switcher */}
            <div className="flex p-1 bg-white/50 backdrop-blur rounded-[2.2rem] mb-10 shadow-sm border border-white/50 w-full max-w-sm">
              <button 
                onClick={() => setActiveMode('scene')}
                className={`flex-1 py-3 px-4 rounded-[2rem] text-xs font-black transition-all ${activeMode === 'scene' ? 'bg-[#8B4513] text-white shadow-lg' : 'text-slate-400'}`}
              >
                {t.modeScene}
              </button>
              <button 
                onClick={() => setActiveMode('goal')}
                className={`flex-1 py-3 px-4 rounded-[2rem] text-xs font-black transition-all ${activeMode === 'goal' ? 'bg-[#8B4513] text-white shadow-lg' : 'text-slate-400'}`}
              >
                {t.modeGoal}
              </button>
            </div>

            <div className="relative mb-8 flex justify-center items-center h-40 w-full">
              <div className="absolute inset-0 bg-[#FFF4E6] rounded-[3rem] border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#8B4513 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                <div className="text-6xl animate-cat-gentle">🐱</div>
              </div>
            </div>

            <div className="w-full bg-white p-8 rounded-[3.5rem] shadow-2xl shadow-orange-900/5 border border-white">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">{t.langLabel}</label>
                  <select 
                    value={uiLang}
                    onChange={(e) => setUiLang(e.target.value as SupportedLanguage)}
                    className="w-full p-5 bg-[#FFFBF7] border-2 border-orange-50 rounded-[2rem] focus:ring-4 focus:ring-orange-50 outline-none appearance-none cursor-pointer font-bold text-slate-700 transition-all shadow-sm"
                  >
                    <option value="en">English 🇺🇸</option>
                    <option value="zh">中文 🇨🇳</option>
                  </select>
                </div>

                {activeMode === 'scene' ? (
                  <form onSubmit={handleStartSceneGeneration} className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">{t.situationLabel}</label>
                      <input 
                        type="text"
                        value={situation}
                        onChange={(e) => setSituation(e.target.value)}
                        placeholder={t.placeholders[placeholderIdx]}
                        className="w-full p-5 bg-[#FFFBF7] border-2 border-orange-50 rounded-[2rem] focus:ring-4 focus:ring-orange-50 outline-none font-bold text-slate-700 shadow-sm transition-all"
                      />
                    </div>
                    {error && <div className="text-red-400 font-bold text-center text-sm">{error}</div>}
                    <button type="submit" className="w-full py-6 bg-[#8B4513] text-white font-black text-xl rounded-[2rem] shadow-2xl shadow-orange-900/20 hover:scale-[1.02] active:scale-95 transition-all">
                      {t.startButton}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <p className="text-sm font-medium text-slate-500 text-center px-4 leading-relaxed">
                      Transform your long-term objective into a personalized curriculum of real-life situations.
                    </p>
                    <button 
                      onClick={() => setViewMode('goal-setup')}
                      className="w-full py-6 bg-[#8B4513] text-white font-black text-xl rounded-[2rem] shadow-2xl shadow-orange-900/20 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      {t.modeGoal} ✨
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {viewMode === 'goal-setup' && (
          <div className="w-full max-w-2xl bg-white p-10 rounded-[3.5rem] shadow-2xl border border-white">
             <button onClick={() => setViewMode('selection')} className="mb-6 p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <h2 className="text-3xl font-fika font-bold text-slate-800 mb-8">{t.modeGoal}</h2>
            <form onSubmit={handleGenerateGoalPath} className="space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">{t.goalInputLabel}</label>
                <textarea 
                  value={goalText}
                  onChange={(e) => setGoalText(e.target.value)}
                  placeholder={t.goalInputPlaceholder}
                  rows={3}
                  className="w-full p-6 bg-[#FFFBF7] border-2 border-orange-50 rounded-[2rem] focus:ring-4 focus:ring-orange-50 outline-none font-bold text-slate-700 shadow-sm transition-all resize-none"
                />
              </div>
              
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-2">{t.levelLabel}</label>
                <div className="flex gap-4">
                  {(['beginner', 'intermediate'] as const).map(l => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLevel(l)}
                      className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${
                        level === l 
                          ? 'bg-orange-50 border-orange-400 text-orange-600' 
                          : 'bg-[#FFFBF7] border-orange-50 text-slate-400'
                      }`}
                    >
                      {l === 'beginner' ? t.levelBeginner : t.levelIntermediate}
                    </button>
                  ))}
                </div>
              </div>

              {error && <div className="text-red-400 font-bold text-center text-sm">{error}</div>}

              <button 
                type="submit"
                disabled={!goalText.trim()}
                className="w-full py-6 bg-[#8B4513] text-white font-black text-xl rounded-[2rem] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
              >
                {t.generateGoalButton} 🚀
              </button>
            </form>
          </div>
        )}

        {viewMode === 'goal-path' && goalPath && (
          <GoalPathView 
            path={goalPath} 
            t={t} 
            onSelectModule={handleSelectModule} 
            onBack={() => setViewMode('selection')}
          />
        )}

        {viewMode === 'loading' && (
          <div className="flex flex-col items-center justify-center min-h-[350px] w-full max-w-md">
            <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
              <div className="absolute inset-0 bg-white rounded-[2rem] shadow-lg border-2 border-orange-50"></div>
              <div className="text-5xl animate-cat-gentle">🐱</div>
            </div>
            <p className="text-[#8B4513] font-fika font-black text-2xl mb-2 text-center">{t.loadingText}</p>
            <p className="text-orange-400 font-bold text-xs mb-8 h-4 transition-all duration-500 text-center px-4">{t.loadingPhases[loadingPhaseIdx]}</p>
            <div className="w-full px-12">
              <div className="w-full h-4 bg-white rounded-full border-2 border-orange-50 shadow-inner p-1 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#8B4513] via-[#A0522D] to-[#8B4513] bg-[length:200%_100%] animate-loading-bar rounded-full transition-all duration-700 ease-out" style={{ width: `${loadingProgress}%` }}></div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'lesson' && lessonData && (
          <LessonView 
            data={lessonData} 
            t={t}
            onBack={() => goalPath ? setViewMode('goal-path') : setViewMode('selection')} 
            onStartChat={() => setViewMode('chat')}
          />
        )}

        {viewMode === 'chat' && lessonData?.scenario && (
          <div className="w-full h-[calc(100vh-180px)]">
            <ChatInterface 
              scenario={lessonData.scenario} 
              t={t}
              uiLang={uiLang}
              onBack={handleCompleteModule}
            />
          </div>
        )}
      </main>
      <style>{`
        @keyframes cat-gentle {
          0%, 100% { transform: translateY(0) scale(1) rotate(0deg); }
          25% { transform: translateY(-3px) scale(1.02) rotate(1deg); }
          50% { transform: translateY(0) scale(1) rotate(-1deg); }
          75% { transform: translateY(-1px) scale(1.01) rotate(0.5deg); }
        }
        .animate-cat-gentle { animation: cat-gentle 3s ease-in-out infinite; }
        @keyframes loading-bar-move {
          0% { background-position: 100% 0; }
          100% { background-position: -100% 0; }
        }
        .animate-loading-bar { animation: loading-bar-move 2s linear infinite; }
      `}</style>
    </div>
  );
};

export default App;
