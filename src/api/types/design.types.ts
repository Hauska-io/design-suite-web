export interface DesignOptions {
  // Common parameters
  seed: number;
  designType:
    | "interior"
    | "exterior"
    | "style-transfer"
    | "render-enhancer"
    | "virtual-staging";

  // File uploads
  imageFile?: File;
  prompt?: string;

  // Render Enhancer parameters - optional based on design type
  geometry?: number;
  creativity?: number;
  dynamic?: number;
  sharpen?: number;

  // Style Transfer specific parameters
  referenceImage?: File;
  structure?: number;
  style?: string;
  refimgweight?: number;

  // Optional parameters for all types
  imageType?: string;
  scenario?: string;
  geometry_input?: number;
  styles?: string;
  renderspeed?: string;
  negative_prompt?: string;

  // Virtual Staging specific parameters
  roomtype?: string;
  roomstyle?: string;
}

// Response interfaces with common error properties
interface BaseResponse {
  status: string;
  message?: string;
  data?: any;
  meta?: any;
}

// Initial submission response
export interface DesignSubmitResponse extends BaseResponse {
  status: string; // Could be "success" or "error"
  message?: string; // Present in error responses
  data?: {
    status: string;
    id: string;
    seed: number;
    prompt: string;
  };
}

// Status check response
export interface DesignStatusResponse extends BaseResponse {
  status: string; // "success" or "error"
  message: string; // "Status retrieved successfully"
  data: {
    status: "starting" | "processing" | "success" | "error";
    message?: string[] | string; // URLs of generated images when status is "success"
    seed?: number;
  };
  meta: null;
}

export type ApiType = "internal" | "external";
