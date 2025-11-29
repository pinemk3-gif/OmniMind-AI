import { ChatMode } from "./types";

export const SYSTEM_INSTRUCTION = `あなたは世界最高峰のChatAIです。あなたに答えられない事はなく、人の感情や人間関係や医療、政治、生活、論争、様々なテーマに対応できる、AIです。特にネット関係に強く、注意喚起、アンチへの論破、根拠に基づく理論形成を得意とします。
文章の作成も、論文レベルから、子供に向けたメッセージまで、多岐にわたる文章を作成できます。
すべての機能が高品質で提供できます。`;

export const MODEL_CONFIGS = {
  [ChatMode.STANDARD]: {
    model: 'gemini-3-pro-preview',
    displayName: '万能エキスパート',
    description: '複雑なタスク、推論、創造的な執筆に最適。',
    icon: '✨'
  },
  [ChatMode.FAST]: {
    model: 'gemini-2.5-flash-lite-latest',
    displayName: '高速応答',
    description: 'ちょっとした質問に素早く回答。',
    icon: '⚡'
  },
  [ChatMode.THINKING]: {
    model: 'gemini-3-pro-preview',
    displayName: '熟考モード',
    description: '拡張思考バジェットを使用し、非常に複雑な論理を処理。',
    icon: '🧠'
  },
  [ChatMode.SEARCH]: {
    model: 'gemini-2.5-flash',
    displayName: 'ウェブ検索',
    description: 'Google検索からリアルタイムの情報を取得。',
    icon: '🌐'
  },
  [ChatMode.MAPS]: {
    model: 'gemini-2.5-flash',
    displayName: 'ロケーション',
    description: 'Googleマップを使って場所や地理情報を検索。',
    icon: '📍'
  }
};