
export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  config: ImageConfig;
}

export interface ImageConfig {
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  style: string;
  model: 'gemini-2.5-flash-image' | 'gemini-3-pro-image-preview';
  negativePrompt?: string;
  strength?: number; // for image-to-image
}

export interface PresetStyle {
  id: string;
  name: string;
  promptSuffix: string;
  previewUrl: string;
}
