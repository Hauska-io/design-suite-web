import { designService } from "@/api/services/designService";
import { ApiError } from "@/api/utils/apiError";
import { DesignOptions } from "@/api/types/design.types";
import config from "@/config";

class DesignController {
  private validateDesignRequest(
    image: File | undefined,
    prompt: string | undefined,
    designType: "interior" | "exterior" | undefined
  ) {
    if (!image) {
      throw ApiError.badRequest("Image is required", "MISSING_IMAGE");
    }

    if (!prompt) {
      throw ApiError.badRequest("Prompt is required", "MISSING_PROMPT");
    }

    if (!designType) {
      throw ApiError.badRequest(
        "Design type is required",
        "MISSING_DESIGN_TYPE"
      );
    }

    if (image.size > config.upload.maxFileSize) {
      throw ApiError.badRequest(
        `File size exceeds the limit of ${
          config.upload.maxFileSize / (1024 * 1024)
        }MB`,
        "FILE_TOO_LARGE"
      );
    }

    if (!config.upload.allowedMimeTypes.includes(image.type)) {
      throw ApiError.badRequest(
        `File type ${
          image.type
        } is not supported. Allowed types: ${config.upload.allowedMimeTypes.join(
          ", "
        )}`,
        "INVALID_FILE_TYPE"
      );
    }
  }

  async submitDesignRequest(
    image: File,
    prompt: string,
    options: DesignOptions
  ) {
    try {
      this.validateDesignRequest(image, prompt, options.designType);
      return await designService.submitDesignRequest(image, prompt, options);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to submit design request");
    }
  }

  async checkDesignStatus(requestId: string) {
    try {
      if (!requestId) {
        throw ApiError.badRequest(
          "Request ID is required",
          "MISSING_REQUEST_ID"
        );
      }
      return await designService.checkDesignStatus(requestId);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to check design status");
    }
  }
}

export const designController = new DesignController();
