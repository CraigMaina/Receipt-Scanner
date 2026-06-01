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
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-zinc-950 text-white">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl w-full max-w-md shadow-2xl">
        <h1 className="text-2xl font-bold mb-6 text-center">Receipt Scanner API</h1>
        
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleUpload}
          disabled={loading}
          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
        />

        {loading && <p className="mt-4 text-center text-sm text-gray-300">Scanning receipt...</p>}
        
        {text && (
          <div className="mt-6 p-4 bg-black/30 rounded-lg border border-white/10 max-h-64 overflow-y-auto overflow-x-hidden">
            <pre className="text-xs whitespace-pre-wrap font-mono">{text}</pre>
          </div>
        )}
      </div>
    </main>
  );
}
