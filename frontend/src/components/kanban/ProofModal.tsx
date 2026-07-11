'use client';

import { useState } from 'react';
import { X, Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

type ProofModalProps = {
  open: boolean;
  taskTitle: string;
  onClose: () => void;
  onSubmit: (proofUrl: string) => Promise<void>;
};

export function ProofModal({ open, taskTitle, onClose, onSubmit }: ProofModalProps) {
  const [proofUrl, setProofUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  async function handleSubmit() {
    const trimmed = proofUrl.trim();
    if (!trimmed) {
      setError('Please provide a proof URL or upload a file.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setProofUrl('');
        onClose();
      }, 1500);
    } catch {
      setError('Failed to submit proof. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-lg mx-4 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Submit Proof of Work</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-md text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          Task: <span className="font-medium text-gray-700">{taskTitle}</span>
        </p>

        {success ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 size={40} className="text-green-500 mb-3" />
            <p className="text-sm font-semibold text-gray-900">Proof submitted!</p>
            <p className="text-xs text-gray-400 mt-1">AI auditor will review shortly.</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5 block">
                  Upload file or paste URL
                </label>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg px-3 py-2 transition-colors">
                    <Upload size={14} />
                    Choose file
                  </button>
                  <span className="text-xs text-gray-400">or</span>
                </div>
              </div>

              <input
                type="url"
                value={proofUrl}
                onChange={(e) => { setProofUrl(e.target.value); if (error) setError(''); }}
                placeholder="Paste a URL (e.g., https://drive.google.com/...)"
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors text-slate-900 bg-white placeholder:text-slate-400"
              />

              {error && (
                <div className="flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle size={12} />
                  {error}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100 mt-4">
              <button
                onClick={onClose}
                className="text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 transition-colors rounded-lg px-4 py-1.5 shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit proof'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
