import { Ollama } from 'ollama';

// Initialize Ollama client
const ollama = new Ollama({
  host: 'http://localhost:11434' // Default Ollama port
});

// Test connection
export async function testConnection() {
  try {
    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: 'Hi' }],
    });
    console.log('✅ Ollama connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Ollama connection failed:', error);
    return false;
  }
}

// Generate chat response
export async function generateResponse(messages) {
  try {
    const response = await ollama.chat({
      model: 'llama3.2',
      messages: messages,
      stream: false,
    });
    return response.message.content;
  } catch (error) {
    console.error('Error generating response:', error);
    throw error;
  }
}

// Generate embeddings (for RAG - we'll use this tomorrow)
export async function generateEmbeddings(text) {
  try {
    const response = await ollama.embeddings({
      model: 'nomic-embed-text',
      prompt: text,
    });
    return response.embedding;
  } catch (error) {
    console.error('Error generating embeddings:', error);
    throw error;
  }
}

export default ollama;