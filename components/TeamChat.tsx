'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { formatRelativeDate, getInitials, generateColor } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import type { Message } from '@/types';

interface TeamChatProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  currentUserId: string;
}

export default function TeamChat({ messages, onSendMessage, currentUserId }: TeamChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-surface-500">No messages yet</p>
            <p className="text-xs text-surface-600 mt-1">
              Start the conversation with your team
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.userId === currentUserId;
            return (
              <div
                key={message.id}
                className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {!isOwn && (
                  <Avatar
                    name={message.user?.name}
                    image={message.user?.image}
                    size="sm"
                  />
                )}
                <div className={`max-w-[80%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                  {!isOwn && (
                    <span className="text-[10px] text-surface-500 mb-0.5 px-1">
                      {message.user?.name || 'Unknown'}
                    </span>
                  )}
                  <div className={isOwn ? 'chat-bubble-own' : 'chat-bubble'}>
                    <p className="text-sm text-surface-200">{message.content}</p>
                  </div>
                  <span className="text-[10px] text-surface-600 mt-0.5 px-1">
                    {formatRelativeDate(message.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-surface-800/50">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-surface-800/50 border border-surface-700/50 rounded-xl px-4 py-2.5 text-sm placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
