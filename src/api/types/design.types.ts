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

interface BaseResponse {
  status: string;
  message?: string;
  data?: any;
  meta?: any;
}

export interface DesignSubmitResponse extends BaseResponse {
  status: string;
  message?: string;
  data?: {
    status: string;
    id: string;
    seed: number;
    prompt: string;
  };
}

export interface DesignStatusResponse extends BaseResponse {
  status: string;
  message: string;
  data: {
    status: "starting" | "processing" | "success" | "error";
    message?: string[] | string;
    seed?: number;
  };
  meta: null;
}

export interface VirtualStagingResponse extends BaseResponse {
  status: string;
  message: string;
  data: {
    status: string;
    message: string;
  };
  meta: null;
}

export type ApiType = "internal" | "external";
