import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // 1. Transcription (Whisper-large-v3 via Groq)
    console.log("Starting transcription via Groq...");
    const transcription = await groq.audio.transcriptions.create({
      file: file,
      model: 'whisper-large-v3',
      response_format: 'text',
    });

    const transcriptText = transcription as unknown as string;
    console.log("Transcription done. Length:", transcriptText.length);

    // 2. Simplified Analysis (Llama 3.3 70B via Groq)
    console.log("Starting analysis via Groq...");
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      response_format: { type: "json_object" },
      messages: [
        {
          role: 'system',
          content: `Вы — профессиональный AI-ассистент для анализа рабочих встреч. 
Проанализируйте следующий транскрипт встречи. Верните результат СТРОГО в формате JSON, соответствующем следующей структуре:
{
  "title": "Краткое название встречи (3-5 слов)",
  "summary": ["Пункт 1 краткого резюме", "Пункт 2", "Пункт 3"],
  "tasks": [
    { "task": "Описание конкретной задачи", "assignee": "Имя (или 'Не назначен')" }
  ]
}
Пишите на русском языке, коротко, ясно и по делу. Не добавляйте лишней информации.`
        },
        {
          role: 'user',
          content: transcriptText || "Пустой транскрипт.",
        }
      ],
    });

    const content = completion.choices[0]?.message?.content || "{}";
    const analysisResult = JSON.parse(content);
    console.log("Analysis done.");

    return NextResponse.json({
      success: true,
      analysis: analysisResult
    });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 });
  }
}
