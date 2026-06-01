"use client";

import { useState } from 'react';

export default function Home() {
  const [text, setText] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('receipt', e.target.files[0]);

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      
      if (data.success) {
        setText(data.text);
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl w-full max-w-md shadow-2xl">
        <h1 className="text-2xl font-bold mb-1 text-center">Receipt Scanner</h1>
        <p className="text-sm text-gray-400 text-center mb-6">Upload a receipt image to extract its text</p>

        <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${loading ? 'border-white/10 opacity-50 cursor-not-allowed' : 'border-white/20 hover:border-white/40 hover:bg-white/5'}`}>
          <svg className="w-8 h-8 mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
          <span className="text-sm text-gray-400">{loading ? 'Scanning…' : 'Click to upload or drag & drop'}</span>
          <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={loading}
            className="hidden"
          />
        </label>

        <div className="mt-6 p-4 bg-black/30 rounded-lg border border-white/10 min-h-24 max-h-64 overflow-y-auto overflow-x-hidden">
          {loading && (
            <p className="text-xs text-gray-400 text-center animate-pulse">Extracting text…</p>
          )}
          {!loading && text && (
            <pre className="text-xs whitespace-pre-wrap font-mono text-gray-200">{text}</pre>
          )}
          {!loading && !text && (
            <p className="text-xs text-gray-500 text-center">Extracted text will appear here</p>
          )}
        </div>
      </div>
    </main>
  );
}
