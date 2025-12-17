import { generateEmbeddings } from './ollama-client.js';
import { v4 as uuidv4 } from 'uuid';

// Simple in-memory vector store
class VectorStore {
  constructor() {
    this.documents = []; // Stores: { id, text, embedding, metadata }
    this.embeddingCache = new Map(); // FIX: Initialize the cache!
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
      // Check cache first
      let queryEmbedding;
      if (this.embeddingCache.has(query)) {
        queryEmbedding = this.embeddingCache.get(query);
        console.log('✅ Using cached embedding');
      } else {
        console.log('🔄 Generating new embedding for query');
        queryEmbedding = await generateEmbeddings(query);
        this.embeddingCache.set(query, queryEmbedding);
        
        // Limit cache size to 50 queries
        if (this.embeddingCache.size > 50) {
          const firstKey = this.embeddingCache.keys().next().value;
          this.embeddingCache.delete(firstKey);
        }
      }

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
    this.embeddingCache.clear();
    console.log('✅ Vector store and cache cleared');
  }

  // Get document count
  getCount() {
    return this.documents.length;
  }
}

// Create a singleton instance
const vectorStore = new VectorStore();

export default vectorStore;