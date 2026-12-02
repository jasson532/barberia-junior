import appConfig from 'modules/shared/services/config/appConfig';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: readonly LogLevel[] = ['debug', 'info', 'warn', 'error'];

class Logger {
  private level: LogLevel;

  constructor(level: LogLevel) {
    this.level = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return LEVEL_ORDER.indexOf(level) >= LEVEL_ORDER.indexOf(this.level);
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('debug')) console.debug(`[debug] ${message}`, context ?? '');
  }

  info(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('info')) console.info(`[info] ${message}`, context ?? '');
  }

  warn(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('warn')) console.warn(`[warn] ${message}`, context ?? '');
  }

  error(message: string, context?: Record<string, unknown>): void {
    if (this.shouldLog('error')) console.error(`[error] ${message}`, context ?? '');
  }
}

/** Singleton de modulo: una sola instancia para toda la app. */
const logger = new Logger(appConfig.logLevel);

export default logger;
