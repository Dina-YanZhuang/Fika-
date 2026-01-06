
import React from 'react';
import { GoalPath, UITranslations } from '../types';

interface GoalPathViewProps {
  path: GoalPath;
  t: UITranslations;
  onSelectModule: (index: number) => void;
  onBack: () => void;
}

export const GoalPathView: React.FC<GoalPathViewProps> = ({ path, t, onSelectModule, onBack }) => {
  const completedCount = path.modules.filter(m => m.isCompleted).length;
  const progressPercent = (completedCount / path.modules.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-12">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <div>
          <h2 className="text-2xl font-fika font-bold text-slate-800 leading-tight">{path.title}</h2>
          <p className="text-xs font-bold text-orange-400 uppercase tracking-widest">{t.pathProgressLabel}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-orange-50 mb-10">
        <div className="flex justify-between items-end mb-3">
          <span className="text-sm font-black text-slate-400 uppercase tracking-widest">
            {completedCount} / {path.modules.length} Modules
          </span>
          <span className="text-2xl font-fika font-bold text-[#8B4513]">{Math.round(progressPercent)}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-orange-400 transition-all duration-1000" 
            style={{ width: `${progressPercent}%` }} 
          />
        </div>
      </div>

      <div className="space-y-4 relative">
        <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-orange-100 -z-10" />
        
        {path.modules.map((module, idx) => (
          <button
            key={module.id}
            onClick={() => onSelectModule(idx)}
            className={`w-full text-left p-6 rounded-[2.2rem] border-2 transition-all flex items-start gap-5 relative group ${
              module.isCompleted 
                ? 'bg-white border-green-100' 
                : 'bg-white border-transparent shadow-sm hover:border-orange-100'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center font-fika font-bold text-xl transition-colors ${
              module.isCompleted ? 'bg-green-500 text-white' : 'bg-orange-50 text-orange-400 group-hover:bg-orange-100'
            }`}>
              {module.isCompleted ? '✓' : idx + 1}
            </div>
            
            <div className="flex-grow">
              <h3 className={`font-bold text-lg mb-1 leading-tight ${module.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                {module.moduleTitle}
              </h3>
              <p className="text-sm font-medium text-slate-500 leading-relaxed">
                {module.capability}
              </p>
            </div>

            {!module.isCompleted && (
              <div className="self-center">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-orange-50 group-hover:text-orange-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
