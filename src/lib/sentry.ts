import * as Sentry from "@sentry/react";

export const captureException = (
  error: unknown,
  context?: Record<string, any>
) => {
  Sentry.captureException(error, {
    contexts: context ? { additionalContext: context } : undefined,
  });
};

export const captureMessage = (
  message: string,
  level: Sentry.SeverityLevel = "info",
  context?: Record<string, any>
) => {
  Sentry.captureMessage(message, {
    level,
    contexts: context ? { additionalContext: context } : undefined,
  });
};

export const setUser = (user: {
  id?: string;
  email?: string;
  username?: string;
}) => {
  Sentry.setUser(user);
};

export const clearUser = () => {
  Sentry.setUser(null);
};

export const setTag = (key: string, value: string) => {
  Sentry.setTag(key, value);
};

export const addBreadcrumb = (breadcrumb: Sentry.Breadcrumb) => {
  Sentry.addBreadcrumb(breadcrumb);
};

export const withMonitoring = async <T>(
  name: string,
  operation: () => Promise<T>,
  data?: Record<string, any>
): Promise<T> => {
  const startTime = performance.now();
  try {
    Sentry.addBreadcrumb({
      category: "performance",
      message: `Starting ${name}`,
      level: "info",
      data,
    });

    const result = await operation();

    const duration = performance.now() - startTime;
    Sentry.addBreadcrumb({
      category: "performance",
      message: `Completed ${name}`,
      level: "info",
      data: { ...data, durationMs: Math.round(duration) },
    });

    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    Sentry.captureException(error, {
      tags: { operation: name },
      extra: { ...data, durationMs: Math.round(duration) },
    });
    throw error;
  }
};

export default {
  captureException,
  captureMessage,
  setUser,
  clearUser,
  setTag,
  addBreadcrumb,
  withMonitoring,
};
