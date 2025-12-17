'use client';

import { useState } from 'react';

export default function SourcesDisplay({ sources }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 border-t border-gray-200 pt-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
      >
        <span>📚 {sources.length} Source{sources.length > 1 ? 's' : ''}</span>
        <span className="text-xs">{isExpanded ? '▼' : '▶'}</span>
      </button>

      {isExpanded && (
        <div className="mt-2 space-y-2">
          {sources.map((source, index) => (
            <div
              key={index}
              className="bg-gray-50 rounded p-3 text-sm border border-gray-200"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-gray-700">
                  Source {index + 1}
                </span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                  {(source.similarity * 100).toFixed(1)}% match
                </span>
              </div>
              <p className="text-gray-600 text-xs leading-relaxed">
                {source.text}
              </p>
              {source.metadata && (
                <div className="mt-2 text-xs text-gray-500">
                  📄 {source.metadata.fileName} 
                  {source.metadata.chunkIndex !== undefined && 
                    ` (chunk ${source.metadata.chunkIndex + 1}/${source.metadata.totalChunks})`
                  }
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}