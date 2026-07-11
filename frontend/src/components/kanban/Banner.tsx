'use client';

import { useState } from 'react';
import { X, Camera } from 'lucide-react';

export function Banner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="flex items-center justify-between bg-green-50 border border-green-200/60 rounded-lg px-4 py-2.5 mb-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
          <Camera size={14} className="text-green-600" />
        </div>
        <p className="text-xs text-green-800 font-medium">
          Add your profile photo
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => alert('Add photo triggered!')}
          className="text-xs font-medium text-green-700 bg-green-100 hover:bg-green-200 transition-colors rounded-md px-3 py-1.5"
        >
          Add photo
        </button>
        <button
          onClick={() => setVisible(false)}
          className="p-0.5 hover:bg-green-100 rounded transition-colors text-green-500"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
