import { useState, useEffect } from "react";
import { useApp }        from "../../context/AppContext.jsx";
import { useToast }      from "../../hooks/useToast.js";
import { mspApi, uploadApi, validateApi, reportApi } from "../../services/api.js";
import { StepBar }        from "../../components/common/StepBar.jsx";
import { Select }         from "../../components/common/Select.jsx";
import { DropZone }       from "../../components/common/DropZone.jsx";
import { ProgressBar }    from "../../components/common/ProgressBar.jsx";
import { ToastContainer } from "../../components/common/Toast.jsx";
import { ValidationTable } from "./ValidationTable.jsx";

// ── Card wrapper ───────────────────────────────────────────
function Card({ iconClass, title, locked, accentColor, children }) {
  return (
    <div className="db-card" style={accentColor ? { borderTop: `3px solid ${accentColor}` } : {}}>
      <div className="card-header-row">
        <div className="card-icon-box">
          <i className={`bi ${iconClass}`} style={{ fontSize: 16, color: "var(--color-primary)" }} />
        </div>
        <h2 className="card-title">{title}</h2>
        {locked && <span className="card-locked-badge"><i className="bi bi-lock-fill me-1" />Locked</span>}
      </div>
      {children}
    </div>
  );
}

// ── Export features ────────────────────────────────────────
function ExportFeature({ icon, title, desc, flagged }) {
  return (
    <div className={`export-feature ${flagged ? "flagged" : ""}`}>
      <i className={`bi ${icon} export-feature-icon`} style={{ color: flagged ? "#d97706" : "var(--color-primary)" }} />
      <span className="export-feature-title">{title}</span>
      <span className="export-feature-desc">{desc}</span>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────
export default function ValidatorPage() {
  const { state, actions } = useApp();
  const { toasts, toast }  = useToast();

  const [msps,    setMsps]    = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const { stage } = state;

  // Derive current step (0–4)
  const currentStep =
    !state.mspId || !state.clientId               ? 0
    : ["idle"].includes(stage)                    ? 1
    : stage === "excel_uploading"                 ? 1
    : stage === "excel_done"                      ? 2
    : ["pdf_uploading","pdf_done"].includes(stage)? 2
    : ["validating","validated"].includes(stage)  ? 3
    : stage === "exported"                        ? 4 : 1;

  const orgLocked = !["idle"].includes(stage) && stage !== "";

  // ── Load MSPs on mount ────────────────────────────────
  useEffect(() => {
    mspApi.getAll()
      .then((res) => setMsps(res.data))
      .catch(() => toast.error("Failed to load MSPs"));
  }, []);

  // ── Load clients when MSP changes ────────────────────
  useEffect(() => {
    if (!state.mspId) { setClients([]); return; }
    mspApi.getClients(state.mspId)
      .then((res) => setClients(res.data))
      .catch(() => toast.error("Failed to load clients"));
  }, [state.mspId]);

  // ── Handlers ─────────────────────────────────────────
  const handleMspChange = (id) => {
    const msp = msps.find((m) => m._id === id);
    actions.setMsp(id, msp?.name || "");
  };

  const handleClientChange = (id) => {
    const client = clients.find((c) => c._id === id);
    actions.setClient(id, client?.name || "");
    actions.setStage("idle");
  };

  const handleExcelFile = async (file) => {
    if (!state.clientId || !file) return;

    // Validate file extension first
    const allowedExtensions = ['xlsx', 'xls'];
    const fileExtension = file.name.split('.').pop().toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      toast.error('Only .xlsx and .xls file formats are allowed.');
      return;
    }

    actions.setExcelFile(file);
    actions.setStage("excel_uploading");
    actions.setProgress(0, "Uploading Excel file…");

    try {
      const res = await uploadApi.uploadExcel(
        file,
        state.mspId,
        state.clientId,
        (pct) =>
          actions.setProgress(
            pct,
            pct < 60 ? "Uploading Excel file…" : "Extracting records…"
          )
      );

      actions.excelDone({
        sessionId: res.data.sessionId,
        excelRecordId: res.data.excelRecordId,
        records: res.data.preview,
      });

      toast.success(
        `${res.data.totalRecords} records extracted and stored in MongoDB`
      );
    } catch (err) {
      actions.softReset();
      toast.error(err.message || "Excel upload failed");
    }
  };

  const handlePdfFile = async (file) => {
    if (stage !== "excel_done") return;
    actions.setPdfFile(file);
    actions.setStage("pdf_uploading");
    actions.setProgress(0, "Uploading PDF file…");

    try {
      const res = await uploadApi.uploadPdf(
        file, state.sessionId,
        (pct) => actions.setProgress(pct, pct < 50 ? "Uploading PDF…" : "Extracting PDF records…")
      );
      actions.pdfDone(res.data.records);
      toast.info(`${res.data.totalRecords} records extracted — ready to compare`);
    } catch (err) {
      actions.setStage("excel_done");
      toast.error(err.message);
    }
  };

  const handleValidate = async () => {
    actions.setStage("validating");
    actions.setProgress(0, "Comparing Excel ↔ PDF records…");

    // Simulate incremental progress during server call
    const timer = setInterval(() => {
      actions.setProgress(
        Math.min(state.progress + 15, 85),
        "Comparing Excel ↔ PDF records…"
      );
    }, 300);

    try {
      const res = await validateApi.compare(
        state.sessionId,
        state.pdfRecords,
        state.pdfFile?.name
      );
      clearInterval(timer);
      actions.setProgress(100, "Done");
      actions.validationDone({
        comparedRows:  res.data.comparedRows,
        matchedCount:  res.data.matchedCount,
        mismatchCount: res.data.mismatchCount,
      });

      res.data.mismatchCount > 0
        ? toast.warning(`${res.data.mismatchCount} mismatch(es) found — report flagged`)
        : toast.success("All records match perfectly!");
    } catch (err) {
      clearInterval(timer);
      actions.setStage("pdf_done");
      toast.error(err.message);
    }
  };

  const handleDownload = async () => {
    setLoading(true);
    try {
      await reportApi.download(state.sessionId);
      actions.markExported();
      toast.success("Report downloaded successfully!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    actions.softReset();
    setClients([]);
  };

  // ── Render ────────────────────────────────────────────
  return (
    <>
      <ToastContainer toasts={toasts} />

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Excel ↔ PDF Validator</h1>
          <p className="page-subtitle">
            Extract, compare, flag mismatches, and export a validated Excel report
          </p>
        </div>
        {["validated","exported"].includes(stage) && (
          <button
            className="btn-db btn-success"
            onClick={handleDownload}
            disabled={loading}
          >
            {loading
              ? <><i className="bi bi-hourglass-split" /> Generating…</>
              : <><i className="bi bi-download" /> {stage === "exported" ? "Re-download Report" : "Download Report"}</>
            }
          </button>
        )}
      </div>

      <StepBar current={currentStep} />

      {/* ── STEP 1: Organisation ── */}
      <Card iconClass="bi-building" title="Step 1 — Organisation Selection" locked={orgLocked && stage !== "idle"}>
        {orgLocked && stage !== "idle" && (
          <div className="locked-banner">
            <i className="bi bi-lock-fill" />
            Organisation is locked for this session.
            <button className="btn-reset" onClick={handleReset}>Reset Workflow</button>
          </div>
        )}
        <div className="row g-3">
          <div className="col-md-6">
            <Select
              id="msp-select"
              label="Managed Service Provider (MSP)"
              placeholder="— Select MSP —"
              options={msps}
              value={state.mspId}
              onChange={handleMspChange}
              locked={orgLocked && stage !== "idle"}
            />
          </div>
          <div className="col-md-6">
            <Select
              id="client-select"
              label="Client"
              placeholder={state.mspId ? "— Select Client —" : "Select MSP first"}
              options={clients}
              value={state.clientId}
              onChange={handleClientChange}
              disabled={!state.mspId}
              locked={orgLocked && stage !== "idle"}
            />
          </div>
        </div>
      </Card>

      {/* ── STEP 2: Excel Upload ── */}
      <Card iconClass="bi-file-earmark-spreadsheet" title="Step 2 — Upload Excel File">
        <DropZone
          label="Source Excel File (.xlsx / .xls)"
          accept=".xlsx,.xls"
          file={state.excelFile}
          onFile={handleExcelFile}
          disabled={!state.clientId}
          locked={["excel_uploading","pdf_uploading","pdf_done","validating","validated","exported"].includes(stage)}
          accentColor="#10b981"
          fileType="excel"
        />

        {stage === "excel_uploading" && (
          <ProgressBar pct={state.progress} label={state.progressLabel} color="#10b981" />
        )}

        {["excel_done","pdf_uploading","pdf_done","validating","validated","exported"].includes(stage) && (
          <div className="banner banner--success mt-3">
            <i className="bi bi-check-circle-fill flex-shrink-0" />
            <span>
              <strong>{state.excelRecords.length || "All"} records</strong> extracted and stored in MongoDB
              &nbsp;·&nbsp; Ready for validation
            </span>
          </div>
        )}
      </Card>

      {/* ── STEP 3: PDF Upload ── */}
      <Card iconClass="bi-file-earmark-pdf" title="Step 3 — Upload PDF File">
        <DropZone
          label="Validation PDF File (.pdf)"
          accept=".pdf"
          file={state.pdfFile}
          onFile={handlePdfFile}
          disabled={stage !== "excel_done"}
          locked={["validating","validated","exported"].includes(stage)}
          accentColor="#6366f1"
          fileType="pdf"
        />

        {stage === "pdf_uploading" && (
          <ProgressBar pct={state.progress} label={state.progressLabel} color="#6366f1" />
        )}

        {stage === "pdf_done" && (
          <>
            <div className="banner banner--info mt-3">
              <i className="bi bi-check-circle-fill flex-shrink-0" />
              <span>
                <strong>{state.pdfRecords.length} records</strong> extracted from PDF &nbsp;·&nbsp;
                Ready to compare against stored Excel data
              </span>
            </div>

            <div className="d-flex ai-c jc-sb gap-3 mt-4" style={{ flexWrap: "wrap" }}>
              <p className="text-muted text-small mb-0" style={{ flex: 1 }}>
                Click below to compare the PDF records against the stored Excel data.
                Any mismatches will be flagged in the final report.
              </p>
              <button className="btn-db btn-primary" onClick={handleValidate}>
                <i className="bi bi-arrow-left-right" />
                Validate &amp; Compare
              </button>
            </div>
          </>
        )}

        {stage === "validating" && (
          <ProgressBar pct={state.progress} label={state.progressLabel} color="#f59e0b" />
        )}
      </Card>

      {/* ── STEP 4: Validation Results ── */}
      {["validated","exported"].includes(stage) && (
        <Card
          iconClass="bi-clipboard2-check"
          title="Step 4 — Validation Results"
          accentColor={state.mismatchCount > 0 ? "#f59e0b" : "#10b981"}
        >
          {state.mismatchCount > 0 ? (
            <div className="banner banner--warning">
              <i className="bi bi-flag-fill flex-shrink-0" style={{ fontSize: 16 }} />
              <div>
                <strong>{state.mismatchCount} mismatch{state.mismatchCount !== 1 ? "es" : ""} detected</strong> between
                Excel and PDF records. Affected cells are highlighted below. The final report will include a flag column.
              </div>
            </div>
          ) : (
            <div className="banner banner--success">
              <i className="bi bi-check-circle-fill flex-shrink-0" style={{ fontSize: 16 }} />
              <div>
                <strong>All {state.comparedRows.length} records match</strong> perfectly between the Excel source and PDF.
              </div>
            </div>
          )}

          <div className="mt-4">
            <ValidationTable comparedRows={state.comparedRows} />
          </div>
        </Card>
      )}

      {/* ── STEP 5: Export ── */}
      {["validated","exported"].includes(stage) && (
        <Card iconClass="bi-file-earmark-arrow-down" title="Step 5 — Generate &amp; Download Report">
          <div className="export-grid">
            <ExportFeature
              icon="bi-table"
              title="Extracted Data"
              desc="All records from Excel source"
            />
            <ExportFeature
              icon="bi-arrow-left-right"
              title="Comparison Results"
              desc="Side-by-side Excel vs PDF"
            />
            <ExportFeature
              icon="bi-flag-fill"
              title={state.mismatchCount > 0 ? `Flag Column (${state.mismatchCount} flagged)` : "Flag Column (All clear)"}
              desc={state.mismatchCount > 0 ? "Mismatch rows marked" : "No flags required"}
              flagged={state.mismatchCount > 0}
            />
            <ExportFeature
              icon="bi-info-circle-fill"
              title="Metadata Header"
              desc="MSP, Client, session info"
            />
          </div>

          <div className="d-flex ai-c gap-3" style={{ flexWrap: "wrap" }}>
            <button
              className="btn-db btn-success btn-lg"
              onClick={handleDownload}
              disabled={loading}
            >
              {loading
                ? <><i className="bi bi-hourglass-split" /> Generating report…</>
                : <><i className="bi bi-download" /> {stage === "exported" ? "Re-download Excel Report" : "Download Final Excel Report"}</>
              }
            </button>

            {stage === "exported" && (
              <span style={{ fontSize: 13, color: "var(--color-success)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                <i className="bi bi-check-circle-fill" /> Exported successfully
              </span>
            )}
          </div>
        </Card>
      )}
    </>
  );
}
