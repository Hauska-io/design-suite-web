import { internalApi } from "@/lib/axios";
import { ApiError } from "@/api/utils/apiError";
import { DESIGN_ROUTES } from "@/api/routes/designRoutes";
import { DesignOptions, DesignStatusResponse } from "@/api/types/design.types";
import config from "@/config";

class DesignService {
  private validateFileSize(file: File) {
    if (file.size > config.upload.maxFileSize) {
      throw ApiError.badRequest(
        `File size exceeds the limit of ${
          config.upload.maxFileSize / (1024 * 1024)
        }MB`,
        "FILE_TOO_LARGE"
      );
    }
  }

  private validateFileType(file: File) {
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
  }

  /**
   * Submit a design request and get a request ID
   */
  async submitDesignRequest(
    file: File,
    prompt: string,
    options: DesignOptions
  ) {
    try {
      this.validateFileSize(file);
      this.validateFileType(file);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("prompt", prompt);
      formData.append("geometry", options.geometry.toString());
      formData.append("creativity", options.creativity.toString());
      formData.append("dynamic", options.dynamic.toString());
      formData.append("sharpen", options.sharpen.toString());
      formData.append("seed", options.seed.toString());

      console.log("Submitting design request with data:", {
        prompt,
        options,
        fileSize: file.size,
        fileType: file.type,
      });

      console.log("Design routes:", DESIGN_ROUTES.submit(options.designType));

      const data = await internalApi.post(
        DESIGN_ROUTES.submit(options.designType),
        formData
      );

      console.log("Design request response:", data);

      return data;
    } catch (error) {
      console.error("Error submitting design request:", error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to submit design request");
    }
  }

  /**
   * Check the status of a design request
   * Returns:
   * - { status: "starting" }
   * - { status: "processing" }
   * - { status: "success", message: string[], seed: number }
   */
  async checkDesignStatus(requestId: string): Promise<DesignStatusResponse> {
    try {
      if (!requestId) {
        throw ApiError.badRequest(
          "Request ID is required",
          "MISSING_REQUEST_ID"
        );
      }

      const { data } = await internalApi.get<DesignStatusResponse>(
        DESIGN_ROUTES.status(requestId)
      );

      console.log("Design status response:", data);

      return data;
    } catch (error) {
      console.error("Error checking design status:", error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.internal("Failed to check design status");
    }
  }
}

export const designService = new DesignService();
