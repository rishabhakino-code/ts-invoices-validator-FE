import { useState, useRef, useCallback } from 'react';

export default function DropZone({ label, accept, file, onFile, disabled, locked, variant = 'excel' }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = useCallback(e => {
    e.preventDefault();
    setDragging(false);
    if (disabled || locked) return;
    const f = e.dataTransfer.files[0];
    if (f) onFile(f);
  }, [disabled, locked, onFile]);

  const classes = [
    'drop-zone',
    dragging ? 'dragging' : '',
    disabled ? 'disabled' : '',
    locked   ? 'locked'   : '',
    file     ? `filled ${variant}` : '',
  ].filter(Boolean).join(' ');

  const accentColor = variant === 'excel' ? 'var(--excel-green)' : 'var(--pdf-indigo)';
  const fileTypeLabel = variant === 'excel' ? 'XLS' : 'PDF';
  const acceptLabel   = variant === 'excel' ? '.xlsx, .xls files' : '.pdf files';

  return (
    <div>
      {label && <label className="db-label">{label}</label>}
      <div
        className={classes}
        onDragOver={e => { e.preventDefault(); !disabled && !locked && setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && !locked && inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={e => { const f = e.target.files[0]; if (f) onFile(f); e.target.value = ''; }}
        />

        {locked ? (
          <div className="drop-zone-inner">
            <i className="bi bi-lock" style={{ fontSize: '1.6rem', color: '#d1d5db', marginBottom: 8 }} />
            <p className="drop-zone-text" style={{ color: 'var(--text-faint)' }}>Complete the previous step first</p>
          </div>
        ) : file ? (
          <div className="drop-zone-file">
            <div className="file-icon-box" style={{ background: accentColor + '18' }}>
              <FileTypeIcon type={fileTypeLabel} color={accentColor} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="file-name">{file.name}</p>
              <p className="file-size">{(file.size / 1024).toFixed(1)} KB · Click to replace</p>
            </div>
            <span className="file-loaded-badge" style={{ background: accentColor + '18', color: accentColor }}>
              Loaded
            </span>
          </div>
        ) : (
          <div className="drop-zone-inner">
            <UploadIcon color={disabled ? '#d1d5db' : accentColor} />
            <p className="drop-zone-text" style={{ color: disabled ? 'var(--text-faint)' : undefined }}>
              Drop file here, or{' '}
              <span style={{ color: disabled ? 'var(--text-faint)' : accentColor, fontWeight: 600 }}>browse</span>
            </p>
            <p className="drop-zone-hint">{acceptLabel}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function UploadIcon({ color }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" style={{ marginBottom: 8 }}>
      <path d="M17 6v18M9 15l8-7 8 7M5 27h24" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function FileTypeIcon({ type, color }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect width="28" height="28" rx="5" fill={color + '25'}/>
      <path d="M7 6h9l5 5v11a1 1 0 01-1 1H8a1 1 0 01-1-1V7a1 1 0 011-1z" fill={color} opacity=".8"/>
      <path d="M16 6v5h5" fill={color} opacity=".4"/>
      <text x="7.5" y="20" fontSize="5.5" fontWeight="800" fill="#fff" fontFamily="monospace">{type}</text>
    </svg>
  );
}
