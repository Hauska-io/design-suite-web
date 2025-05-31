import { useEffect, useState } from "react";

declare global {
  interface Window {
    zE?: any;
    zESettings?: any;
  }
}

export function ZendeskChat() {
  const [, setWidgetReady] = useState(false);
  const [, setLoadError] = useState(false);

  // Effect to initialize Zendesk widget
  useEffect(() => {
    if (window.zE || document.getElementById("ze-snippet")) {
      if (window.zE) setWidgetReady(true);
      return;
    }

    try {
      window.zESettings = {
        webWidget: {
          zIndex: 999,
          position: {
            horizontal: "right",
            vertical: "bottom",
            offsetHorizontal: 20,
            offsetVertical: 20,
          },
          launcher: {
            chatLabel: {
              "*": "Support",
            },
            badge: {
              image: "",
              label: {
                "*": "",
              },
            },
          },
          chat: {
            title: {
              "*": "Support Chat",
            },
            connectOnPageLoad: false,
          },
        },
      };

      const script = document.createElement("script");
      script.id = "ze-snippet";
      script.src =
        "https://static.zdassets.com/ekr/snippet.js?key=c5e532b6-02bb-4fcf-ada4-421d5e80779f";
      script.async = true;

      const loadTimeout = setTimeout(() => {
        if (!window.zE) {
          console.warn("Zendesk failed to load within timeout period");
          setLoadError(true);

          const failedScript = document.getElementById("ze-snippet");
          if (failedScript) {
            document.body.removeChild(failedScript);
          }
        }
      }, 10000);

      script.onerror = () => {
        console.error("Error loading Zendesk widget script");
        setLoadError(true);
        clearTimeout(loadTimeout);

        const failedScript = document.getElementById("ze-snippet");
        if (failedScript) {
          document.body.removeChild(failedScript);
        }
      };

      script.onload = () => {
        clearTimeout(loadTimeout);
        setTimeout(() => {
          if (window.zE) {
            setWidgetReady(true);
            console.log("Zendesk widget loaded successfully");
          }
        }, 2000);
      };

      document.body.appendChild(script);

      return () => {
        clearTimeout(loadTimeout);

        try {
          if (window.zE) {
            try {
              window.zE("webWidget", "hide");
            } catch (e) {
              console.warn("Error hiding Zendesk widget:", e);
            }
          }

          const scriptToRemove = document.getElementById("ze-snippet");
          if (scriptToRemove) {
            document.body.removeChild(scriptToRemove);
          }
        } catch (e) {
          console.error("Error cleaning up Zendesk widget:", e);
        }
      };
    } catch (e) {
      console.error("Error initializing Zendesk widget:", e);
      setLoadError(true);
      return () => {};
    }
  }, []);

  return null;
}
