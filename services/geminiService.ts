import { GoogleGenAI, Type } from "@google/genai";
import { Shipment, DriverScore, Truck } from "../types";

// Removed global instantiation to follow guidelines on fresh instance for each call

export const analyzeLogisticsData = async (shipments: Shipment[], query: string): Promise<string> => {
  try {
    // Fix: Create fresh instance right before the call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-3-flash-preview';
    const context = `
      Você é um Especialista em Operações Logísticas da CelCirLog. 
      Status atual: ${JSON.stringify(shipments, null, 2)}
      Pergunta: "${query}"
    `;
    // Fix: Using direct generateContent call with both model and contents
    const response = await ai.models.generateContent({ 
      model, 
      contents: context 
    });
    // Fix: Accessing .text as a property, not a method
    return response.text || "Não foi possível gerar uma resposta.";
  } catch (error: any) {
    if (error.message?.includes('429') || error.status === 429) {
      return "⚠️ LIMITE ATINGIDO: O Google IA limitou o uso por 1 minuto. Tente novamente em breve.";
    }
    return "Erro ao comunicar com o analista IA.";
  }
};

export const parseScoresFromText = async (text: string): Promise<Partial<DriverScore>[]> => {
  try {
    // Fix: Create fresh instance right before the call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-3-flash-preview';
    const prompt = `Extraia pontuações de motoristas do seguinte texto e retorne um array JSON: ${text}`;
    
    // Fix: Using responseSchema for reliable JSON parsing from GenAI
    const response = await ai.models.generateContent({ 
      model, 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              driverName: { type: Type.STRING },
              points: { type: Type.NUMBER },
              grade: { type: Type.STRING },
              date: { type: Type.STRING },
              observacoes: { type: Type.STRING }
            },
            required: ["driverName", "points"]
          }
        }
      }
    });
    
    // Fix: Accessing .text as a property
    const jsonStr = response.text?.trim() || "[]";
    return JSON.parse(jsonStr);
  } catch (error: any) {
    if (error.message?.includes('429')) {
      alert("O Google IA está com excesso de uso. Aguarde 60 segundos.");
    }
    return [];
  }
};

export const extractTruckDataFromImage = async (base64Data: string, mimeType: string): Promise<Partial<Truck> | null> => {
  try {
    // Fix: Create fresh instance right before the call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-3-flash-preview';
    const prompt = `Aja como OCR para CRLV e retorne JSON com os campos técnicos do veículo.`;
    
    // Fix: Using responseSchema for OCR extraction to ensure valid JSON structure
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { inlineData: { data: base64Data.split(',')[1] || base64Data, mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            placa: { type: Type.STRING },
            marca: { type: Type.STRING },
            modelo: { type: Type.STRING },
            ano: { type: Type.STRING },
            cor: { type: Type.STRING },
            renavam: { type: Type.STRING },
            chassi: { type: Type.STRING }
          },
          required: ["placa"]
        }
      }
    });
    
    // Fix: Accessing .text as a property
    const result = JSON.parse(response.text || "{}");
    return result.placa ? result : null;
  } catch (error: any) {
    if (error.message?.includes('429') || error.status === 429) {
      throw new Error('QUOTA_EXCEEDED');
    }
    return null;
  }
};