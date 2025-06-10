import {
  DesignOptions,
  DesignSubmitResponse,
  DesignStatusResponse,
  VirtualStagingResponse,
} from "../types/design.types";
import { designApiClient } from "../client";
import * as sentryUtils from "../../lib/sentry";

export const designService = {
  async interior(options: DesignOptions): Promise<DesignSubmitResponse> {
    sentryUtils.addBreadcrumb({
      category: "design",
      message: "Process interior design attempt",
      level: "info",
      data: { options },
    });

    return sentryUtils.withMonitoring("design.interior", async () => {
      const formData = new FormData();

      if (options.imageFile) {
        formData.append("image", options.imageFile);
      }

      if (options.seed) formData.append("seed", options.seed.toString());
      if (options.prompt) formData.append("prompt", options.prompt);
      if (options.imageType) formData.append("imageType", options.imageType);
      if (options.scenario) formData.append("scenario", options.scenario);
      if (options.geometry_input !== undefined)
        formData.append("geometry_input", options.geometry_input.toString());
      if (options.styles) formData.append("styles", options.styles);
      if (options.renderspeed)
        formData.append("renderspeed", options.renderspeed);
      if (options.negative_prompt)
        formData.append("negative_prompt", options.negative_prompt);

      const response = await designApiClient.post<DesignSubmitResponse>(
        "/design/interior",
        formData
      );
      return response.data;
    });
  },

  async exterior(options: DesignOptions): Promise<DesignSubmitResponse> {
    sentryUtils.addBreadcrumb({
      category: "design",
      message: "Process exterior design attempt",
      level: "info",
      data: { options },
    });

    return sentryUtils.withMonitoring("design.exterior", async () => {
      const formData = new FormData();

      if (options.imageFile) {
        formData.append("image", options.imageFile);
      }

      if (options.seed) formData.append("seed", options.seed.toString());
      if (options.prompt) formData.append("prompt", options.prompt);
      if (options.imageType) formData.append("imageType", options.imageType);
      if (options.scenario) formData.append("scenario", options.scenario);
      if (options.geometry_input !== undefined)
        formData.append("geometry_input", options.geometry_input.toString());
      if (options.styles) formData.append("styles", options.styles);
      if (options.renderspeed)
        formData.append("renderspeed", options.renderspeed);
      if (options.negative_prompt)
        formData.append("negative_prompt", options.negative_prompt);

      const response = await designApiClient.post<DesignSubmitResponse>(
        "/design/exterior",
        formData
      );
      return response.data;
    });
  },

  async styleTransfer(options: DesignOptions): Promise<DesignSubmitResponse> {
    sentryUtils.addBreadcrumb({
      category: "design",
      message: "Process style transfer attempt",
      level: "info",
      data: { options },
    });

    return sentryUtils.withMonitoring("design.styleTransfer", async () => {
      const formData = new FormData();

      if (options.imageFile) {
        formData.append("image", options.imageFile);
      }

      if (options.referenceImage) {
        formData.append("reference_image", options.referenceImage);
      }

      if (options.seed) formData.append("seed", options.seed.toString());
      if (options.prompt) formData.append("prompt", options.prompt);
      if (options.structure !== undefined)
        formData.append("structure", options.structure.toString());
      if (options.style) formData.append("style", options.style);
      if (options.refimgweight !== undefined)
        formData.append("refimgweight", options.refimgweight.toString());
      if (options.negative_prompt)
        formData.append("negative_prompt", options.negative_prompt);

      const response = await designApiClient.post<DesignSubmitResponse>(
        "/design/style-transfer",
        formData
      );
      return response.data;
    });
  },

  async renderEnhancer(options: DesignOptions): Promise<DesignSubmitResponse> {
    sentryUtils.addBreadcrumb({
      category: "design",
      message: "Process render enhancer attempt",
      level: "info",
      data: { options },
    });

    return sentryUtils.withMonitoring("design.renderEnhancer", async () => {
      const formData = new FormData();

      if (options.imageFile) {
        formData.append("image", options.imageFile);
      }

      // if (options.seed) formData.append("seed", options.seed.toString());
      if (options.prompt) formData.append("prompt", options.prompt);

      // Render Enhancer specific parameters with default values
      if (options.geometry !== undefined)
        formData.append("geometry", options.geometry.toString());
      if (options.creativity !== undefined)
        formData.append("creativity", options.creativity.toString());
      if (options.dynamic !== undefined)
        formData.append("dynamic", options.dynamic.toString());
      if (options.sharpen !== undefined)
        formData.append("sharpen", options.sharpen.toString());

      if (options.negative_prompt)
        formData.append("negative_prompt", options.negative_prompt);

      const response = await designApiClient.post<DesignSubmitResponse>(
        "/design/render-enhancer",
        formData
      );
      return response.data;
    });
  },

  async virtualStaging(
    options: DesignOptions
  ): Promise<VirtualStagingResponse> {
    sentryUtils.addBreadcrumb({
      category: "design",
      message: "Process virtual staging attempt",
      level: "info",
      data: { options },
    });

    return sentryUtils.withMonitoring("design.virtualStaging", async () => {
      const formData = new FormData();

      // Required parameter
      if (options.imageFile) {
        formData.append("image", options.imageFile);
      }

      // Optional parameters
      if (options.referenceImage)
        formData.append("reference_image", options.referenceImage);
      if (options.prompt) formData.append("prompt", options.prompt);
      if (options.roomtype) formData.append("roomtype", options.roomtype);
      if (options.roomstyle) formData.append("roomstyle", options.roomstyle);
      if (options.scenario) formData.append("scenario", options.scenario);
      if (options.seed) formData.append("seed", options.seed.toString());

      const response = await designApiClient.post<VirtualStagingResponse>(
        "/design/virtual-staging",
        formData
      );
      return response.data;
    });
  },

  async status(id: string): Promise<DesignStatusResponse> {
    const response = await designApiClient.get<DesignStatusResponse>(
      `/design/status/${id}`
    );
    return response.data;
  },
};
