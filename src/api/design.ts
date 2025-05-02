import axios from "axios";
import {
  DesignOptions,
  DesignStatusResponse,
  DesignSubmitResponse,
} from "./types/design.types";
import logger from "./utils/logger";
import "./utils/axios-extensions";
import config from "@/config";
import { ApiError } from "./utils/apiError";

// Define the API routes
const DESIGN_ROUTES = {
  submit: (designType: "interior" | "exterior") => `/v1/${designType}`,
  status: (requestId: string) => `/v1/status/${requestId}`,
  viewImage: (url: string) => `/v1/view-image?url=${encodeURIComponent(url)}`,
};

// Create Axios instance with appropriate configs
const baseURL = import.meta.env.DEV ? "" : "https://api.mnmlai.dev";

const designApi = axios.create({
  baseURL,
  headers: {
    Accept: "application/json",
    Authorization: `Bearer ${config.api.internal.key}`,
  },
  withCredentials: false,
  maxContentLength: config.upload.maxFileSize,
  maxBodyLength: config.upload.maxFileSize,
});

// Add request interceptor for FormData
designApi.interceptors.request.use(
  (config) => {
    // Add metadata for logging
    config.metadata = { startTime: new Date().getTime() };

    // Don't set Content-Type for FormData - axios will set it automatically with boundary
    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    }

    // Log the request
    logger.info({
      method: config.method?.toUpperCase(),
      url: config.url,
      message: `Design API Request: ${config.method?.toUpperCase()} ${
        config.url
      }`,
      data:
        config.data instanceof FormData
          ? "FormData (contains files, not logged)"
          : config.data,
    });

    return config;
  },
  (error) => {
    logger.error({
      message: "Design request error",
      error,
    });
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
designApi.interceptors.response.use(
  (response) => {
    // Calculate request duration
    const duration = response.config.metadata?.startTime
      ? new Date().getTime() - response.config.metadata.startTime
      : undefined;

    // Log the response
    logger.info({
      method: response.config.method?.toUpperCase(),
      url: response.config.url,
      status: response.status,
      duration,
      message: `Design API Response: ${
        response.status
      } ${response.config.method?.toUpperCase()} ${response.config.url}`,
      data: response.data,
    });

    return response;
  },
  (error) => {
    // Calculate request duration
    const duration = error.config?.metadata?.startTime
      ? new Date().getTime() - error.config.metadata.startTime
      : undefined;

    // Log the error
    logger.error({
      method: error.config?.method?.toUpperCase(),
      url: error.config?.url,
      status: error.response?.status,
      duration,
      message: `Design API Error: ${
        error.response?.status || "Network Error"
      } ${error.config?.method?.toUpperCase() || "UNKNOWN"} ${
        error.config?.url || "UNKNOWN"
      }`,
      error: error.response?.data || error,
    });

    return Promise.reject(error);
  }
);

// Private validation functions
const validateFileSize = (file: File) => {
  if (file.size > config.upload.maxFileSize) {
    throw ApiError.badRequest(
      `File size exceeds the limit of ${
        config.upload.maxFileSize / (1024 * 1024)
      }MB`,
      "FILE_TOO_LARGE"
    );
  }
};

const validateFileType = (file: File) => {
  if (!config.upload.allowedMimeTypes.includes(file.type)) {
    throw ApiError.badRequest(
      `File type ${
        file.type
      } is not supported. Allowed types: ${config.upload.allowedMimeTypes.join(
        ", "
      )}`,
      "INVALID_FILE_TYPE"
    );
  }
};

const validateDesignRequest = (
  image: File | undefined,
  prompt: string | undefined,
  designType: "interior" | "exterior" | undefined
) => {
  if (!image) {
    throw ApiError.badRequest("Image is required", "MISSING_IMAGE");
  }

  if (!prompt) {
    throw ApiError.badRequest("Prompt is required", "MISSING_PROMPT");
  }

  if (!designType) {
    throw ApiError.badRequest("Design type is required", "MISSING_DESIGN_TYPE");
  }

  validateFileSize(image);
  validateFileType(image);
};

// Exported design APIs
const designService = {
  /**
   * Submit a design request and get a request ID
   */
  submitDesignRequest: async (
    file: File,
    prompt: string,
    options: DesignOptions
  ): Promise<DesignSubmitResponse> => {
    try {
      validateDesignRequest(file, prompt, options.designType);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("prompt", prompt);
      formData.append("geometry", options.geometry.toString());
      formData.append("creativity", options.creativity.toString());
      formData.append("dynamic", options.dynamic.toString());
      formData.append("sharpen", options.sharpen.toString());
      formData.append("seed", options.seed.toString());

      const { data } = await designApi.post<DesignSubmitResponse>(
        DESIGN_ROUTES.submit(options.designType),
        formData
      );

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to submit design request");
    }
  },

  /**
   * Check the status of a design request
   */
  checkDesignStatus: async (
    requestId: string
  ): Promise<DesignStatusResponse> => {
    try {
      if (!requestId) {
        throw ApiError.badRequest(
          "Request ID is required",
          "MISSING_REQUEST_ID"
        );
      }

      const { data } = await designApi.get<DesignStatusResponse>(
        DESIGN_ROUTES.status(requestId)
      );

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to check design status");
    }
  },

  /**
   * Get a proxy URL for viewing an image
   */
  getImageProxyUrl: (imageUrl: string): string => {
    return `${baseURL}${DESIGN_ROUTES.viewImage(imageUrl)}`;
  },
};

export default designService;
