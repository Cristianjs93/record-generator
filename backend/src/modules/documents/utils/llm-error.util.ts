import { AppError } from '../../../common/errors/app.error';

function extractRetrySeconds(raw: string): number | null {
  const retryIn = raw.match(/retry in ([\d.]+)s/i);
  if (retryIn) return Math.ceil(parseFloat(retryIn[1]));

  const retryDelay = raw.match(/"retryDelay":\s*"(\d+)s"/i);
  if (retryDelay) return Number(retryDelay[1]);

  return null;
}

export function toUserFacingLlmError(error: unknown, modelName: string): AppError {
  const raw = error instanceof Error ? error.message : String(error);

  if (
    raw.includes('429') ||
    raw.includes('Too Many Requests') ||
    raw.toLowerCase().includes('quota') ||
    raw.includes('RESOURCE_EXHAUSTED')
  ) {
    const retrySeconds = extractRetrySeconds(raw);
    const retryHint = retrySeconds
      ? ` Puedes reintentar en aproximadamente ${retrySeconds} segundos.`
      : '';

    return new AppError(
      `Se agotó la cuota del plan gratuito de Google Gemini para el modelo "${modelName}".${retryHint} ` +
        'Revisa tu uso en Google AI Studio, habilita facturación si es necesario, o cambia GOOGLE_AI_MODEL ' +
        '(por ejemplo: gemini-1.5-flash).',
      429,
      'LLM_QUOTA_EXCEEDED'
    );
  }

  if (raw.includes('403') || raw.toLowerCase().includes('api key')) {
    return new AppError(
      'La API key de Google AI no es válida o no tiene permisos. Revisa GOOGLE_AI_API_KEY en el backend.',
      403,
      'LLM_AUTH_ERROR'
    );
  }

  if (raw.includes('404') || raw.toLowerCase().includes('not found')) {
    return new AppError(
      `El modelo "${modelName}" no está disponible para tu proyecto. Prueba otro valor en GOOGLE_AI_MODEL.`,
      404,
      'LLM_MODEL_NOT_FOUND'
    );
  }

  const shortDetail = raw.length > 180 ? `${raw.slice(0, 180)}…` : raw;

  return new AppError(
    `No se pudo extraer usuarios del documento: ${shortDetail}`,
    500,
    'LLM_EXTRACTION_ERROR'
  );
}
