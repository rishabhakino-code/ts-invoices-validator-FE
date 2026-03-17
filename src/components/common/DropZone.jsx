import { useState, useRef, useCallback } from "react";

export function DropZone({ label, accept, file, onFile, disabled, locked, accentColor = "#6366f1", fileType = "excel" }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || locked) return;
    const f = e.dataTransfer.files[0];
    if (f) onFile(f);
  }, [disabled, locked, onFile]);

  const classes = [
    "drop-zone",
    dragging         ? "drop-zone--dragging" : "",
    disabled         ? "drop-zone--disabled" : "",
    locked           ? "drop-zone--locked"   : "",
    file && !locked  ? "drop-zone--filled"   : "",
  ].filter(Boolean).join(" ");

  return (
    <div>
      <div className="field-label mb-2">{label}</div>
      <div
        className={classes}
        onDragOver={(e) => { e.preventDefault(); !disabled && !locked && setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && !locked && inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files[0]; if (f) onFile(f); }}
        />

        {locked ? (
          <div className="dz-inner">
            <i className="bi bi-lock-fill" style={{ fontSize: 28, color: "#d1d5db" }} />
            <p className="dz-text" style={{ color: "#9ca3af" }}>Complete the previous step first</p>
          </div>
        ) : file ? (
          <div className="dz-file-row">
            <div className="dz-file-icon" style={{ background: accentColor + "18" }}>
              <i
                className={fileType === "pdf" ? "bi bi-file-earmark-pdf-fill" : "bi bi-file-earmark-spreadsheet-fill"}
                style={{ fontSize: 24, color: accentColor }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="dz-file-name">{file.name}</div>
              <div className="dz-file-size">{(file.size / 1024).toFixed(1)} KB &middot; Click to replace</div>
            </div>
            <span className="dz-file-badge" style={{ background: accentColor + "18", color: accentColor }}>
              Loaded
            </span>
          </div>
        ) : (
          <div className="dz-inner">
            <i
              className="bi bi-cloud-arrow-up"
              style={{ fontSize: 34, color: disabled ? "#d1d5db" : accentColor }}
            />
            <p className="dz-text" style={{ color: disabled ? "#9ca3af" : undefined }}>
              Drop {fileType === "pdf" ? "PDF" : "Excel"} file here, or{" "}
              <span style={{ color: disabled ? "#9ca3af" : accentColor, fontWeight: 600 }}>browse</span>
            </p>
            <p className="dz-hint">
              {fileType === "pdf" ? ".pdf files only" : ".xlsx and .xls files"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
