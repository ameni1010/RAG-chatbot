import { generateResponse } from '@/lib/ollama-client';
import vectorStore from '@/lib/vector-store';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Get the last user message
    const lastUserMessage = messages[messages.length - 1].content;

    // Search for relevant documents
    const relevantDocs = await vectorStore.search(lastUserMessage, 3);

    console.log(`🔍 Found ${relevantDocs.length} relevant documents`);

    // Build context from relevant documents
    let context = '';
    const sources = [];

    if (relevantDocs.length > 0) {
      context = 'Here is some relevant information:\n\n';
      relevantDocs.forEach((doc, index) => {
        context += `[Source ${index + 1}]: ${doc.text}\n\n`;
        sources.push({
          text: doc.text.substring(0, 200) + '...',
          similarity: doc.similarity.toFixed(3),
          metadata: doc.metadata
        });
      });
    }

    // Build RAG prompt
    const ragMessages = [...messages];
    
    // If we have context, modify the last message
    if (context) {
      ragMessages[ragMessages.length - 1] = {
        role: 'user',
        content: `${context}\n\nQuestion: ${lastUserMessage}\n\nPlease answer based on the provided sources. If the sources don't contain relevant information, say so.`
      };
    }

    // Generate response using Ollama
    const response = await generateResponse(ragMessages);

    return NextResponse.json({
      message: response,
      sources: sources,
      timestamp: new Date().toISOString(),
      hasContext: relevantDocs.length > 0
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