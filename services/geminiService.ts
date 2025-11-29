import { GoogleGenAI, Content, Part, GenerateContentResponse } from "@google/genai";
import { ChatMode, LocationData, GroundingChunk } from "../types";
import { MODEL_CONFIGS, SYSTEM_INSTRUCTION } from "../constants";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const streamGeminiResponse = async (
  history: Content[],
  currentMessage: string,
  mode: ChatMode,
  location?: LocationData
): Promise<{
  stream: AsyncGenerator<string, void, unknown>;
  getGroundingMetadata: () => Promise<GroundingChunk[] | undefined>;
}> => {
  const config = MODEL_CONFIGS[mode];
  const modelName = config.model;

  let tools: any[] | undefined;
  let toolConfig: any | undefined;
  let thinkingConfig: any | undefined;

  // Configure specific modes
  if (mode === ChatMode.SEARCH) {
    tools = [{ googleSearch: {} }];
  } else if (mode === ChatMode.MAPS) {
    tools = [{ googleMaps: {} }];
    if (location) {
      toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
        },
      };
    }
  } else if (mode === ChatMode.THINKING) {
    thinkingConfig = { thinkingBudget: 32768 };
  }

  // Construct the full history with the new message
  const userContent: Content = {
    role: 'user',
    parts: [{ text: currentMessage } as Part],
  };

  const contents = [...history, userContent];

  const requestConfig: any = {
    systemInstruction: SYSTEM_INSTRUCTION,
  };

  if (tools) requestConfig.tools = tools;
  if (toolConfig) requestConfig.toolConfig = toolConfig;
  if (thinkingConfig) requestConfig.thinkingConfig = thinkingConfig;
  
  // Important: DO NOT set maxOutputTokens for thinking mode unless specifically managing budget carefully.
  
  try {
    const result = await ai.models.generateContentStream({
      model: modelName,
      contents: contents,
      config: requestConfig,
    });

    let collectedGroundingChunks: GroundingChunk[] | undefined;

    // We return a generator for the text and a separate promise accessor for final metadata
    async function* textGenerator() {
      // Iterate directly over the result for @google/genai SDK
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;

        // Capture grounding metadata from the chunk if available
        if (c.candidates?.[0]?.groundingMetadata?.groundingChunks) {
          collectedGroundingChunks = c.candidates[0].groundingMetadata.groundingChunks as GroundingChunk[];
        }

        if (c.text) {
          yield c.text;
        }
      }
    }

    const getGroundingMetadata = async () => {
      // Since we consume the stream in the UI loop before calling this,
      // collectedGroundingChunks should be populated if data was present.
      return collectedGroundingChunks;
    };

    return {
      stream: textGenerator(),
      getGroundingMetadata,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};