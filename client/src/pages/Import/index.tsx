import React, { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import apiService from '../../services/api';
import { Upload, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

const MONTHS = ['July', 'August', 'September'];

export function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [month, setMonth] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: () => apiService.importCSV(file!, month || undefined),
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.name.endsWith('.csv')) setFile(f);
  };

  const selectClass = `
    bg-[#1e293b] border border-[#334155] text-slate-200 text-sm rounded-lg
    px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer
  `;

  return (
    <div style={{ padding: '28px 32px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>Import CSV</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
          Upload PBL implementation data for July, August, or September
        </p>
      </div>

      <div style={{ maxWidth: 600 }}>
        {/* Expected format */}
        <div className="card p-5" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <FileText size={15} color="#818cf8" />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#cbd5e1' }}>Expected CSV Columns</p>
          </div>
          <div style={{ background: '#172033', borderRadius: 8, padding: '10px 14px', fontFamily: 'monospace', fontSize: 12, color: '#94a3b8', overflowX: 'auto' }}>
            school_code, school_name, district, block, grade, subject,<br />
            enrolled_students, attended_students, participation_status, evidence_submitted
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 12, color: '#475569' }}>
            participation_status and evidence_submitted accept: true/false, yes/no, 1/0
          </p>
        </div>

        {/* Month selector */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Month Override (optional — auto-detected from filename)
          </label>
          <select className={selectClass} value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">Auto-detect from filename</option>
            {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `2px dashed ${file ? '#6366f1' : '#334155'}`,
            borderRadius: 12,
            padding: '40px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: file ? 'rgba(99,102,241,0.05)' : 'transparent',
            transition: 'all 0.2s',
            marginBottom: 16,
          }}
        >
          <Upload size={28} color={file ? '#818cf8' : '#475569'} style={{ marginBottom: 12 }} />
          {file ? (
            <>
              <p style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 600, color: '#818cf8' }}>{file.name}</p>
              <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{(file.size / 1024).toFixed(1)} KB — Click to change</p>
            </>
          ) : (
            <>
              <p style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 500, color: '#94a3b8' }}>Drop CSV file here or click to browse</p>
              <p style={{ margin: 0, fontSize: 12, color: '#475569' }}>Supports .csv files only</p>
            </>
          )}
          <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>

        <button
          disabled={!file || mutation.isPending}
          onClick={() => mutation.mutate()}
          style={{
            width: '100%',
            background: file ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#1e293b',
            color: file ? 'white' : '#475569',
            border: 'none',
            borderRadius: 8,
            padding: '12px',
            fontSize: 14,
            fontWeight: 600,
            cursor: file ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.2s',
          }}
        >
          <Upload size={16} />
          {mutation.isPending ? 'Importing...' : 'Import CSV'}
        </button>

        {mutation.isSuccess && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={15} color="#4ade80" />
            <p style={{ margin: 0, fontSize: 13, color: '#4ade80' }}>
              Successfully imported {mutation.data.recordsImported} records.
            </p>
          </div>
        )}

        {mutation.isError && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={15} color="#f87171" />
            <p style={{ margin: 0, fontSize: 13, color: '#f87171' }}>Import failed. Check file format and try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}
