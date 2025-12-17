import { Ollama } from 'ollama';

// Initialize Ollama client
const ollama = new Ollama({
  host: 'http://localhost:11434' // Default Ollama port
});

// Test connection
export async function testConnection() {
  try {
    const response = await ollama.chat({
      model: 'llama3.2:1b',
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
    console.log('🤖 Calling Ollama with messages:', messages);
    
    const response = await ollama.chat({
      model: 'llama3.2:1b',  // Faster model
      messages: messages,
      stream: false,
      options: {
        num_predict: 200,    // Limit tokens
        temperature: 0.7
      }
    });
    
    console.log('✅ Ollama response received');
    return response.message.content;
  } catch (error) {
    console.error('❌ Ollama error:', error);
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