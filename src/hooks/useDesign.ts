import { useMutation, useQuery } from "@tanstack/react-query";
import { designService } from "@/api/services/design";
import { DesignOptions } from "@/api/types/design.types";

const DESIGN_KEYS = {
  all: ["design"] as const,
  status: (id: string) => [...DESIGN_KEYS.all, "status", id] as const,
};

export const useInteriorDesign = () => {
  return useMutation({
    mutationFn: (options: DesignOptions) => designService.interior(options),
  });
};

export const useExteriorDesign = () => {
  return useMutation({
    mutationFn: (options: DesignOptions) => designService.exterior(options),
  });
};

export const useStyleTransfer = () => {
  return useMutation({
    mutationFn: (options: DesignOptions) =>
      designService.styleTransfer(options),
  });
};

export const useRenderEnhancer = () => {
  return useMutation({
    mutationFn: (options: DesignOptions) =>
      designService.renderEnhancer(options),
  });
};

export const useVirtualStaging = () => {
  return useMutation({
    mutationFn: (options: DesignOptions) =>
      designService.virtualStaging(options),
  });
};

export const useDesignStatus = (id: string, enabled = true) => {
  return useQuery({
    queryKey: DESIGN_KEYS.status(id),
    queryFn: () => designService.status(id),
    enabled: !!id && enabled,
    refetchInterval: 2000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};
