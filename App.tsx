
import React, { useState, useCallback, useRef } from 'react';
import { FileData } from './types';
import LoadingSpinner from './components/LoadingSpinner';
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;


const App: React.FC = () => {
  const [file, setFile] = useState<FileData | null>(null);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setFile({
        name: selectedFile.name,
        base64,
        mimeType: selectedFile.type || 'text/plain',
      });

      try {
  const formData = new FormData();
  formData.append("file", selectedFile);

  axios.post(`${API_URL}/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
} catch (err) {
  setError("File upload failed");
}

      setError(null);
      setAnswer(null); // Clear previous answers when new file is uploaded
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !query.trim()) return;

    setIsLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const response = await axios.post(`${API_URL}/query`, {
  question: query,
});

setAnswer(response.data.Final_answer);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetFile = () => {
    setFile(null);
    setAnswer(null);
    setQuery('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 md:p-12">
      <div className="w-full max-w-2xl flex flex-col space-y-8">
        
        {/* Header Section */}
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-light tracking-tight text-slate-900">Document Intel</h1>
          <p className="text-slate-500 font-light">Minimalist RAG Assistant powered by Gemini 3</p>
        </header>

        {/* Upload & Query Section */}
        <main className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm space-y-8 transition-all duration-300">
          
          {/* File Upload Field */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Step 1: Upload Document</label>
            {!file ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group cursor-pointer border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center hover:border-slate-400 transition-colors flex flex-col items-center justify-center space-y-2"
              >
                <svg className="w-8 h-8 text-slate-300 group-hover:text-slate-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm text-slate-500">Click to upload PDF or TXT</span>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange} 
                  accept=".pdf,.txt" 
                  className="hidden" 
                />
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 truncate max-w-[200px] md:max-w-xs">{file.name}</p>
                    <p className="text-xs text-slate-400">Ready for analysis</p>
                  </div>
                </div>
                <button 
                  onClick={resetFile}
                  className="text-xs text-slate-400 hover:text-red-500 transition-colors font-medium"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Query Field */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Step 2: Ask Anything</label>
            <form onSubmit={handleSubmit} className="relative">
              <input 
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={file ? "What's in this document?" : "Please upload a file first"}
                disabled={!file || isLoading}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-5 pr-14 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button 
                type="submit"
                disabled={!file || !query.trim() || isLoading}
                className="absolute right-2 top-2 h-10 w-10 flex items-center justify-center bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:hover:bg-slate-900"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
            </form>
          </div>

          {/* Answer Area */}
          {(answer || isLoading || error) && (
            <div className="pt-4 border-t border-slate-100 animate-in fade-in duration-500">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-4">Response</label>
              
              {isLoading && (
                <div className="py-8 flex flex-col items-center justify-center space-y-3">
                  <LoadingSpinner />
                  <p className="text-xs text-slate-400 font-light italic">Synthesizing document intelligence...</p>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm">
                  {error}
                </div>
              )}

              {answer && !isLoading && (
                <div className="prose prose-slate max-w-none">
                  <div className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 text-slate-700 leading-relaxed text-sm whitespace-pre-wrap">
                    {answer}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="text-center">
          <p className="text-xs text-slate-300 font-light">
            Built with React & Gemini API
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
