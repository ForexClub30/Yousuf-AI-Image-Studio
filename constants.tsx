
import React from 'react';
import { PresetStyle, AspectRatio } from './types';

export const PRESET_STYLES: PresetStyle[] = [
  { id: 'none', name: 'No Style', promptSuffix: '', previewUrl: 'https://picsum.photos/200/200?random=1' },
  { id: 'photorealistic', name: 'Photorealism', promptSuffix: ', photorealistic, highly detailed, 8k, cinematic lighting, professional photography', previewUrl: 'https://picsum.photos/200/200?random=2' },
  { id: 'digital-painting', name: 'Digital Painting', promptSuffix: ', digital painting, concept art, smooth, vibrant colors, fantasy art style', previewUrl: 'https://picsum.photos/200/200?random=3' },
  { id: 'anime', name: 'Anime', promptSuffix: ', anime style, Studio Ghibli inspired, clean lines, vibrant cel shading', previewUrl: 'https://picsum.photos/200/200?random=4' },
  { id: 'sketch', name: 'Pencil Sketch', promptSuffix: ', pencil sketch, charcoal, rough strokes, artistic shading, hand-drawn', previewUrl: 'https://picsum.photos/200/200?random=5' },
  { id: 'watercolor', name: 'Watercolor', promptSuffix: ', watercolor painting, soft edges, bleeding colors, artistic, dreamy', previewUrl: 'https://picsum.photos/200/200?random=6' },
  { id: 'abstract', name: 'Abstract', promptSuffix: ', abstract expressionism, bold shapes, surreal, vibrant, emotional', previewUrl: 'https://picsum.photos/200/200?random=7' },
  { id: 'cyberpunk', name: 'Cyberpunk', promptSuffix: ', cyberpunk aesthetic, neon lights, futuristic, rainy city streets, high tech low life', previewUrl: 'https://picsum.photos/200/200?random=8' },
];

export const ASPECT_RATIOS: { value: AspectRatio; label: string; icon: string }[] = [
  { value: "1:1", label: "1:1 Square", icon: "▢" },
  { value: "4:3", label: "4:3 Standard", icon: "▭" },
  { value: "16:9", label: "16:9 Widescreen", icon: "▬" },
  { value: "3:4", label: "3:4 Portrait", icon: "▯" },
  { value: "9:16", label: "9:16 Mobile", icon: "▮" },
];
