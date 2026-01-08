
import { GoogleGenAI, Type, Modality, Chat, GenerateContentResponse } from '@google/genai';
import type { Voice } from '../types';

// Helper function to decode base64 string to Uint8Array
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper function to decode raw PCM audio data into an AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const generateSpeech = async (text: string, voice: Voice): Promise<AudioBuffer | null> => {
  if (!process.env.API_KEY) throw new Error("API_KEY not set");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say with a clear and steady voice: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voice },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      return await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
    }
    return null;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};

const createNewGeminiInstance = () => {
  if (!process.env.API_KEY) throw new Error("API_KEY not set");
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const identifyHardWords = async (text: string): Promise<string[]> => {
  const ai = createNewGeminiInstance();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: `Identify difficult, complex, technical, or academic words in the following text. Return a list of the most challenging terms: ${text}` }] }],
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A difficult or complex word from the input text."
          }
        }
      }
    });
    const parsed = JSON.parse(response.text || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error identifying hard words:", error);
    return [];
  }
};

export const searchYoutubeVideos = async (query: string): Promise<{title: string, videoId: string}[]> => {
  const ai = createNewGeminiInstance();
  try {
    const prompt = query.trim() 
      ? `Search for top YouTube videos related to "${query}". Focus on accessibility, tech tutorials, and educational content. Provide clear titles and valid YouTube watch links.`
      : `Suggest 8 popular and trending high-quality videos on YouTube for general browsing. Provide titles and direct watch links.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { 
        tools: [{ googleSearch: {} }],
      }
    });
    
    const videos: {title: string, videoId: string}[] = [];
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    
    // 1. First priority: structured grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    for (const chunk of chunks) {
      if (chunk.web?.uri && chunk.web.uri.includes('youtube.com') || chunk.web?.uri?.includes('youtu.be')) {
        const match = chunk.web.uri.match(regExp);
        if (match && match[1]) {
             videos.push({ title: chunk.web.title || "YouTube Video", videoId: match[1] });
        }
      }
    }

    // 2. Fallback: Parse text response for valid 11-char IDs
    const text = response.text || "";
    // Look for patterns like watch?v=XXXXXXXXXXX or youtu.be/XXXXXXXXXXX
    const matches = text.match(/(?:v=|embed\/|youtu\.be\/|v\/)([a-zA-Z0-9_-]{11})/gi);
    if (matches) {
      matches.forEach(match => {
        const id = match.replace(/(?:v=|embed\/|youtu\.be\/|v\/)/i, '');
        if (id.length === 11) {
          videos.push({ title: "Suggested Video", videoId: id });
        }
      });
    }

    // Deduplicate by videoId
    const seenIds = new Set();
    const result = videos.filter(v => {
      if (seenIds.has(v.videoId)) return false;
      seenIds.add(v.videoId);
      return true;
    });

    return result.slice(0, 12);
  } catch (error) {
    console.error("Error searching youtube:", error);
    return [];
  }
};

export const startChatSession = (model: string = 'gemini-3-flash-preview', systemInstruction?: string): Chat => {
  const ai = createNewGeminiInstance();
  return ai.chats.create({
    model: model,
    config: systemInstruction ? { systemInstruction } : undefined,
  });
};

export async function* sendChatMessageStream(chat: Chat, message: string): AsyncIterable<string> {
  const responseStream = await chat.sendMessageStream({ message: message });
  for await (const chunk of responseStream) yield chunk.text;
}

export const generateComplexQueryResponse = async (prompt: string): Promise<string | null> => {
  if (!prompt.trim()) return null;
  const ai = createNewGeminiInstance();
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: { thinkingConfig: { thinkingBudget: 32768 } },
  });
  return response.text;
};

export async function* generateFastResponseStream(prompt: string): AsyncIterable<string> {
  if (!prompt.trim()) return;
  const ai = createNewGeminiInstance();
  const responseStream = await ai.models.generateContentStream({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  for await (const chunk of responseStream) yield chunk.text;
}
