"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Download, Loader2, Zap, Target, CheckSquare
} from "lucide-react";
import Link from "next/link";

export default function ResultPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem("latest_analysis");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-10 h-10 text-blue-400 animate-spin mb-4" />
        <p className="text-gray-400 text-lg">Загрузка результатов...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white p-8 md:p-16 relative overflow-y-auto">
      {/* Non-printable glowing effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-electric-blue/10 blur-[120px] pointer-events-none print:hidden" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Navigation and Export Header (Hidden on print) */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-12 print:hidden">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Загрузить другую встречу</span>
          </Link>
          
          <button onClick={handlePrint} className="px-6 py-3 rounded-full bg-white text-black font-medium hover:bg-gray-100 transition-colors flex items-center gap-2 shadow-lg">
            <Download className="w-5 h-5" />
            Экспорт в PDF
          </button>
        </div>

        {/* PRINTABLE CONTENT START */}
        <div className="print-content bg-transparent print:text-black">
          
          {/* Header */}
          <div className="mb-12 print:border-b-2 print:border-gray-200 print:pb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-electric-blue print:bg-blue-600 print:from-blue-600 print:to-blue-600 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold tracking-tight">MeetingMind</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white print:text-black mb-4">
              {data.title || "Анализ встречи"}
            </h1>
            <p className="text-gray-400 print:text-gray-500">Автоматический отчет сгенерирован Groq AI</p>
          </div>

          {/* Content Blocks */}
          <div className="space-y-12">
            
            {/* Summary */}
            {data.summary && data.summary.length > 0 && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                className="glass p-8 md:p-10 rounded-3xl border border-white/10 print:border-none print:shadow-none print:bg-white print:p-0 print:rounded-none"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 rounded-xl bg-blue-500/20 print:bg-transparent print:p-0">
                    <Target className="w-7 h-7 text-blue-400 print:text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-semibold print:text-2xl print:font-bold">Краткое резюме</h2>
                </div>
                <ul className="space-y-4">
                  {data.summary.map((point: string, idx: number) => (
                    <li key={idx} className="flex gap-4 text-lg text-gray-200 print:text-gray-800 leading-relaxed">
                      <span className="text-blue-400 print:text-blue-600 mt-1.5 text-xl">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}

            {/* Tasks */}
            {data.tasks && data.tasks.length > 0 && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass p-8 md:p-10 rounded-3xl border border-white/10 print:border-none print:shadow-none print:bg-white print:p-0 print:rounded-none print:mt-12"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 rounded-xl bg-purple-500/20 print:bg-transparent print:p-0">
                    <CheckSquare className="w-7 h-7 text-purple-400 print:text-purple-600" />
                  </div>
                  <h2 className="text-2xl font-semibold print:text-2xl print:font-bold">Основные задачи</h2>
                </div>
                
                <div className="space-y-4">
                  {data.tasks.map((item: any, idx: number) => (
                    <div key={idx} className="flex flex-col md:flex-row md:items-start justify-between gap-4 p-5 rounded-2xl bg-white/5 border border-white/5 print:border print:border-gray-300 print:bg-transparent print:rounded-lg">
                      <div className="flex-1">
                        <p className="text-lg text-white print:text-black font-medium">{item.task}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 print:bg-gray-100 print:border print:border-gray-200">
                        <span className="text-sm text-gray-300 print:text-gray-600">Ответственный:</span>
                        <span className="text-sm font-semibold text-white print:text-black">{item.assignee || "Не назначен"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </div>
        </div>
      </div>
      
      {/* Global styles for perfect printing */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            margin: 0;
            padding: 2cm !important;
          }
          .glass { background: transparent !important; border: none !important; backdrop-filter: none !important; }
        }
      `}} />
    </main>
  );
}
