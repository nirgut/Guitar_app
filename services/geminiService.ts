import { GoogleGenAI, Type } from "@google/genai";
import { Drill, NotePosition } from '../types';

const getAiClient = () => {
    const apiKey = process.env.API_KEY || ''; 
    return new GoogleGenAI({ apiKey });
};

export const generateDrill = async (topic: string): Promise<Drill | null> => {
  if (!process.env.API_KEY) {
    console.error("API Key missing");
    return null;
  }

  const ai = getAiClient();
  const prompt = `Create a guitar drill for: "${topic}". 
  The drill should be a sequence of notes.
  
  Return the response in JSON format conforming to this schema:
  {
    "title": "Drill Title",
    "description": "Short explanation",
    "suggestedBpm": number,
    "notes": [
      { "string": number (1-6), "fret": number (0-24) }
    ]
  }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                suggestedBpm: { type: Type.NUMBER },
                notes: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            string: { type: Type.NUMBER },
                            fret: { type: Type.NUMBER }
                        }
                    }
                }
            }
        }
      },
    });

    const text = response.text;
    if (!text) return null;
    
    const data = JSON.parse(text);
    return {
      id: `ai-gen-${Date.now()}`,
      ...data
    };

  } catch (error) {
    console.error("Error generating drill:", error);
    return null;
  }
};

export interface ChordResult {
  name: string;
  notes: string[];
  intervals: string[];
  description: string;
}

export const identifyChord = async (notes: NotePosition[]): Promise<ChordResult | null> => {
  if (!process.env.API_KEY || notes.length === 0) return null;

  const ai = getAiClient();
  // Standard tuning E2 A2 D3 G3 B3 E4
  const noteList = notes.map(n => `String ${n.string}, Fret ${n.fret}`).join('; ');
  
  const prompt = `Identify the guitar chord for these notes (Standard Tuning): ${noteList}.
  Provide the chord name, the notes involved, and the intervals relative to the root.
  
  Return the response in JSON format conforming to this schema:
  {
    "name": "Chord Name (e.g. Amaj7/E)",
    "notes": ["A", "C#", "E", "G#"],
    "intervals": ["1", "3", "5", "7"],
    "description": "Short summary of the chord quality"
  }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                notes: { type: Type.ARRAY, items: { type: Type.STRING } },
                intervals: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING }
            }
        }
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Error identifying chord:", error);
    return null;
  }
};