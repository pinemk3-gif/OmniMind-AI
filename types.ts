export enum ChatMode {
  STANDARD = 'STANDARD', // gemini-3-pro-preview
  FAST = 'FAST', // gemini-2.5-flash-lite-latest
  THINKING = 'THINKING', // gemini-3-pro-preview with thinking budget
  SEARCH = 'SEARCH', // gemini-2.5-flash with googleSearch
  MAPS = 'MAPS', // gemini-2.5-flash with googleMaps
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri?: string;
    title?: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        content?: string;
        author?: string;
      }[];
    }[];
  };
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  groundingChunks?: GroundingChunk[];
  mode?: ChatMode;
}

export interface LocationData {
  latitude: number;
  longitude: number;
}
