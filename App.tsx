
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Sparkles, 
  Settings, 
  Image as ImageIcon, 
  History, 
  Download, 
  Plus, 
  X, 
  Layers, 
  Maximize2, 
  RefreshCw, 
  AlertCircle,
  Zap,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { GeminiService } from './services/geminiService';
import { ImageConfig, GeneratedImage, AspectRatio, ImageSize } from './types';
import { PRESET_STYLES, ASPECT_RATIOS } from './constants';

const App: React.FC = () => {
  // State
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(true);
  
  // Config
  const [config, setConfig] = useState<ImageConfig>({
    aspectRatio: "1:1",
    imageSize: "1K",
    style: "none",
    model: "gemini-2.5-flash-image",
    negativePrompt: "",
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image selection/upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReferenceImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearReferenceImage = () => {
    setReferenceImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Generate Image
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      // Check for Pro model permissions
      if (config.model === 'gemini-3-pro-image-preview') {
        const hasKey = await (window as any).aistudio?.hasSelectedApiKey?.();
        if (!hasKey) {
           await (window as any).aistudio?.openSelectKey?.();
           // Assume key selected and continue after the dialog
        }
      }

      const stylePreset = PRESET_STYLES.find(s => s.id === config.style);
      const fullPrompt = `${prompt}${stylePreset?.promptSuffix || ""}`;
      
      const imageUrl = await GeminiService.generateImage(fullPrompt, config, referenceImage || undefined);
      
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
        config: { ...config }
      };
      
      setHistory(prev => [newImage, ...prev]);
      setSelectedImage(newImage);
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) {
        setError("Please re-select your API key for Pro model access.");
        await (window as any).aistudio?.openSelectKey?.();
      } else {
        setError(err.message || "Failed to generate image. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (image: GeneratedImage) => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `yousuf-gen-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const retryGeneration = (img: GeneratedImage) => {
    setPrompt(img.prompt);
    setConfig(img.config);
    handleGenerate();
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 text-slate-100">
      
      {/* Sidebar: Config */}
      <aside className="w-80 border-r border-slate-800 bg-slate-900/50 overflow-y-auto custom-scrollbar">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Yousuf Studio</h1>
          </div>

          <div className="space-y-8">
            {/* Model Selection */}
            <section>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">Model Engine</label>
              <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => setConfig(prev => ({ ...prev, model: 'gemini-2.5-flash-image' }))}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${config.model === 'gemini-2.5-flash-image' ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                >
                  <Zap className="w-4 h-4" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Gemini Flash</p>
                    <p className="text-[10px] opacity-60 italic">Fast & Reliable</p>
                  </div>
                </button>
                <button 
                  onClick={() => setConfig(prev => ({ ...prev, model: 'gemini-3-pro-image-preview' }))}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${config.model === 'gemini-3-pro-image-preview' ? 'bg-amber-600/10 border-amber-500 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                >
                  <Maximize2 className="w-4 h-4" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Gemini Pro</p>
                    <p className="text-[10px] opacity-60 italic">High Quality (2K/4K)</p>
                  </div>
                </button>
              </div>
            </section>

            {/* Aspect Ratio */}
            <section>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">Aspect Ratio</label>
              <div className="grid grid-cols-3 gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setConfig(prev => ({ ...prev, aspectRatio: ratio.value }))}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${config.aspectRatio === ratio.value ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                  >
                    <span className="text-lg mb-1">{ratio.icon}</span>
                    <span className="text-[10px] font-medium">{ratio.value}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Pro Resolution */}
            {config.model === 'gemini-3-pro-image-preview' && (
              <section>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">Output Resolution</label>
                <div className="flex gap-2">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setConfig(prev => ({ ...prev, imageSize: size }))}
                      className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-all ${config.imageSize === size ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Style Presets */}
            <section>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">Artistic Style</label>
              <div className="grid grid-cols-2 gap-2">
                {PRESET_STYLES.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setConfig(prev => ({ ...prev, style: style.id }))}
                    className={`relative group h-20 rounded-lg overflow-hidden border transition-all ${config.style === style.id ? 'ring-2 ring-indigo-500 border-transparent' : 'border-slate-700'}`}
                  >
                    <img src={style.previewUrl} alt={style.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                      <span className="text-[10px] font-medium text-white truncate w-full text-left">{style.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Reference Image */}
            <section>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 block">Reference Image</label>
              <div className="space-y-2">
                {!referenceImage ? (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-24 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-500 hover:border-slate-600 hover:text-slate-400 transition-all"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-[10px] font-medium">Upload Image</span>
                  </button>
                ) : (
                  <div className="relative group h-32 rounded-xl overflow-hidden border border-slate-700">
                    <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                    <button 
                      onClick={clearReferenceImage}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </section>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative bg-slate-950 overflow-hidden">
        
        {/* Top Header / Prompt Input */}
        <header className="p-6 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md z-10">
          <div className="max-w-4xl mx-auto flex gap-4">
            <div className="flex-1 relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to see..."
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-xl px-4 py-3 min-h-[56px] focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none pr-12 transition-all"
              />
              <div className="absolute right-3 top-3 text-slate-500">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className={`px-8 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 ${isGenerating || !prompt.trim() ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Generate
                </>
              )}
            </button>
          </div>
        </header>

        {/* Viewport */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center relative">
          
          {error && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-full max-w-lg z-20">
              <div className="bg-red-500/10 border border-red-500 text-red-400 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
                <button onClick={() => setError(null)} className="ml-auto hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {selectedImage ? (
            <div className="w-full max-w-2xl flex flex-col items-center gap-6 animate-in zoom-in-95 duration-500">
              <div className={`relative bg-slate-900 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden ring-1 ring-slate-800 transition-all ${isGenerating ? 'opacity-50 grayscale scale-[0.98]' : 'opacity-100'}`}>
                <img 
                  src={selectedImage.url} 
                  alt={selectedImage.prompt} 
                  className="max-h-[70vh] object-contain"
                />
                
                {/* Image Overlay Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                   {/* Injected by hover or context */}
                </div>
              </div>

              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => handleDownload(selectedImage)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-semibold transition-all border border-slate-700"
                >
                  <Download className="w-5 h-5" />
                  Download PNG
                </button>
                <button 
                  onClick={() => retryGeneration(selectedImage)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-xl flex items-center justify-center gap-3 font-semibold transition-all border border-slate-700"
                >
                  <RefreshCw className="w-5 h-5" />
                  Variation
                </button>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl w-full text-slate-400">
                <p className="text-xs uppercase tracking-widest font-bold mb-3 text-slate-500">Full Metadata</p>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  <div>
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Prompt</p>
                    <p className="text-sm line-clamp-2">{selectedImage.prompt}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Style</p>
                    <p className="text-sm capitalize">{selectedImage.config.style}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Engine</p>
                    <p className="text-sm">{selectedImage.config.model.includes('3-pro') ? 'Gemini 3 Pro' : 'Gemini 2.5 Flash'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Resolution</p>
                    <p className="text-sm">{selectedImage.config.imageSize} ({selectedImage.config.aspectRatio})</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6 text-slate-700 animate-pulse">
              <div className="p-8 rounded-full bg-slate-900/50 border border-slate-800">
                <ImageIcon className="w-16 h-16" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-medium text-slate-400">No Image Generated Yet</h2>
                <p className="text-sm text-slate-600 mt-2">Enter a prompt to start your creative journey</p>
              </div>
            </div>
          )}

          {isGenerating && !selectedImage && (
             <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-indigo-400 font-medium animate-pulse">Consulting the muse...</p>
                </div>
             </div>
          )}
        </div>
      </main>

      {/* Right Sidebar: History */}
      {showHistory && (
        <aside className="w-72 border-l border-slate-800 bg-slate-900/50 overflow-y-auto custom-scrollbar">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">History</h3>
              </div>
              <button 
                onClick={() => setHistory([])}
                className="text-[10px] font-bold text-slate-600 hover:text-red-400 uppercase transition-colors"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-center text-xs text-slate-600 py-12">Your creations will appear here</p>
              ) : (
                history.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(img)}
                    className={`w-full relative group rounded-xl overflow-hidden border transition-all ${selectedImage?.id === img.id ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-800 hover:border-slate-700'}`}
                  >
                    <img src={img.url} alt={img.prompt} className="w-full aspect-square object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Maximize2 className="w-6 h-6 text-white" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </aside>
      )}

      {/* History Toggle Button */}
      <button 
        onClick={() => setShowHistory(!showHistory)}
        className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-l-lg bg-slate-800 border border-r-0 border-slate-700 text-slate-400 hover:text-white transition-all shadow-xl ${showHistory ? 'mr-[288px]' : 'mr-0'}`}
      >
        {showHistory ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

    </div>
  );
};

export default App;
