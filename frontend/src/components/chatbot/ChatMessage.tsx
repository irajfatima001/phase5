import React from 'react';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, timestamp }) => {
  const isUser = role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-tr-none shadow-lg'
            : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-200 dark:border-gray-600 shadow'
        }`}
      >
        <div className="whitespace-pre-wrap break-words prose prose-sm max-w-none dark:prose-invert dark:prose-headings:text-gray-200">
          {content.split('\n').map((line, index) => (
            <p key={index} className="mb-2 last:mb-0">{line}</p>
          ))}
        </div>
        <div className={`text-xs mt-2 text-right ${isUser ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>
          {timestamp}
        </div>
      </div>
    </div>
  );
};