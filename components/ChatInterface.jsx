'use client';

import { useState, useRef, useEffect } from 'react';
import SourcesDisplay from './SourcesDisplay';

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [documentCount, setDocumentCount] = useState(0);
  const [showMetrics, setShowMetrics] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load document count on mount
  useEffect(() => {
    fetch('/api/upload')
      .then(res => res.json())
      .then(data => setDocumentCount(data.totalDocuments))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message to chat
    const newMessages = [
      ...messages,
      { role: 'user', content: userMessage }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Call API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      // Build assistant message object with sources separate
      const assistantMessage = {
        role: 'assistant',
        content: data.message,
        sources: data.sources || [],
        metrics: data.metrics || null,
        timestamp: data.timestamp
      };

      setMessages([...newMessages, assistantMessage]);

    } catch (error) {
      console.error('Error:', error);
      setMessages([
        ...newMessages,
        { 
          role: 'assistant', 
          content: '❌ Sorry, something went wrong. Make sure Ollama is running!' 
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // Fetch the updated count from the server
        const statsResponse = await fetch('/api/upload');
        const statsData = await statsResponse.json();
        setDocumentCount(statsData.totalDocuments);
        
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `✅ Successfully processed "${data.fileName}"!\n\n📊 Created ${data.chunksCreated} searchable chunks.\n\nTotal indexed: ${statsData.totalDocuments} chunks`
        }]);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Error uploading document: ${error.message}`
      }]);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Clear all messages?')) {
      setMessages([]);
    }
  };

  const handleExportChat = () => {
    const chatText = messages
      .map(m => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n\n');
    
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDocuments = async () => {
    if (window.confirm('Delete all uploaded documents? This cannot be undone.')) {
      try {
        await fetch('/api/upload', { method: 'DELETE' });
        setDocumentCount(0);
        setMessages([{
          role: 'assistant',
          content: '🗑️ All documents have been cleared. Upload new documents to get started!'
        }]);
      } catch (error) {
        console.error('Error resetting documents:', error);
      }
    }
  };

  const copyMessage = (content) => {
    navigator.clipboard.writeText(content);
    // Could add a toast notification here
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-lg">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">🤖 RAG Chatbot</h1>
            <p className="text-sm opacity-90">Powered by Ollama + Llama 3.2</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleClearChat}
              disabled={messages.length === 0}
              className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Clear chat"
            >
              🗑️
            </button>
            <button
              onClick={handleExportChat}
              disabled={messages.length === 0}
              className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export chat"
            >
              💾
            </button>
            <button
              onClick={() => setShowMetrics(!showMetrics)}
              className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-colors"
              title="Toggle metrics"
            >
              📊
            </button>
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-4 flex-wrap">
          <span className="text-sm bg-white/20 px-3 py-1 rounded-full">
            📚 {documentCount} chunks indexed
          </span>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-sm bg-white/20 hover:bg-white/30 px-4 py-1 rounded-full transition-colors disabled:opacity-50"
          >
            {isUploading ? '⏳ Uploading...' : '📤 Upload Document'}
          </button>
          {documentCount > 0 && (
            <button
              onClick={handleResetDocuments}
              className="text-sm bg-red-500/30 hover:bg-red-500/50 px-3 py-1 rounded-full transition-colors"
            >
              🗑️ Reset
            </button>
          )}
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            <p className="text-xl mb-2">👋 Welcome!</p>
            <p>Upload documents and start asking questions</p>
            <p className="text-sm mt-2">Try uploading a PDF or TXT file to get started</p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-4 ${
                message.role === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-800 shadow-md'
              }`}
            >
              <div className="flex justify-between items-start gap-2 mb-2">
                <p className="whitespace-pre-wrap flex-1">{message.content}</p>
                <button
                  onClick={() => copyMessage(message.content)}
                  className={`${
                    message.role === 'user' 
                      ? 'text-white/70 hover:text-white' 
                      : 'text-gray-400 hover:text-gray-600'
                  } text-sm shrink-0 transition-colors`}
                  title="Copy message"
                >
                  📋
                </button>
              </div>
              
              {message.sources && <SourcesDisplay sources={message.sources} />}
              
              {showMetrics && message.metrics && (
                <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500 flex gap-3 flex-wrap">
                  <span>⏱️ Total: {message.metrics.totalTime}ms</span>
                  <span>🔍 Search: {message.metrics.searchTime}ms</span>
                  <span>🤖 Generation: {message.metrics.generationTime}ms</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-lg p-4 shadow-md max-w-[70%]">
              <div className="flex items-center space-x-3">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <span className="text-sm text-gray-500">
                  {documentCount > 0 ? 'Searching documents...' : 'Thinking...'}
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded-b-lg shadow-lg">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? '...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}