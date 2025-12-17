import { generateEmbeddings } from './ollama-client.js';
import { v4 as uuidv4 } from 'uuid';

// Simple in-memory vector store
class VectorStore {
  constructor() {
    this.documents = []; // Stores: { id, text, embedding, metadata }
  }

  // Add a document with its embedding
  async addDocument(text, metadata = {}) {
    try {
      const embedding = await generateEmbeddings(text);
      
      const doc = {
        id: uuidv4(),
        text,
        embedding,
        metadata,
        timestamp: new Date().toISOString()
      };

      this.documents.push(doc);
      console.log(`✅ Added document: ${doc.id}`);
      return doc.id;
    } catch (error) {
      console.error('Error adding document:', error);
      throw error;
    }
  }

  // Calculate cosine similarity between two vectors
  cosineSimilarity(vecA, vecB) {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }

  // Search for similar documents
  async search(query, topK = 3) {
    try {
      // Generate embedding for the query
      const queryEmbedding = await generateEmbeddings(query);

      // Calculate similarity scores
      const results = this.documents.map(doc => ({
        ...doc,
        similarity: this.cosineSimilarity(queryEmbedding, doc.embedding)
      }));

      // Sort by similarity and return top K
      return results
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, topK);
    } catch (error) {
      console.error('Error searching:', error);
      throw error;
    }
  }

  // Get all documents
  getAllDocuments() {
    return this.documents;
  }

  // Clear all documents
  clear() {
    this.documents = [];
    console.log('✅ Vector store cleared');
  }

  // Get document count
  getCount() {
    return this.documents.length;
  }
}

// Create a singleton instance
const vectorStore = new VectorStore();

export default vectorStore;