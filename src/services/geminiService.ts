import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface MCQQuestion {
  stem: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
    E?: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
  optionAnalysis: {
    [key: string]: string;
  };
  examInsight: string;
  nigeriaVsGlobal?: string;
  difficulty: 'easy' | 'moderate' | 'difficult';
}

export interface VivaQuestion {
  question: string;
  expectedKeywords: string[];
  feedback: string;
  category: 'Definition' | 'Causes' | 'Diagnosis' | 'Investigations' | 'Management' | 'Advanced';
}

export interface EssayStructure {
  question: string;
  intro: {
    definition: string;
    context: string;
  };
  body: {
    diagnosis: {
      history: string;
      examination: string;
      investigations: string;
    };
    management: {
      emergency: string;
      definitive: string;
      complications: string;
    };
  };
  conclusion: string;
  examinerExpectations: string[];
  commonMistakes: string[];
  nigeriaVsGlobal?: string;
}

export async function generateMCQs(topic: string, mode: 'Foundation' | 'Standard' | 'Challenge' | 'Mini Test' | 'Full Test'): Promise<MCQQuestion[]> {
  let count = 10;
  let difficultyConstraint = "a mix of easy and moderate levels";
  if (mode === 'Foundation') {
    count = 15;
    difficultyConstraint = "easy level (core definitions and concepts)";
  } else if (mode === 'Challenge') {
    count = 5;
    difficultyConstraint = "difficult level (clinical reasoning and traps)";
  } else if (mode === 'Mini Test') {
    count = 20;
    difficultyConstraint = "mixed level (exam simulation)";
  } else if (mode === 'Full Test') {
    count = 30; // 30 is safer for model limits than 50
    difficultyConstraint = "mixed level (exam simulation)";
  }

  const prompt = `Generate ${count} multiple choice questions for Nigerian medical students on the topic: "${topic}".
  The questions should be at ${difficultyConstraint}.
  
  Format the output as a valid JSON array of objects with the following schema:
  {
    "stem": "The question text",
    "options": { "A": "...", "B": "...", "C": "...", "D": "...", "E": "..." },
    "correctAnswer": "A",
    "explanation": "Why the correct answer is right",
    "optionAnalysis": { "B": "Why B is wrong", "C": "...", "D": "...", "E": "..." },
    "examInsight": "A high-yield line for examiners' testing patterns",
    "nigeriaVsGlobal": "Brief clinical comparison (approx 1-2 sentences) if relevant to Nigerian practice",
    "difficulty": "${mode === 'Foundation' ? 'easy' : mode === 'Challenge' ? 'difficult' : mode.includes('Test') ? 'mixed' : 'moderate'}"
  }
  
  CRITICAL: Focus on Nigerian clinical settings, common presentation patterns in Nigeria, and resource-limited considerations where applicable.
  Use proper clinical terminology. Return ONLY the JSON array.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    const text = response.text || '';
    const cleanedJson = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Error generating MCQs:', error);
    return [];
  }
}

export async function generateVivaQuestions(topic: string): Promise<VivaQuestion[]> {
  const prompt = `Generate a sequence of 6 high-yield viva and OSCE-style questions for Nigerian medical students on the topic: "${topic}".
  
  The questions should include:
  - Clinical case scenarios (e.g., "A 24-year-old male presents with...")
  - Patient counseling questions
  - Structured progression: 1. Definition/Presentation, 2. Important History/Exam questions, 3. Investigations, 4. Management, 5. Patient Counseling, 6. Advanced reasoning.
  
  Format the output as a valid JSON array of objects:
  {
    "question": "The viva or OSCE question",
    "expectedKeywords": ["keyword1", "keyword2"],
    "feedback": "The complete structured answer the student should provide",
    "category": "OSCE/Viva"
  }
  
  Focus on Nigerian clinical realities and common examiner favorites.
  Return ONLY the JSON array.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    const text = response.text || '';
    const cleanedJson = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Error generating Viva questions:', error);
    return [];
  }
}

export async function generateEssays(topic: string): Promise<EssayStructure[]> {
  const prompt = `Generate 3 high-yield essay questions and their structured answer frameworks for Nigerian medical students on the topic: "${topic}".
  
  Format each as a JSON object in an array:
  {
    "question": "Discuss the diagnosis and management of...",
    "intro": { "definition": "...", "context": "..." },
    "body": {
      "diagnosis": { "history": "...", "examination": "...", "investigations": "..." },
      "management": { "emergency": "...", "definitive": "...", "complications": "..." }
    },
    "conclusion": "Summary statement",
    "examinerExpectations": ["Expected point 1", "..."],
    "commonMistakes": ["Mistake 1", "..."],
    "nigeriaVsGlobal": "Brief note on Nigerian practice vs ideal standards"
  }
  
  Return ONLY the JSON array.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    const text = response.text || '';
    const cleanedJson = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error('Error generating Essays:', error);
    return [];
  }
}
