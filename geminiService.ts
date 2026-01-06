
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Scenario, SupportedLanguage, TranslatedItem, TipItem, LessonData, GoalPath, InputTip } from "./types";
import { SYSTEM_INSTRUCTIONS_BASE, LESSON_SYSTEM_INSTRUCTION, PREDEFINED_LESSONS, GOAL_DECOMPOSITION_INSTRUCTION } from "./constants";

export class GeminiService {
  private ai: GoogleGenAI;
  private cache = new Map<string, LessonData>();

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private getCacheKey(description: string, l1: SupportedLanguage): string {
    return `${l1}:${description.toLowerCase().trim()}`;
  }

  public async getLessonData(userDescription: string, l1: SupportedLanguage): Promise<LessonData> {
    const cleanDesc = userDescription.toLowerCase().trim();
    
    // 1. Check Predefined Lessons
    const predefined = PREDEFINED_LESSONS[l1]?.[cleanDesc];
    if (predefined) return predefined;

    // 2. Check Cache
    const cacheKey = this.getCacheKey(userDescription, l1);
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

    // 3. Generate via Gemini
    const phase1 = await this.generateScenarioAndVocab(userDescription, l1);
    const phase2 = await this.generatePhrasesAndTips(phase1.scenario, l1);
    
    const data: LessonData = {
      scenario: phase1.scenario,
      vocabulary: phase1.vocabulary,
      phrases: phase2.phrases,
      tips: phase2.tips
    };

    this.cache.set(cacheKey, data);
    return data;
  }

  public async decomposeGoal(goal: string, level: string, l1: SupportedLanguage): Promise<GoalPath> {
    const l1Name = l1 === 'zh' ? 'Chinese' : 'English';
    const prompt = `Goal: "${goal}". Level: "${level}". Language: ${l1Name}.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: GOAL_DECOMPOSITION_INSTRUCTION,
        responseMimeType: "application/json"
      }
    });

    const data = JSON.parse(response.text.trim());
    return {
      title: data.title,
      goal,
      level,
      modules: data.modules.map((m: any, idx: number) => ({
        id: `mod-${idx}`,
        moduleTitle: m.moduleTitle,
        capability: m.capability,
        scenario: m.scenario,
        isCompleted: false
      }))
    };
  }

  public async generateInputTips(lastAiMessage: string, scenario: Scenario, l1: SupportedLanguage): Promise<InputTip[]> {
    const l1Name = l1 === 'zh' ? 'Chinese' : 'English';
    const systemInstruction = `You are a helpful Swedish language assistant. 
Generate exactly 3 short hints/scaffolding to help a learner respond to the last message in this specific scenario.
Scenario: "${scenario.title}" - ${scenario.description}
Last AI message: "${lastAiMessage}"

Rules:
1. Each hint must be a Swedish word, phrase, or sentence starter.
2. Provide a brief explanation of the hint in ${l1Name}.
3. Do NOT provide full ideal responses, just building blocks.
4. Swedish ONLY for examples, ${l1Name} ONLY for explanations.

JSON Format:
[
  { "sv": "Swedish phrase", "l1": "Brief explanation in ${l1Name}" }
]`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide hints for: "${lastAiMessage}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text.trim());
    } catch (e) {
      return [];
    }
  }

  private async generateScenarioAndVocab(userDescription: string, l1: SupportedLanguage): Promise<{ scenario: Scenario, vocabulary: TranslatedItem[] }> {
    const l1Name = l1 === 'zh' ? 'Chinese' : 'English';
    const prompt = `Skapa ett scenario och 10 ord för: "${userDescription}". L1: ${l1Name}. 
    JSON: { "scenario": { "title": "...", "description": "...", "roles": { "ai": "...", "user": "..." }, "goal": "..." }, "vocabulary": [{ "sv": "...", "l1": "..." }] }`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: LESSON_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text.trim());
  }

  private async generatePhrasesAndTips(scenario: Scenario, l1: SupportedLanguage): Promise<{ phrases: TranslatedItem[], tips: TipItem[] }> {
    const l1Name = l1 === 'zh' ? 'Chinese' : 'English';
    const prompt = `Skapa 6 fraser och 2 tips för scenariot: "${scenario.title}". L1: ${l1Name}.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: LESSON_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text.trim());
  }

  public async generateChatResponse(userInput: string, scenario: Scenario, history: any[]): Promise<any> {
    const prompt = userInput === "START" 
      ? `Starta konversationen för scenariot: "${scenario.title}". Din roll: "${scenario.roles.ai}".`
      : `Användaren sa: "${userInput}". Scenariot: "${scenario.title}". Din roll: "${scenario.roles.ai}". Svara enligt JSON-format.`;

    const response: GenerateContentResponse = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS_BASE,
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text.trim());
    } catch (e) {
      return {
        reply: "Förlåt, jag fick ett tekniskt fel. Kan du säga det igen?",
        translation: "Sorry, I had a technical error. Can you say that again?",
        analysis: { focus: { youSaid: "", better: "", explanation: "" }, whyNatural: "", naturalVersion: "" }
      };
    }
  }
}

export const geminiService = new GeminiService();
