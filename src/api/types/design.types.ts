export interface DesignOptions {
  geometry: number;
  creativity: number;
  dynamic: number;
  sharpen: number;
  seed: number;
  designType: "interior" | "exterior";
}

// Initial submission response
export interface DesignSubmitResponse {
  status: "success";
  id: string;
  seed: number;
  prompt: string;
}

// Status check response - can be in different states
export interface DesignStatusStartingResponse {
  status: "starting";
}

export interface DesignStatusProcessingResponse {
  status: "processing";
}

export interface DesignStatusSuccessResponse {
  status: "success";
  message: string[];
  seed: number;
}

// Union type for all possible status responses
export type DesignStatusResponse =
  | DesignStatusStartingResponse
  | DesignStatusProcessingResponse
  | DesignStatusSuccessResponse;

export type ApiType = "internal" | "external";
