export const DESIGN_ROUTES = {
  submit: (designType: "interior" | "exterior") => `/v1/${designType}`,
  status: (requestId: string) => `/v1/status/${requestId}`,
  viewImage: (url: string) => `/v1/view-image?url=${encodeURIComponent(url)}`,
};

export const PROXY_ROUTES = {
  submit: "/design/submit",
  status: "/design/status",
  viewImage: "/design/view-image",
};
