'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function NewChatModal({
  isOpen,
  onConfirm,
  onCancel,
  loading = false,
}: {
  isOpen: boolean;
  onConfirm: (title: string) => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  const [value, setValue] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (isOpen) setValue('');
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-slate-900">
        <button
          onClick={onCancel}
          disabled={loading}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors disabled:opacity-40"
        >
          ✕
        </button>

        <div className="flex items-start gap-4 mb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-2xl text-blue-600">
            💬
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-950">
              Name this chat
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Give this conversation a title, or leave it blank and we&apos;ll call it &quot;Untitled Chat&quot;.
            </p>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Chat title
          </label>
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); onConfirm(value); }
              if (e.key === 'Escape') { e.preventDefault(); onCancel(); }
            }}
            placeholder="Untitled Chat"
            disabled={loading}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(value)}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 transition-colors disabled:opacity-50"
          >
            {loading ? (
              'Creating…'
            ) : (
              <>
                <span>💬</span> Create Chat
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}