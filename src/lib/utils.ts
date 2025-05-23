import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// File type icon mapping utility
export const getFileIcon = (fileName: string, fileType?: string): string => {
  // Get file extension from filename
  const extension = fileName.split(".").pop()?.toLowerCase() || "";

  // MIME type to icon mapping
  const mimeTypeMap: Record<string, string> = {
    // Images
    "image/jpeg": "/icons/JPG.svg",
    "image/jpg": "/icons/JPG.svg",
    "image/png": "/icons/PNG.svg",
    "image/gif": "/icons/GIFF.svg",
    "image/bmp": "/icons/BMP.svg",
    "image/svg+xml": "/icons/SVG.svg",
    "image/tiff": "/icons/TIFF.svg",
    "image/raw": "/icons/RAW.svg",

    // Documents
    "application/pdf": "/icons/PDF.svg",
    "application/msword": "/icons/DOC.svg",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      "/icons/DOCX.svg",
    "application/vnd.ms-powerpoint": "/icons/PPT.svg",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      "/icons/PPT.svg",
    "text/plain": "/icons/TXT.svg",
    "text/csv": "/icons/CSV.svg",
    "text/html": "/icons/HTML.svg",
    "text/xml": "/icons/XML.svg",
    "application/xml": "/icons/XML.svg",
    "application/json": "/icons/TXT.svg", // Use TXT icon for JSON files

    // Archives
    "application/zip": "/icons/ZIP.svg",
    "application/x-rar-compressed": "/icons/RAR.svg",

    // Adobe
    "application/postscript": "/icons/PS.svg",
    "application/illustrator": "/icons/AI.svg",
    "image/vnd.adobe.photoshop": "/icons/PSD.svg",
  };

  // Extension to icon mapping (fallback)
  const extensionMap: Record<string, string> = {
    // Images
    jpg: "/icons/JPG.svg",
    jpeg: "/icons/JPG.svg",
    png: "/icons/PNG.svg",
    gif: "/icons/GIFF.svg",
    bmp: "/icons/BMP.svg",
    svg: "/icons/SVG.svg",
    tiff: "/icons/TIFF.svg",
    tif: "/icons/TIFF.svg",
    raw: "/icons/RAW.svg",

    // Documents
    pdf: "/icons/PDF.svg",
    doc: "/icons/DOC.svg",
    docx: "/icons/DOCX.svg",
    ppt: "/icons/PPT.svg",
    pptx: "/icons/PPT.svg",
    txt: "/icons/TXT.svg",
    csv: "/icons/CSV.svg",
    html: "/icons/HTML.svg",
    htm: "/icons/HTML.svg",
    xml: "/icons/XML.svg",
    json: "/icons/TXT.svg",

    // Archives
    zip: "/icons/ZIP.svg",
    rar: "/icons/RAR.svg",

    // Adobe
    ps: "/icons/PS.svg",
    ai: "/icons/AI.svg",
    psd: "/icons/PSD.svg",
    eps: "/icons/EPS.svg",
  };

  // Try MIME type first, then extension
  if (fileType && mimeTypeMap[fileType]) {
    return mimeTypeMap[fileType];
  }

  if (extensionMap[extension]) {
    return extensionMap[extension];
  }

  // Default fallback icon
  return "/icons/TXT.svg";
};

// File type detection utilities
export const getFileType = (file: File): "image" | "document" | "unknown" => {
  const mimeType = file.type.toLowerCase();
  const extension = file.name.split(".").pop()?.toLowerCase() || "";

  // Check if it's an image
  if (
    mimeType.startsWith("image/") ||
    ["jpg", "jpeg", "png", "gif", "bmp", "svg", "tiff", "tif", "raw"].includes(
      extension
    )
  ) {
    return "image";
  }

  // Check if it's a document
  const documentMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "text/csv",
    "text/html",
    "text/xml",
    "application/xml",
    "application/json",
  ];

  const documentExtensions = [
    "pdf",
    "doc",
    "docx",
    "ppt",
    "pptx",
    "txt",
    "csv",
    "html",
    "htm",
    "xml",
    "json",
  ];

  if (
    documentMimeTypes.includes(mimeType) ||
    documentExtensions.includes(extension)
  ) {
    return "document";
  }

  return "unknown";
};

// Get supported file extensions for input accept attribute
export const getSupportedFileTypes = (): string => {
  return [
    // Images
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/bmp",
    "image/svg+xml",
    "image/tiff",
    // Documents
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/plain",
    "text/csv",
    "text/html",
    "text/xml",
    "application/xml",
    "application/json",
    // Extensions as fallback
    ".pdf",
    ".doc",
    ".docx",
    ".ppt",
    ".pptx",
    ".txt",
    ".csv",
    ".html",
    ".htm",
    ".xml",
    ".json",
  ].join(",");
};

// Check if file is supported
export const isFileSupported = (file: File): boolean => {
  const fileType = getFileType(file);
  return fileType === "image" || fileType === "document";
};
