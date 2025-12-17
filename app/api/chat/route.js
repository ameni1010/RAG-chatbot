import { generateResponse } from '@/lib/ollama-client';
import vectorStore from '@/lib/vector-store';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const startTime = Date.now();
  
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    const lastUserMessage = messages[messages.length - 1].content;

    // Search timing
    const searchStart = Date.now();
    const relevantDocs = await vectorStore.search(lastUserMessage, 3);
    const searchTime = Date.now() - searchStart;

    console.log(`🔍 Search took ${searchTime}ms`);
    console.log(`📚 Found ${relevantDocs.length} relevant documents`);

    // Build context
    let context = '';
    const sources = [];

    if (relevantDocs.length > 0) {
      context = 'Here is some relevant information:\n\n';
      relevantDocs.forEach((doc, index) => {
        context += `[Source ${index + 1}]: ${doc.text}\n\n`;
        sources.push({
          text: doc.text.substring(0, 200) + '...',
          similarity: doc.similarity,
          metadata: doc.metadata
        });
      });
    }

    // Build RAG prompt
    const ragMessages = [...messages];
    
    if (context) {
      ragMessages[ragMessages.length - 1] = {
        role: 'user',
        content: `${context}\n\nQuestion: ${lastUserMessage}\n\nPlease answer based on the provided sources. If the sources don't contain relevant information, say so.`
      };
    }

    // Generate response
    const generationStart = Date.now();
    const response = await generateResponse(ragMessages);
    const generationTime = Date.now() - generationStart;

    const totalTime = Date.now() - startTime;

    console.log(`⚡ Generation took ${generationTime}ms`);
    console.log(`⏱️ Total query time: ${totalTime}ms`);

    return NextResponse.json({
      message: response,
      sources: sources,
      timestamp: new Date().toISOString(),
      hasContext: relevantDocs.length > 0,
      metrics: {
        searchTime,
        generationTime,
        totalTime
      }
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response', details: error.message },
      { status: 500 }
    );
  }
}
export async function GET() {
  return NextResponse.json({
    status: 'Chat API is running',
    model: 'llama3.2',
    vectorStoreSize: vectorStore.getCount()
  });
}