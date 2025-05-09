import { useEffect, useState } from "react";

interface ZendeskChatProps {
  position?: "left" | "right";
  offsetBottom?: number;
  offsetSide?: number;
  theme?: "light" | "dark" | "auto";
  primaryColor?: string;
}

declare global {
  interface Window {
    zE?: any;
    zESettings?: any;
  }
}

export function ZendeskChat({
  position = "left", // Default to left since your AI chatbot is on the right
  offsetBottom = 20,
  offsetSide = 20,
  theme = "auto",
  primaryColor = "#3B82F6", // Default to blue color that matches your app's theme
}: ZendeskChatProps) {
  const [widgetReady, setWidgetReady] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Effect to initialize Zendesk widget
  useEffect(() => {
    // Prevent multiple instances
    if (window.zE || document.getElementById("ze-snippet")) {
      // Already loaded or loading
      if (window.zE) setWidgetReady(true);
      return;
    }

    try {
      // Set zESettings before loading the script
      window.zESettings = {
        webWidget: {
          position: {
            horizontal: position,
            vertical: "bottom",
            offsetHorizontal: offsetSide,
            offsetVertical: offsetBottom,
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
          color: {
            theme: primaryColor,
          },
        },
      };

      // Create the script element with error handling
      const script = document.createElement("script");
      script.id = "ze-snippet";
      script.src =
        "https://static.zdassets.com/ekr/snippet.js?key=c5e532b6-02bb-4fcf-ada4-421d5e80779f";
      script.async = true;

      // Set timeout to prevent blocking page if script doesn't load
      const loadTimeout = setTimeout(() => {
        if (!window.zE) {
          console.warn("Zendesk failed to load within timeout period");
          setLoadError(true);

          // Try to remove the script
          const failedScript = document.getElementById("ze-snippet");
          if (failedScript) {
            document.body.removeChild(failedScript);
          }
        }
      }, 10000); // 10 second timeout

      // Add error handling to the script
      script.onerror = () => {
        console.error("Error loading Zendesk widget script");
        setLoadError(true);
        clearTimeout(loadTimeout);

        // Clean up the failed script
        const failedScript = document.getElementById("ze-snippet");
        if (failedScript) {
          document.body.removeChild(failedScript);
        }
      };

      // Add load handler
      script.onload = () => {
        clearTimeout(loadTimeout);
        // Wait a bit for zE to be fully initialized
        setTimeout(() => {
          if (window.zE) {
            setWidgetReady(true);
            console.log("Zendesk widget loaded successfully");
          }
        }, 2000);
      };

      // Add script to body
      document.body.appendChild(script);

      // Cleanup on unmount
      return () => {
        clearTimeout(loadTimeout);

        try {
          // Clean up Zendesk widget if possible
          if (window.zE) {
            try {
              window.zE("webWidget", "hide");
            } catch (e) {
              console.warn("Error hiding Zendesk widget:", e);
            }
          }

          // Only remove the script if we created it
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
      return () => {}; // Return empty cleanup function if initialization failed
    }
  }, []); // Only run once on component mount

  // Update Zendesk settings when props change
  useEffect(() => {
    if (widgetReady && window.zE && !loadError) {
      try {
        window.zE("webWidget", "updateSettings", {
          webWidget: {
            position: {
              horizontal: position,
              vertical: "bottom",
              offsetHorizontal: offsetSide,
              offsetVertical: offsetBottom,
            },
            color: {
              theme: primaryColor,
            },
          },
        });
      } catch (e) {
        console.error("Error updating Zendesk widget position:", e);
      }
    }
  }, [
    widgetReady,
    position,
    offsetBottom,
    offsetSide,
    primaryColor,
    loadError,
  ]);

  // Set theme when widget is ready or theme changes
  useEffect(() => {
    if (widgetReady && window.zE && !loadError) {
      try {
        const isDarkMode =
          theme === "auto"
            ? document.documentElement.classList.contains("dark") ||
              window.matchMedia("(prefers-color-scheme: dark)").matches
            : theme === "dark";

        window.zE("webWidget", "updateSettings", {
          webWidget: {
            color: {
              theme: primaryColor,
              launcher: primaryColor,
              launcherText: "#FFFFFF",
              button: primaryColor,
              header: primaryColor,
              articleLinks: primaryColor,
              articleText: isDarkMode ? "#FFFFFF" : "#000000",
              background: isDarkMode ? "#1F2937" : "#FFFFFF",
              contactText: isDarkMode ? "#FFFFFF" : "#000000",
            },
          },
        });
      } catch (e) {
        console.error("Error updating Zendesk widget theme:", e);
      }
    }
  }, [widgetReady, theme, primaryColor, loadError]);

  return null; // This component doesn't render anything visible
}
