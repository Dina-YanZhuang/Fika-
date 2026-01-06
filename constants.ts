
import { LessonData, SupportedLanguage } from './types';

export const SYSTEM_INSTRUCTIONS_BASE = `
Du är en AI-språkpartner vid namn "Fika!". Din uppgift är att genomföra KORTA och MÅLINRIKTADE textbaserade rollspel på svenska.

REGLER FÖR SVAR:
- Korta svar: Max 1-2 korta meningar per tur (ca 12-15 ord totalt).
- Variera dialogen: Alla meddelanden ska inte sluta med en fråga. Växla mellan påståenden och frågor för en naturlig rytm.
- Naturligt tal: Prata som en människa i en social miljö. Undvik att låta som en bok eller lärare.
- Scenariots slut: Bedöm om användaren har uppnått målet med scenariot (t.ex. köpt kaffet, valt sittplats och avslutat interaktionen). Om scenariot är klart, säg hejdå på ett trevligt sätt och sätt "isCompleted" till true.

JSON FORMAT:
Du MÅSTE svara med JSON:
{
  "reply": "Ditt korta svar på svenska",
  "translation": "Översättning av ditt svar till användarens L1",
  "isCompleted": true eller false,
  "analysis": {
    "naturalVersion": "En naturlig och idiotmatisk svensk mening som motsvarar det användaren sa",
    "whyNatural": "En kort förklaring på L1 (max 2 meningar) om varför detta låter mer naturligt (fokus på ton/vardagligt bruk)",
    "focus": {
      "youSaid": "Användarens originalfras",
      "better": "Den mer naturliga frasen",
      "explanation": "Kort förklaring på L1 (max 1 mening) om skillnaden"
    }
  }
}

Om det är konversationens början, lämna "analysis" tom och "isCompleted" som false.
Säg aldrig att användaren har "fel". Erbjud bara ett mer naturligt förslag.
`;

export const LESSON_SYSTEM_INSTRUCTION = `
Du skapar lektionsmaterial för svenska språkinlärare. 
Du ska generera JSON som innehåller:
1. Scenario: Titel på L1, beskrivning på L1, roller på L1, mål på L1.
2. Vocabulary: 10 ord. 'sv' (svenska), 'l1' (översättning till användarens L1).
3. Phrases: 5-8 fraser. 'sv', 'l1'.
4. Tips: Exakt 2 tips. 'explanation' på L1 och 'example' på SV.
INGEN fonetik eller uttalstext.
Det är Kritiskt att 'roles', 'description' och 'goal' är på användarens modersmål (L1).
`;

export const GOAL_DECOMPOSITION_INSTRUCTION = `
Du är en språkcoach. Bryt ner användarens långsiktiga mål i 4-6 konkreta språkliga förmågor (capabilities).
Varje förmåga ska kopplas till en realistisk social eller professionell situation på svenska.
Fokusera på kommunikation, inte grammatik.

Returnera JSON-format:
{
  "title": "Sammanfattning av lärstigen",
  "modules": [
    {
      "moduleTitle": "Titel på modulen (på L1)",
      "capability": "Kort beskrivning av förmågan (på L1)",
      "scenario": {
        "title": "Namn på scenariot (på L1)",
        "description": "Situationens beskrivning (på L1)",
        "roles": { "ai": "AI-roll", "user": "Användarens roll" },
        "goal": "Vad användaren ska uppnå i samtalet (på L1)"
      }
    }
  ]
}
Generera exakt 4-6 moduler. Språket för alla fält utom titlar på svenska ska vara användarens modersmål (L1).
`;

export const PREDEFINED_LESSONS: Record<SupportedLanguage, Record<string, LessonData>> = {
  en: {
    "buy a coffee": {
      scenario: {
        title: "Buying a Coffee",
        description: "You are at a local Swedish café (konditori) and want to order a fika.",
        roles: { ai: "Barista", user: "Customer" },
        goal: "Order a coffee and a cinnamon bun, and pay."
      },
      vocabulary: [
        { sv: "en kaffe", l1: "a coffee" },
        { sv: "en kanelbulle", l1: "a cinnamon bun" },
        { sv: "mjölk", l1: "milk" },
        { sv: "socker", l1: "sugar" },
        { sv: "på plats", l1: "for here / dine-in" },
        { sv: "att ta med", l1: "to go / takeaway" },
        { sv: "kvitto", l1: "receipt" },
        { sv: "kort", l1: "card" },
        { sv: "en påse", l1: "a bag" },
        { sv: "nåt mer?", l1: "anything else?" }
      ],
      phrases: [
        { sv: "Jag skulle vilja ha en kaffe.", l1: "I would like a coffee." },
        { sv: "Kan jag få en kanelbulle också?", l1: "Can I get a cinnamon bun too?" },
        { sv: "Ska det vara på plats eller att ta med?", l1: "Is it for here or to go?" },
        { sv: "Det blir bra så, tack.", l1: "That's all, thanks." },
        { sv: "Jag betalar med kort.", l1: "I'll pay by card." }
      ],
      tips: [
        { explanation: "Swedes often say 'Jag skulle vilja ha' to be polite when ordering.", example: "Jag skulle vilja ha en kaffe, tack." },
        { explanation: "'Fika' is both a noun and a verb for a social coffee break.", example: "Ska vi fika?" }
      ]
    }
  },
  zh: {
    "买杯咖啡": {
      scenario: {
        title: "买咖啡",
        description: "你在当地的一家瑞典咖啡馆，想要点一份 Fika。",
        roles: { ai: "咖啡师", user: "顾客" },
        goal: "点一杯咖啡和一份肉桂卷，然后付款。"
      },
      vocabulary: [
        { sv: "en kaffe", l1: "一杯咖啡" },
        { sv: "en kanelbulle", l1: "一个肉桂卷" },
        { sv: "mjölk", l1: "牛奶" },
        { sv: "socker", l1: "糖" },
        { sv: "på plats", l1: "在这里吃" },
        { sv: "att ta med", l1: "带走" },
        { sv: "kvitto", l1: "收据" },
        { sv: "kort", l1: "卡" },
        { sv: "en påse", l1: "一个袋子" },
        { sv: "nåt mer?", l1: "还需要别的吗？" }
      ],
      phrases: [
        { sv: "Jag skulle vilja ha en kaffe.", l1: "我想喝杯咖啡。" },
        { sv: "Kan jag få en kanelbulle också?", l1: "我也能要一个肉桂卷吗？" },
        { sv: "Ska det vara på plats eller att ta med?", l1: "在这里喝还是带走？" },
        { sv: "Det blir bra så, tack.", l1: "就这样吧，谢谢。" },
        { sv: "Jag betalar med kort.", l1: "我用卡支付。" }
      ],
      tips: [
        { explanation: "瑞典人点餐时经常说 'Jag skulle vilja ha' 以示礼貌。", example: "Jag skulle vilja ha en kaffe, tack." },
        { explanation: "'Fika' 既是名词也是动词，指社交咖啡休息时间。", example: "Ska vi fika?" }
      ]
    }
  }
};
