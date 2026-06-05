import React, { useRef, useState } from 'react';
import axios from 'axios';
import { Camera, CheckCircle2, Loader2, Upload, X } from 'lucide-react';

const API = 'http://localhost:5000/api';

export default function OCRUpload({ onExtracted, onClose }) {
  const [preview, setPreview]   = useState(null);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');
  const fileRef = useRef();

  async function processFile(file) {
    if (!file) return;
    setError('');
    setResult(null);

    const reader = new FileReader();
    reader.onload = (e) => { setPreview(e.target.result); setFileName(file.name); };
    reader.readAsDataURL(file);

    setLoading(true);
    try {
      const form = new FormData();
      form.append('receipt', file);
      const res = await axios.post(`${API}/ocr`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 20000,
      });
      setResult(res.data);
    } catch {
      setError('OCR service unavailable — fill the form manually.');
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) processFile(file);
  }

  function applyToForm() {
    if (result) onExtracted(result);
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-blue-600" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Receipt OCR Scanner</h3>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500">
          <X size={16} />
        </button>
      </div>

      {/* Drop zone */}
      <div
        className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
        onClick={() => fileRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => processFile(e.target.files?.[0])}
        />
        {preview ? (
          <img src={preview} alt="Receipt" className="max-h-40 mx-auto rounded-lg object-contain" />
        ) : (
          <div className="space-y-2">
            <Upload size={32} className="mx-auto text-slate-400" />
            <p className="text-sm text-slate-500 dark:text-slate-400">Drop receipt image here or click to browse</p>
            <p className="text-xs text-slate-400">PNG, JPG, JPEG supported</p>
          </div>
        )}
      </div>

      {fileName && (
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{fileName}</p>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
          <Loader2 size={16} className="animate-spin" />
          Extracting data from receipt…
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-green-600 dark:text-green-400">
            <CheckCircle2 size={15} /> Extracted successfully
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ['Vendor',  result.vendor],
              ['Amount',  result.amount ? `₹ ${result.amount}` : '—'],
              ['Tax',     result.tax    ? `₹ ${result.tax}`    : '—'],
              ['Date',    result.date   || '—'],
            ].map(([k, v]) => (
              <div key={k} className="bg-slate-50 dark:bg-slate-700/60 rounded-lg px-3 py-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">{k}</p>
                <p className="font-semibold text-slate-800 dark:text-white truncate">{v}</p>
              </div>
            ))}
          </div>
          <button
            onClick={applyToForm}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Apply to Expense Form
          </button>
        </div>
      )}
    </div>
  );
}
