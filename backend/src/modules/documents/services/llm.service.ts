import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../../config/env.config';
import { AppError } from '../../../common/errors/app.error';
import { createModuleLogger } from '../../../utils/logger.factory';
import type { ParsedUserRecord } from '../interfaces/parsed-user.interface';
import { toUserFacingLlmError } from '../utils/llm-error.util';

const logger = createModuleLogger('llm-service');

const SYSTEM_PROMPT = `You are a data extraction assistant. Given raw tabular data from a CSV or Excel file, extract user records.

Return ONLY a valid JSON array. Each object must have:
- nombre (string, required)
- email (string, required, valid email format)
- phone (string, optional)
- age (number, optional, 0-150)
- gender (one of: MALE, FEMALE, OTHER, UNSPECIFIED)

Do not include markdown, explanations, or code fences. Only the JSON array.`;

export class LlmService {
  private readonly modelName: string;

  constructor() {
    this.modelName = env.GOOGLE_AI_MODEL;
  }

  private getClient(): GoogleGenerativeAI {
    if (!env.GOOGLE_AI_API_KEY) {
      throw new AppError(
        'No está configurada la API de Google AI. Define GOOGLE_AI_API_KEY en el backend.',
        503,
        'LLM_NOT_CONFIGURED'
      );
    }

    return new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);
  }

  async extractUsers(rawContent: string): Promise<ParsedUserRecord[]> {
    try {
      const model = this.getClient().getGenerativeModel({ model: this.modelName });
      const result = await model.generateContent([
        { text: SYSTEM_PROMPT },
        { text: `Extract users from this data:\n\n${rawContent.slice(0, 50000)}` },
      ]);

      const text = result.response.text().trim();
      const jsonText = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(jsonText) as unknown;

      if (!Array.isArray(parsed)) {
        throw new Error('La respuesta del modelo no es un arreglo JSON válido');
      }

      const records = parsed.map((item) => this.normalizeRecord(item));

      if (records.some((r) => !r.nombre.trim() || !r.email.trim())) {
        throw new Error('El modelo devolvió registros sin nombre o email');
      }

      return records;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      const userError = toUserFacingLlmError(error, this.modelName);

      logger.failure('Fallo al llamar Google Gemini', {
        cause: error,
        meta: {
          model: this.modelName,
          code: userError.code,
          userMessage: userError.message,
        },
      });

      throw userError;
    }
  }

  private normalizeRecord(item: unknown): ParsedUserRecord {
    const record = item as Record<string, unknown>;
    return {
      nombre: String(record.nombre ?? record.name ?? ''),
      email: String(record.email ?? ''),
      phone: record.phone ? String(record.phone) : undefined,
      age: record.age != null ? Number(record.age) : undefined,
      gender: this.parseGender(record.gender),
    };
  }

  private parseGender(value: unknown): ParsedUserRecord['gender'] {
    const g = String(value ?? '').toUpperCase();
    if (['MALE', 'M', 'MASCULINO', 'HOMBRE'].includes(g)) return 'MALE';
    if (['FEMALE', 'F', 'FEMENINO', 'MUJER'].includes(g)) return 'FEMALE';
    if (['OTHER', 'OTRO'].includes(g)) return 'OTHER';
    return 'UNSPECIFIED';
  }
}

export const llmService = new LlmService();
