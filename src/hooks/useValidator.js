import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import * as api from '../services/api';

export default function useValidator() {

  const [mspId,           setMspId]           = useState('');
  const [clientIds,       setClientIds]       = useState([]);
  const [excelFile,       setExcelFile]       = useState(null);
  const [pdfFile,         setPdfFile]         = useState(null);

  const [stage,           setStage]           = useState('idle');
  const [progress,        setProgress]        = useState(0);
  const [progressLabel,   setProgressLabel]   = useState('');

  const [excelRows,       setExcelRows]       = useState([]);
  const [pdfRows,         setPdfRows]         = useState([]);
  const [comparison,      setComparison]      = useState(null);
  const [recordId,        setRecordId]        = useState(null);
  const [clientBreakdown, setClientBreakdown] = useState([]);   // ← per-client row counts

  /* ───────── helpers ───────── */

  const animateProgress = (label, onDone) => {
    setProgressLabel(label);
    setProgress(0);
    const steps = [20, 42, 63, 81, 100];
    steps.forEach((p, i) =>
      setTimeout(() => {
        setProgress(p);
        if (p === 100 && onDone) onDone();
      }, (i + 1) * 380)
    );
  };

  const reset = useCallback(() => {
    setMspId('');
    setClientIds([]);
    setExcelFile(null);
    setPdfFile(null);
    setStage('idle');
    setProgress(0);
    setExcelRows([]);
    setPdfRows([]);
    setComparison(null);
    setRecordId(null);
    setClientBreakdown([]);   // ← reset
  }, []);

  const handleMspChange = useCallback((id) => {
    setMspId(id);
    setClientIds([]);
    setExcelFile(null);
    setPdfFile(null);
    setStage('idle');
    setExcelRows([]);
    setPdfRows([]);
    setComparison(null);
    setClientBreakdown([]);   // ← reset
  }, []);

  const handleClientChange = useCallback((ids) => {
    setClientIds(ids);
    setExcelFile(null);
    setPdfFile(null);
    setStage('idle');
    setExcelRows([]);
    setPdfRows([]);
    setComparison(null);
    setClientBreakdown([]);   // ← reset
  }, []);

  /* ───────── Excel Upload ───────── */

  const handleExcelFile = useCallback(async (file) => {

    if (clientIds.length === 0) return;

    setExcelFile(file);
    setPdfFile(null);
    setPdfRows([]);
    setStage('excel_processing');

    animateProgress('Extracting data from Excel…', async () => {
      try {
        const res = await api.uploadExcel(file, mspId, clientIds);

        if (!res || res.success === false) {
          setStage('idle');
          setExcelFile(null);
          toast.error(res?.message || "No records found for selected MSP and Client");
          return;
        }

        setExcelRows(res.data.rows);
        setRecordId(res.data.recordId);
        setClientBreakdown(res.data.breakdown || []);   // ← store breakdown
        setStage('excel_done');
        toast.success(`${res.data.rowCount} records extracted and stored`);

      } catch (err) {
        setStage('idle');
        setExcelFile(null);
        setClientBreakdown([]);
        toast.error(err?.response?.data?.message || err?.message || "Failed to upload Excel file");
      }
    });

  }, [clientIds, mspId]);

  /* ───────── PDF Upload ───────── */

  const handlePdfFile = useCallback(async (file) => {

    if (!['excel_done', 'pdf_done'].includes(stage)) return;

    setPdfFile(file);
    setStage('pdf_processing');

    animateProgress('Extracting data from PDF…', async () => {
      try {
        const res = await api.uploadPDF(file, mspId, clientIds);

        if (!res.success) {
          setStage('excel_done');
          setPdfFile(null);
          toast.error(res.message);
          return;
        }

        setPdfRows(res.data.rows);
        setStage('pdf_done');
        toast.success(`${res.data.rowCount} records extracted from PDF`);

      } catch (err) {
        setStage('excel_done');
        setPdfFile(null);
        toast.error(err?.response?.data?.message || err.message || 'Failed to upload PDF file');
      }
    });

  }, [stage, mspId, clientIds]);

  /* ───────── Validate ───────── */

  const handleValidate = useCallback(async () => {

    setStage('validating');

    animateProgress('Comparing Excel ↔ PDF records…', async () => {
      try {
        const res = await api.validateRecords(mspId, clientIds);

        if (!res.success) {
          setStage('pdf_done');
          toast.error(res.message);
          return;
        }

        setComparison(res.data);
        setStage('validated');

        const { mismatchCount } = res.data;
        if (mismatchCount > 0) {
          toast.warning(`${mismatchCount} mismatch${mismatchCount > 1 ? 'es' : ''} found — report flagged`);
        } else {
          toast.success('All records match perfectly!');
        }

      } catch (err) {
        setStage('pdf_done');
        toast.error(err?.response?.data?.message || err.message || 'Validation failed');
      }
    });

  }, [mspId, clientIds]);

  /* ───────── Export ───────── */

  const handleExport = useCallback(async () => {
    try {
      const blob = await api.downloadReport(mspId, clientIds);

      const url = URL.createObjectURL(new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `DataBridge_Report_${Date.now()}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);

      setStage('exported');
      toast.success('Report downloaded successfully!');

    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Export failed');
    }
  }, [mspId, clientIds]);

  /* ───────── Step Indicator ───────── */

  const currentStep =
    !mspId || clientIds.length === 0 ? 0
      : stage === 'idle'             ? 1
      : stage === 'excel_processing' ? 1
      : stage === 'excel_done'       ? 2
      : stage === 'pdf_processing'   ? 2
      : stage === 'pdf_done'         ? 2
      : ['validating', 'validated'].includes(stage) ? 3
      : stage === 'exported'         ? 4 : 1;

  const orgLocked = !['idle', 'excel_processing'].includes(stage);

  return {
    mspId,
    clientIds,
    excelFile,
    pdfFile,
    stage,
    progress,
    progressLabel,
    excelRows,
    pdfRows,
    comparison,
    recordId,
    clientBreakdown,   // ← exposed to UI
    currentStep,
    orgLocked,
    handleMspChange,
    handleClientChange,
    handleExcelFile,
    handlePdfFile,
    handleValidate,
    handleExport,
    reset,
  };
}