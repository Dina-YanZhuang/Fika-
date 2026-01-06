
export interface Scenario {
  title: string;
  description: string;
  roles: {
    ai: string;
    user: string;
  };
  goal: string;
}

export interface TranslatedItem {
  sv: string;
  l1: string;
}

export interface TipItem {
  explanation: string;
  example: string;
}

export interface LessonData {
  scenario: Scenario;
  vocabulary: TranslatedItem[];
  phrases: TranslatedItem[];
  tips: TipItem[];
}

export interface InputTip {
  sv: string;
  l1: string;
}

export interface GoalModule {
  id: string;
  moduleTitle: string;
  capability: string;
  scenario: Scenario;
  isCompleted: boolean;
}

export interface GoalPath {
  title: string;
  goal: string;
  level: string;
  modules: GoalModule[];
}

export type ViewMode = 'selection' | 'goal-setup' | 'goal-path' | 'loading' | 'lesson' | 'chat';

export type SupportedLanguage = 'en' | 'zh';

export interface UITranslations {
  title: string;
  subtitle: string;
  langLabel: string;
  situationLabel: string;
  startButton: string;
  lessonVocab: string;
  lessonPhrases: string;
  lessonTips: string;
  lessonStartChat: string;
  chatPlaceholder: string;
  loadingText: string;
  errorText: string;
  placeholders: string[];
  onomatopoeia: string;
  statusIdle: string;
  statusRecording: string;
  statusProcessing: string;
  statusThinking: string;
  statusSpeaking: string;
  statusReady: string;
  loadingPhases: string[];
  naturalLabel: string;
  translationToggle: string;
  pronunciationToggle: string;
  finishButton: string;
  // Goal Mode labels
  modeScene: string;
  modeGoal: string;
  goalInputLabel: string;
  goalInputPlaceholder: string;
  levelLabel: string;
  levelBeginner: string;
  levelIntermediate: string;
  generateGoalButton: string;
  pathProgressLabel: string;
  nextModuleButton: string;
  // Tips helper
  tipsButton: string;
  tipsTitle: string;
}

export interface SpellingCorrection {
  word: string;
  correction: string;
}

export interface ChatTurnAnalysis {
  naturalVersion: string;
  whyNatural: string;
  focus: {
    youSaid: string;
    better: string;
    explanation: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  translation?: string;
  analysis?: ChatTurnAnalysis;
  isCompleted?: boolean;
}
