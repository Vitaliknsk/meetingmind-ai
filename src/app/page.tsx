"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileAudio, CheckCircle2, Loader2, ArrowRight, AlertCircle, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "processing">("idle");
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processingSteps = [
    "Транскрибация аудио...",
    "Анализ резюме и задач..."
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      startProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      startProcess(e.target.files[0]);
    }
  };

  const startProcess = async (file: File) => {
    setErrorMsg("");
    setUploadState("uploading");
    setProgress(0);
    
    // Fake progress UI
    let p = 0;
    const interval = setInterval(() => {
      p += 15;
      if (p > 95) p = 95;
      setProgress(p);
    }, 200);

    try {
      const formData = new FormData();
      formData.append("file", file);

      await new Promise(r => setTimeout(r, 1000));
      clearInterval(interval);
      setProgress(100);
      
      setUploadState("processing");
      setCurrentStep(0);
      
      const stepTimer = setInterval(() => {
        setCurrentStep(prev => Math.min(prev + 1, 1));
      }, 5000);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      clearInterval(stepTimer);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Ошибка API");
      }

      localStorage.setItem("latest_analysis", JSON.stringify(data.analysis));
      router.push("/result");
      
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Произошла ошибка");
      setUploadState("idle");
    } finally {
      clearInterval(interval);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-8 relative overflow-hidden text-white">
      {/* Background glowing effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-electric-blue/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="absolute top-8 left-8 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-electric-blue flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-semibold tracking-tight text-white">MeetingMind</span>
      </div>

      <div className="w-full max-w-3xl relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-white">Анализ встреч за 1 минуту</h1>
          <p className="text-xl text-gray-400">Загрузите запись, чтобы получить готовое резюме и список задач.</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400 max-w-2xl mx-auto">
            <AlertCircle className="w-5 h-5" />
            {errorMsg}
          </div>
        )}

        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {uploadState === "idle" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`glass border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center py-24 px-8 text-center cursor-pointer rounded-3xl ${
                  isDragging ? "border-electric-blue bg-blue-500/10" : "border-white/20 hover:border-white/40"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  accept="audio/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                />
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors ${
                  isDragging ? "bg-blue-500/20 text-electric-blue" : "bg-white/5 text-gray-400"
                }`}>
                  <UploadCloud className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-semibold mb-3">Перетащите аудиофайл сюда</h3>
                <p className="text-gray-400 mb-8 max-w-md">Поддерживаются форматы MP3, M4A, WAV до 25 MB.</p>
                <button className="px-8 py-4 rounded-full bg-electric-blue hover:bg-blue-500 text-white font-medium transition-all shadow-[0_0_40px_rgba(14,165,233,0.3)] hover:shadow-[0_0_60px_rgba(14,165,233,0.5)]">
                  Выбрать файл на ПК
                </button>
              </motion.div>
            )}

            {uploadState === "uploading" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass rounded-3xl p-16 flex flex-col items-center justify-center border border-white/10"
              >
                <FileAudio className="w-16 h-16 text-electric-blue mb-6 animate-pulse" />
                <h3 className="text-2xl font-semibold mb-8 text-white">Загрузка аудио...</h3>
                
                <div className="w-full max-w-sm">
                  <div className="flex justify-between text-sm mb-3 text-gray-300 font-medium">
                    <span>Прогресс</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-electric-blue transition-all duration-300 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {uploadState === "processing" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass rounded-3xl p-16 flex flex-col items-center justify-center border border-white/10"
              >
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 border-4 border-white/10 rounded-full" />
                  <div className="absolute inset-0 border-4 border-electric-blue rounded-full border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-electric-blue animate-pulse" />
                  </div>
                </div>

                <h3 className="text-2xl font-semibold mb-10 text-white">AI работает...</h3>
                
                <div className="space-y-5 w-full max-w-xs mx-auto">
                  {processingSteps.map((step, index) => (
                    <div key={step} className="flex items-center gap-4">
                      {index < currentStep ? (
                        <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" />
                      ) : index === currentStep ? (
                        <Loader2 className="w-6 h-6 text-electric-blue animate-spin shrink-0" />
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-white/20 shrink-0" />
                      )}
                      <span className={`font-medium ${index <= currentStep ? "text-white" : "text-gray-500"}`}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
