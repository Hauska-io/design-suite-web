import { inject } from "@vercel/analytics";

// Initialize Vercel analytics
inject();

type LogLevel = "info" | "error" | "warn" | "debug";

export interface LogParams {
  method?: string;
  url?: string;
  status?: number;
  duration?: number;
  error?: Error | unknown;
  data?: unknown;
  message?: string;
}

interface LogData {
  timestamp: string;
  level: LogLevel;
  message: string;
  method?: string;
  url?: string;
  status?: number;
  duration?: string;
  data?: unknown;
  error?: string;
}

export const logger = {
  log: (level: LogLevel, params: LogParams) => {
    const timestamp = new Date().toISOString();
    const { method, url, status, duration, error, data, message } = params;

    // Format the log message
    const logData: LogData = {
      timestamp,
      level,
      message: message || `API ${method} request to ${url}`,
    };

    // Add optional properties if they exist
    if (method) logData.method = method;
    if (url) logData.url = url;
    if (status) logData.status = status;
    if (duration) logData.duration = `${duration}ms`;
    if (data) logData.data = data;
    if (error)
      logData.error = error instanceof Error ? error.message : String(error);

    // Log to console during development
    if (import.meta.env.DEV) {
      console[level](JSON.stringify(logData, null, 2));
    }

    // In production, these logs will be captured by Vercel automatically
    // when properly structured in the console output
    console[level](JSON.stringify(logData));
  },

  info: (params: LogParams) => logger.log("info", params),
  error: (params: LogParams) => logger.log("error", params),
  warn: (params: LogParams) => logger.log("warn", params),
  debug: (params: LogParams) => logger.log("debug", params),
};

export default logger;
