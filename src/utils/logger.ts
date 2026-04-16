// =============================================================================
// Logger Utility - Factory Pattern
// Creates module-scoped logger instances with consistent formatting
// =============================================================================

interface Logger {
  info: (message: string, ...args: unknown[]) => void;
  warn: (message: string, ...args: unknown[]) => void;
  error: (message: string, ...args: unknown[]) => void;
  debug: (message: string, ...args: unknown[]) => void;
}

const isDev = import.meta.env.DEV;

/**
 * Factory function to create a module-scoped logger.
 * Usage: const logger = createLogger("AuthContext");
 */
export function createLogger(moduleName: string): Logger {
  const prefix = `[${moduleName}]`;

  return {
    info: (message: string, ...args: unknown[]) => {
      console.info(`${prefix} ${message}`, ...args);
    },
    warn: (message: string, ...args: unknown[]) => {
      console.warn(`${prefix} ${message}`, ...args);
    },
    error: (message: string, ...args: unknown[]) => {
      console.error(`${prefix} ${message}`, ...args);
    },
    debug: (message: string, ...args: unknown[]) => {
      if (isDev) {
        console.debug(`${prefix} ${message}`, ...args);
      }
    },
  };
}
