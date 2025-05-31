import { track as vercelTrack } from "@vercel/analytics";

export const trackAuth = {
  login: (method: string = "email") => {
    vercelTrack("Auth:Login", { method });
  },
  register: (method: string = "email") => {
    vercelTrack("Auth:Register", { method });
  },
};

export const trackChat = {
  messageSent: (messageLength: number) => {
    vercelTrack("Chat:MessageSent", { messageLength });
  },
};

export const trackDesign = {
  requestSubmitted: (
    designType:
      | "interior"
      | "exterior"
      | "style-transfer"
      | "render-enhancer"
      | "virtual-staging"
  ) => {
    vercelTrack("Design:RequestSubmitted", { designType });
  },
};
export const track = vercelTrack;
