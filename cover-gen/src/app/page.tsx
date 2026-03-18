"use client";

import { useState, useRef } from "react";
import { Upload, Music, Loader2, Image as ImageIcon, Sparkles, Download, Disc } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import ThreeBackground from "./ThreeBackground";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "uploading" | "analyzing" | "generating" | "complete">("idle");
  const [analysis, setAnalysis] = useState<any>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("audio/")) {
      setError("Please upload an audio file (MP3, WAV)");
      return;
    }
    setError(null);
    setFile(selectedFile);
  };

  const startProcess = async () => {
    if (!file) return;

    try {
      setStatus("analyzing");
      const formData = new FormData();
      formData.append("file", file);

      // Step 1: Analyze
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!analyzeRes.ok) throw new Error("Analysis failed");
      const analyzeData = await analyzeRes.json();
      setAnalysis(analyzeData);

      setStatus("generating");

      // Step 2: Generate Images
      const prompts = analyzeData.art_prompts || ["A beautiful abstract visualizer cover art", "A surreal landscape reflecting music", "Retro synthesizer inspired glowing geometric art", "Ethereal minimalist glowing audio waves"];
      const imagePromises = prompts.slice(0, 4).map(async (prompt: string) => {
        try {
          const genRes = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt }),
          });
          const genData = await genRes.json();
          return genData.image;
        } catch (e) {
          console.error(e);
          return null;
        }
      });

      const images = await Promise.all(imagePromises);
      setGeneratedImages(images.filter(Boolean));
      setStatus("complete");

    } catch (err: any) {
      setError(err.message || "Something went wrong. Please check your API key.");
      setStatus("idle");
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0A0A0A] selection:bg-purple-500/30">

      {/* Custom 3D Animated Background */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none opacity-80 mix-blend-screen transition-opacity duration-1000 group-hover:opacity-100">
        <ThreeBackground />
      </div>

      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-12 md:gap-20 font-sans">

          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-center space-y-6 max-w-4xl mx-auto backdrop-blur-sm p-8 rounded-3xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-4 text-xs font-semibold tracking-widest text-white/80 uppercase">
              <Disc className="w-4 h-4 animate-[spin_4s_linear_infinite]" />
              AI Cover Art Studio
            </div>
            <h1 className="text-5xl md:text-[5.5rem] font-semibold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white/90 to-white/40 leading-[1.1] filter drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              Visualize Your Sound
            </h1>
            <p className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto font-light leading-relaxed">
              Upload your track. We analyze its soul. We generate the perfect visual identity using cutting-edge AI.
            </p>
          </motion.div>

          {/* Main Interface */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">

            {/* Left Panel: Input & Analysis */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                  "relative overflow-hidden p-12 rounded-[2rem] transition-all duration-500 cursor-pointer flex flex-col items-center justify-center gap-6 min-h-[320px]",
                  "bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-2xl border",
                  isDragging
                    ? "border-purple-500/50 shadow-[0_0_50px_-10px_rgba(168,85,247,0.4)] scale-[1.02]"
                    : "border-white/10 hover:border-white/20 hover:bg-white/[0.08] shadow-2xl",
                  file ? "border-purple-400/30 bg-purple-500/[0.02]" : ""
                )}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                  accept="audio/*"
                  className="hidden"
                />

                <AnimatePresence mode="wait">
                  {file ? (
                    <motion.div
                      key="file-selected"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="text-center space-y-5 z-10"
                    >
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mx-auto ring-1 ring-white/20 shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)]">
                        <Music className="w-8 h-8 text-purple-300" />
                      </div>
                      <div>
                        <h3 className="text-xl font-medium text-white truncate max-w-[200px] md:max-w-[300px]">{file.name}</h3>
                        <p className="text-sm text-white/40 mt-1 uppercase tracking-widest">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        className="text-sm px-6 py-2 rounded-full border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all font-medium"
                      >
                        Change Track
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="upload-prompt"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="text-center space-y-5 z-10"
                    >
                      <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto transition-transform duration-500 ring-1 ring-white/10 shadow-lg group-hover:ring-white/30 group-hover:scale-110">
                        <Upload className="w-8 h-8 text-white/70" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-medium text-white drop-shadow-sm">Drop your track</h3>
                        <p className="text-base text-white/40 font-light mt-2">MP3 or WAV up to 10MB</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Button */}
              <button
                onClick={startProcess}
                disabled={!file || status !== "idle"}
                className={cn(
                  "w-full py-5 rounded-2xl text-lg tracking-wide font-medium transition-all duration-500 flex items-center justify-center gap-3 relative overflow-hidden group",
                  !file
                    ? "bg-white/5 text-white/20 cursor-not-allowed border border-white/5"
                    : status === "idle"
                      ? "bg-gradient-to-r from-white to-neutral-200 text-black shadow-[0_0_40px_-5px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_0_rgba(255,255,255,0.6)] hover:scale-[1.02] active:scale-[0.98]"
                      : "bg-white/10 text-white border border-white/10 cursor-wait backdrop-blur-md"
                )}
              >
                {status === "idle" && (
                  <>
                    <Sparkles className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
                    Commence Generation
                  </>
                )}
                {status === "analyzing" && (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                    Analyzing Audio DNA...
                  </>
                )}
                {status === "generating" && (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                    Synthesizing Visuals...
                  </>
                )}
                {status === "complete" && (
                  <>
                    <Upload className="w-5 h-5" />
                    Process New Track
                  </>
                )}
              </button>

              {/* Error State */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-5 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-200 text-sm font-medium flex items-center gap-3 backdrop-blur-md"
                  >
                    <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Analysis Results */}
              <AnimatePresence>
                {analysis && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    className="bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-2xl border border-white/10 rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-[60px] -mr-16 -mt-16 pointer-events-none" />

                    <div className="flex items-center justify-between text-white border-b border-white/10 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                          <Sparkles className="w-4 h-4 text-purple-300" />
                        </div>
                        <span className="font-medium tracking-wide">Acoustic Signature</span>
                      </div>
                      <span className="px-3 py-1 bg-white/10 border border-white/10 rounded-full text-xs font-mono tracking-wider">{analysis.bpm || 'AI'} BPM</span>
                    </div>

                    <div className="space-y-6 relative z-10">
                      <div className="flex flex-wrap gap-2">
                        {analysis.mood_summary?.split(',').map((mood: string, i: number) => (
                          <span key={i} className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-sm text-white/90 shadow-sm backdrop-blur-sm">
                            {mood.trim()}
                          </span>
                        ))}
                      </div>

                      <div className="pl-4 border-l-2 border-purple-500/50">
                        <p className="text-xl text-white/90 font-light italic leading-relaxed">
                          "{analysis.lyrics_theme}"
                        </p>
                      </div>

                      <p className="text-white/50 text-sm leading-relaxed font-light">
                        {analysis.detailed_analysis}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>

            {/* Right Panel: Gallery */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
              className="space-y-6"
            >
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                <AnimatePresence>
                  {status === "generating" && Array(4).fill(0).map((_, i) => (
                    <motion.div
                      key={`placeholder-${i}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="aspect-square bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl animate-pulse flex items-center justify-center relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-white/20" />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {status !== "generating" && generatedImages.length === 0 && (
                  <div className="col-span-2 aspect-[4/3] bg-gradient-to-b from-white/[0.05] to-transparent backdrop-blur-xl rounded-[2.5rem] flex flex-col items-center justify-center text-white/30 gap-6 border-dashed border-2 border-white/10 shadow-2xl transition-all duration-500 hover:border-white/20">
                    <ImageIcon className="w-16 h-16 opacity-30" />
                    <p className="text-lg font-light tracking-wide">Gallery Awaiting Input</p>
                  </div>
                )}

                {generatedImages.map((img, i) => (
                  <motion.div
                    key={`gen-${i}`}
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative aspect-square rounded-3xl overflow-hidden border border-white/10 cursor-zoom-in shadow-2xl"
                  >
                    <img src={img} alt={`Generated Art ${i}`} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-6">
                      <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500 flex justify-end">
                        <button className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all duration-300 backdrop-blur-md border border-white/20 shadow-lg">
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {generatedImages.length > 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-white/30 text-xs tracking-widest uppercase font-semibold mt-8"
                >
                  Powered by Gemini & Imagen 3
                </motion.p>
              )}
            </motion.div>

          </div>
        </div>
      </main>
    </div>
  );
}
