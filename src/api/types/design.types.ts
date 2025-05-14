export interface DesignOptions {
  // Common parameters
  seed: number;
  designType:
    | "interior"
    | "exterior"
    | "style-transfer"
    | "render-enhancer"
    | "virtual-staging";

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
}

// Initial submission response
export interface DesignSubmitResponse extends BaseResponse {
  status: string; // Could be "success" or "error"
  message?: string; // Present in error responses
  id?: string; // Present in success responses
  seed?: number; // Present in success responses
  prompt?: string; // Present in success responses
}

// Status check response
export interface DesignStatusResponse extends BaseResponse {
  status: "starting" | "processing" | "success" | "error";
  message?: string; // Present in error responses
  id?: string;
  generated_images?: string[];
  prompt?: string;
  seed?: number;
}

export type ApiType = "internal" | "external";
