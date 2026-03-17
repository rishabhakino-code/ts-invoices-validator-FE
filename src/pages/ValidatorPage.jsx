import useValidator     from '../hooks/useValidator';
import StepBar          from '../components/validator/StepBar';
import OrgSelector      from '../components/validator/OrgSelector';
import DropZone         from '../components/validator/DropZone';
import ProgressBar      from '../components/validator/ProgressBar';
import ValidationTable  from '../components/validator/ValidationTable';
import ExportPanel      from '../components/validator/ExportPanel';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ValidatorPage() {
  const v = useValidator();

  const excelLocked = !['excel_done'].includes(v.stage) &&
    !['idle', 'excel_processing'].includes(v.stage);

  const pdfLocked = ['validating','validated','exported'].includes(v.stage);

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
      />

      <div className="page-header">
        <div>
          <h1 className="page-title">Excel ↔ PDF Validator</h1>
          <p className="page-subtitle">
            Upload Excel source data, compare against PDF, flag mismatches and download the validated report
          </p>
        </div>
        {['validated','exported'].includes(v.stage) && (
          <button className="btn btn-success-brand" onClick={v.handleExport}>
            <i className="bi bi-download" /> Download Report
          </button>
        )}
      </div>

      <StepBar current={v.currentStep} />

      {/* ── Step 1: Organisation ── */}
      <OrgSelector
        mspId={v.mspId}
        clientIds={v.clientIds}
        onMspChange={v.handleMspChange}
        onClientChange={v.handleClientChange}
        locked={v.orgLocked}
        onReset={v.reset}
      />

      {/* ── Step 2: Excel Upload ── */}
      <div className="db-card">
        <div className="db-card-header">
          <div className="db-card-icon" style={{ background: '#d1fae5', color: 'var(--excel-green)' }}>
            <i className="bi bi-file-earmark-excel" />
          </div>
          <h2 className="db-card-title">Step 2 — Upload Excel File</h2>
        </div>

        <DropZone
          label="Source Excel File (.xlsx / .xls)"
          accept=".xlsx,.xls"
          file={v.excelFile}
          onFile={v.handleExcelFile}
          disabled={v.clientIds.length === 0}
          locked={excelLocked}
          variant="excel"
        />

        {v.stage === 'excel_processing' && (
          <ProgressBar pct={v.progress} label={v.progressLabel} color="var(--excel-green)" />
        )}

        {/*{['excel_done','pdf_processing','pdf_done','validating','validated','exported'].includes(v.stage) && v.excelRows.length > 0 && (
          <div className="db-banner success mt-3">
            <i className="bi bi-check-circle-fill" />
            <strong>{v.excelRows.length} records</strong>&nbsp;extracted and ready for validation
          </div>
        )}*/}
        {['excel_done','pdf_processing','pdf_done','validating','validated','exported'].includes(v.stage) && v.excelRows.length > 0 && (
          <div className="db-banner success mt-3">
            <i className="bi bi-check-circle-fill" />
            <div>
              <strong>{v.excelRows.length} records</strong>&nbsp;extracted and ready for validation
              {/* Per-client breakdown — only shown when multiple clients selected */}
              {v.clientBreakdown?.length > 1 && (
                <div className="mt-1 d-flex flex-wrap gap-2">
                  {v.clientBreakdown.map(b => (
                    <span
                      key={b.clientId}
                      style={{
                        fontSize: '0.78rem',
                        background: 'rgba(0,0,0,0.06)',
                        borderRadius: '4px',
                        padding: '1px 8px'
                      }}
                    >
                      {b.clientName}: <strong>{b.rowCount}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Step 3: PDF Upload ── */}
      <div className="db-card">
        <div className="db-card-header">
          <div className="db-card-icon">
            <i className="bi bi-file-earmark-pdf" style={{ color: 'var(--primary)' }} />
          </div>
          <h2 className="db-card-title">Step 3 — Upload PDF File</h2>
        </div>

        <DropZone
          label="Validation PDF File (.pdf)"
          accept=".pdf"
          file={v.pdfFile}
          onFile={v.handlePdfFile}
          disabled={v.stage !== 'excel_done'}
          locked={pdfLocked}
          variant="pdf"
        />

        {v.stage === 'pdf_processing' && (
          <ProgressBar pct={v.progress} label={v.progressLabel} color="var(--primary)" />
        )}

        {v.stage === 'pdf_done' && (
          <div className="mt-3">
            <div className="db-banner info mb-3">
              <i className="bi bi-check-circle-fill" />
              <strong>{v.pdfRows.length} records</strong>&nbsp;extracted from PDF · Ready to compare
            </div>
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <p className="mb-0" style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                Click to compare PDF data against the stored Excel records and generate mismatch flags.
              </p>
              <button className="btn btn-primary-brand" onClick={v.handleValidate}>
                <i className="bi bi-arrow-left-right" /> Validate &amp; Compare
              </button>
            </div>
          </div>
        )}

        {v.stage === 'validating' && (
          <ProgressBar pct={v.progress} label={v.progressLabel} color="var(--warning)" />
        )}
      </div>

      {/* ── Step 4: Validation Results ── */}
      {['validated','exported'].includes(v.stage) && v.comparison && (
        <div className="db-card" style={{
          borderTop: `3px solid ${v.comparison.mismatchCount > 0 ? 'var(--warning)' : 'var(--success)'}`,
        }}>
          <div className="db-card-header">
            <div className="db-card-icon" style={{
              background: v.comparison.mismatchCount > 0 ? '#fef3c7' : '#d1fae5',
              color: v.comparison.mismatchCount > 0 ? 'var(--warning)' : 'var(--success)',
            }}>
              <i className={`bi ${v.comparison.mismatchCount > 0 ? 'bi-flag-fill' : 'bi-check-circle-fill'}`} />
            </div>
            <h2 className="db-card-title">Step 4 — Validation Results</h2>
          </div>

          {v.comparison.mismatchCount > 0 ? (
            <div className="db-banner warning mb-3">
              <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '1.1rem' }} />
              <div>
                <strong>{v.comparison.mismatchCount} mismatch{v.comparison.mismatchCount > 1 ? 'es' : ''} detected</strong>{' '}
                between Excel and PDF records. Highlighted rows will be flagged in the downloaded report.
              </div>
            </div>
          ) : (
            <div className="db-banner success mb-3">
              <i className="bi bi-check-circle-fill" style={{ fontSize: '1.1rem' }} />
              <div>
                <strong>All {v.comparison.totalRecords} records match</strong> perfectly between Excel and PDF sources.
              </div>
            </div>
          )}

          <ValidationTable comparison={v.comparison} />
        </div>
      )}

      {/* ── Step 5: Export ── */}
      {['validated','exported'].includes(v.stage) && (
        <ExportPanel comparison={v.comparison} onExport={v.handleExport} stage={v.stage} />
      )}
    </>
  );
}