"use client";

import { useState } from 'react';

type Stage = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

export default function Home() {
  const [text, setText] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStage('uploading');
    setProgress(0);
    setError('');
    setText('');

    const formData = new FormData();
    formData.append('receipt', file);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.round((ev.loaded / ev.total) * 40));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status === 200 && data.success) {
          setProgress(100);
          setStage('done');
          setText(data.text);
        } else {
          setStage('error');
          setError(data.error ?? `Server error ${xhr.status}`);
        }
      } catch {
        setStage('error');
        setError(`Unexpected response from server (${xhr.status})`);
      }
      // reset file input so same file can be re-uploaded
      e.target.value = '';
    };

    xhr.onerror = () => { setStage('error'); setError('Network error — check your connection'); };
    xhr.ontimeout = () => { setStage('error'); setError('Request timed out'); };
    xhr.timeout = 120_000;

    xhr.open('POST', '/api/scan');
    xhr.send(formData);

    // Animate progress 40→90% during OCR phase
    setTimeout(() => {
      setStage('processing');
      let p = 40;
      const iv = setInterval(() => {
        p = Math.min(p + 1, 90);
        setProgress(p);
        if (p >= 90) clearInterval(iv);
      }, 600);
    }, 300);
  };

  const loading = stage === 'uploading' || stage === 'processing';

  const stageLabel: Record<Stage, string> = {
    idle: '',
    uploading: 'Uploading image…',
    processing: 'Extracting text with OCR…',
    done: 'Done',
    error: '',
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
          <span className="text-sm text-gray-400">{loading ? stageLabel[stage] : 'Click to upload or drag & drop'}</span>
          <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP</span>
          <input type="file" accept="image/*" onChange={handleUpload} disabled={loading} className="hidden" />
        </label>

        {(loading || stage === 'done') && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>{stageLabel[stage]}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1.5">
              <div
                className="bg-white h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {stage === 'error' && (
          <p className="mt-4 text-xs text-red-400 text-center">{error}</p>
        )}

        <div className="mt-6 p-4 bg-black/30 rounded-lg border border-white/10 min-h-24 max-h-64 overflow-y-auto overflow-x-hidden">
          {loading && <p className="text-xs text-gray-400 text-center animate-pulse">Processing…</p>}
          {!loading && text && <pre className="text-xs whitespace-pre-wrap font-mono text-gray-200">{text}</pre>}
          {!loading && !text && stage !== 'error' && <p className="text-xs text-gray-500 text-center">Extracted text will appear here</p>}
        </div>
      </div>
    </main>
  );
}
