const LOG_LEVELS = ['error', 'warn', 'info', 'debug'] as const;

function timestamp(): string {
  return new Date().toISOString();
}

export const logger = {
  error(message: string, ...args: unknown[]): void {
    console.error(`[${timestamp()}] ERROR: ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]): void {
    console.warn(`[${timestamp()}] WARN: ${message}`, ...args);
  },

  info(message: string, ...args: unknown[]): void {
    console.info(`[${timestamp()}] INFO: ${message}`, ...args);
  },

  debug(message: string, ...args: unknown[]): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[${timestamp()}] DEBUG: ${message}`, ...args);
    }
  },
};
