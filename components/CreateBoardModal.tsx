'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Layers, Layout, ListTodo, Kanban } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import type { Board } from '@/types';

interface CreateBoardModalProps {
  onClose: () => void;
  onCreated: (board: Board) => void;
}

const templates = [
  {
    id: 'blank',
    name: 'Blank Board',
    description: 'Start from scratch with empty columns',
    icon: Layout,
  },
  {
    id: 'kanban',
    name: 'Kanban',
    description: 'To Do, In Progress, Done columns',
    icon: Kanban,
  },
  {
    id: 'sprint',
    name: 'Sprint Planning',
    description: 'Backlog, Sprint, In Review, Complete',
    icon: ListTodo,
  },
];

export default function CreateBoardModal({ onClose, onCreated }: CreateBoardModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('kanban');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!title.trim()) {
      setError('Board title is required');
      return;
    }

    setIsCreating(true);
    setError('');

    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
        }),
      });

      if (res.ok) {
        const board = await res.json();
        onCreated(board);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to create board');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Create New Board</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-surface-700/50 text-surface-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1.5">
            Board Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Sprint 24, Product Roadmap"
            className="w-full bg-surface-800/50 border border-surface-700/50 rounded-xl px-4 py-3 text-sm placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-300 mb-1.5">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What's this board about?"
            rows={3}
            className="w-full bg-surface-800/50 border border-surface-700/50 rounded-xl px-4 py-3 text-sm resize-none placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
          />
        </div>

        {/* Templates */}
        <div>
          <label className="block text-sm font-medium text-surface-300 mb-3">
            Template
          </label>
          <div className="grid grid-cols-3 gap-3">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(template.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200 text-center ${
                  selectedTemplate === template.id
                    ? 'border-brand-500/50 bg-brand-500/10'
                    : 'border-surface-700/40 hover:border-surface-600/60 hover:bg-surface-800/30'
                }`}
              >
                <template.icon
                  className={`w-6 h-6 ${
                    selectedTemplate === template.id
                      ? 'text-brand-400'
                      : 'text-surface-400'
                  }`}
                />
                <span className="text-xs font-medium">{template.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleCreate}
            disabled={isCreating || !title.trim()}
          >
            {isCreating ? 'Creating...' : 'Create Board'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
