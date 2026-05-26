import { env } from '../config/env.config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  module: string;
  message: string;
  timestamp: string;
  meta?: Record<string, unknown>;
}

function serializeCause(cause: unknown): string {
  if (cause instanceof Error) {
    return cause.stack ?? cause.message;
  }
  if (typeof cause === 'string') {
    return cause;
  }
  try {
    return JSON.stringify(cause, null, 2);
  } catch {
    return String(cause);
  }
}

function formatJsonLog(entry: LogEntry): string {
  return JSON.stringify(entry);
}

function formatPrettyError(module: string, message: string, meta?: Record<string, unknown>): string {
  const lines = [
    '',
    '─'.repeat(72),
    `[ERROR] ${module} — ${message}`,
  ];

  if (meta) {
    for (const [key, value] of Object.entries(meta)) {
      if (key === 'cause') continue;
      lines.push(`  ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    }

    if ('cause' in meta && meta.cause !== undefined) {
      lines.push('  cause:');
      for (const line of serializeCause(meta.cause).split('\n')) {
        lines.push(`    ${line}`);
      }
    }
  }

  lines.push('─'.repeat(72), '');
  return lines.join('\n');
}

export interface ModuleLogger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
  /** Error visible en consola con causa completa (ideal para fallos de APIs externas). */
  failure(message: string, options?: { cause?: unknown; meta?: Record<string, unknown> }): void;
}

export function createModuleLogger(module: string): ModuleLogger {
  const log = (level: LogLevel, message: string, meta?: Record<string, unknown>): void => {
    if (env.NODE_ENV === 'test') return;

    const entry: LogEntry = {
      level,
      module,
      message,
      timestamp: new Date().toISOString(),
      meta,
    };

    const output = formatJsonLog(entry);
    switch (level) {
      case 'error':
        console.error(output);
        break;
      case 'warn':
        console.warn(output);
        break;
      default:
        console.log(output);
    }
  };

  return {
    debug: (message, meta) => log('debug', message, meta),
    info: (message, meta) => log('info', message, meta),
    warn: (message, meta) => log('warn', message, meta),
    error: (message, meta) => log('error', message, meta),
    failure: (message, options) => {
      if (env.NODE_ENV === 'test') return;

      const pretty = formatPrettyError(module, message, {
        ...options?.meta,
        cause: options?.cause,
      });
      console.error(pretty);

      log('error', message, {
        ...options?.meta,
        cause: options?.cause instanceof Error ? options.cause.message : options?.cause,
      });
    },
  };
}
