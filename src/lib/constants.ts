export const joyrideSteps: any = [
  {
    target: "body",
    content:
      "Welcome to Hauska! This brief tour will guide you through the key features of your workspace.",
    placement: "center",
    disableBeacon: true,
  },
  {
    target: ".header-buttons",
    content:
      "Use the header controls to personalize your experience: toggle between light and dark mode, replay this tour, access the user guide, or securely log out of your account.",
  },
  {
    target: ".upload-image",
    content:
      "Begin by uploading an image of the space. You may drag and drop a file into this field or click to select one from your device.",
  },
  {
    target: ".design-prompt",
    content:
      "Provide a brief description of your design vision. This prompt will guide the AI in generating tailored results based on your input.",
  },
  {
    target: ".design-type",
    content:
      "Select the appropriate design category. Choose 'Interior Design' for indoor spaces or 'Exterior Design' for outdoor environments.",
  },
  {
    target: ".custom-settings",
    content:
      "Adjust the available parameters to customize your design output. These settings allow you to fine-tune elements such as sharpness and AI creativity.",
  },
  {
    target: ".design-button",
    content:
      "Once all inputs are set, click here to initiate the AI design process and generate your transformed concept.",
  },
  {
    target: ".result-card",
    content:
      "Here you can view the AI-generated design based on your inputs. Review the outcome, compare with the original, and download or refine as needed.",
  },
  {
    target: "#chat-widget",
    content:
      "Need assistance with your designs? Our AI assistant, powered by Perplexity, is available below to help.",
    styles: {
      spotlight: {
        borderRadius: "50%",
      },
    },
  },
  {
    target: "#launcher",
    content:
      "For additional support and help, you can access our Zendesk help center using this widget.",
    styles: {
      spotlight: {
        visibility: "hidden",
      },
    },
    disableBeacon: true,
    hideFooter: false,
  },
];
