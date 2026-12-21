import { GoogleGenAI } from '@google/genai';

export interface AiGenerateRequest {
  systemInstruction: string;
  input: string;
}

export interface AiGenerateResult {
  text: string;
  model: string;
}

export interface AiClient {
  readonly model: string;
  generate: (request: AiGenerateRequest) => Promise<AiGenerateResult>;
}

export function createGeminiAiClient(apiKey: string, model: string): AiClient {
  const client = new GoogleGenAI({ apiKey });

  return {
    model,
    async generate(request) {
      const interaction = await client.interactions.create({
        model,
        system_instruction: request.systemInstruction,
        input: request.input,
        store: false,
      });
      return {
        text: interaction.output_text ?? '',
        model,
      };
    },
  };
}
