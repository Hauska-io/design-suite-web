import { createRoot } from "react-dom/client";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import { Analytics } from "@vercel/analytics/react";
import App from "./App.tsx";
import "./index.css";
import { ChatProvider } from "./lib/contexts/ChatContext.tsx";
// import * as Sentry from "@sentry/react";
// import ErrorFallback from "./components/ErrorFallback";

// Sentry.init({
//   dsn: import.meta.env.VITE_SENTRY_DSN,
//   integrations: [
//     Sentry.browserTracingIntegration(),
//     Sentry.replayIntegration({
//       maskAllText: false,
//       blockAllMedia: false,
//     }),
//   ],
//   tracesSampleRate: 1.0,
//   replaysSessionSampleRate: 0.1,
//   replaysOnErrorSampleRate: 1.0,
//   environment: import.meta.env.MODE,
// });

createRoot(document.getElementById("root")!).render(
  // <Sentry.ErrorBoundary fallback={ErrorFallback} showDialog>
  <TooltipProvider delayDuration={200}>
    <ChatProvider>
      <App />
      <Analytics />
    </ChatProvider>
  </TooltipProvider>
  // </Sentry.ErrorBoundary>
);
