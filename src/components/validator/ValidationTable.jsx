export default function ValidationTable({ comparison }) {
  if (!comparison) return null;

  const { compared, totalRecords, matchedCount, mismatchCount } = comparison;

  return (
    <div>
      {/* Summary */}
      <div className="val-summary">
        <span className="val-chip" style={{ background: '#d1fae5', color: '#065f46' }}>
          <i className="bi bi-check-circle-fill me-1" /> {matchedCount} Matched
        </span>
        <span className="val-chip" style={{ background: '#fef3c7', color: '#92400e' }}>
          <i className="bi bi-flag-fill me-1" /> {mismatchCount} Mismatch{mismatchCount !== 1 ? 'es' : ''}
        </span>
        <span className="val-chip" style={{ background: 'var(--primary-bg)', color: 'var(--primary)' }}>
          <i className="bi bi-table me-1" /> {totalRecords} Total Records
        </span>
      </div>

      <div className="table-scroll">
        <table className="db-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Category</th>
              <th>Hours (Excel)</th>
              <th>Hours (PDF)</th>
              <th>Technician (Excel)</th>
              <th>Technician (PDF)</th>
              <th>Cost (Excel)</th>
              <th>Cost (PDF)</th>
              <th>Status / Flag</th>
            </tr>
          </thead>
          <tbody>
            {compared.map((r, i) => (
              <tr key={i} className={!r.matched ? 'mismatch-row' : ''}>
                <td className="mono">{r.id}</td>
                <td>{r.date}</td>
                <td>{r.category}</td>

                <td className={r.mismatches?.includes('hours') ? 'cell-excel-mismatch' : ''}>
                  {r.excelHours}
                </td>
                <td className={r.mismatches?.includes('hours') ? 'cell-pdf-mismatch' : ''}>
                  {r.pdfHours}
                </td>

                <td className={r.mismatches?.includes('technician') ? 'cell-excel-mismatch' : ''}>
                  {r.excelTechnician}
                </td>
                <td className={r.mismatches?.includes('technician') ? 'cell-pdf-mismatch' : ''}>
                  {r.pdfTechnician}
                </td>

                <td className={r.mismatches?.includes('cost') ? 'cell-excel-mismatch' : ''}>
                  ${Number(r.excelCost).toFixed(2)}
                </td>
                <td className={r.mismatches?.includes('cost') ? 'cell-pdf-mismatch' : ''}>
                  ${Number(r.pdfCost).toFixed(2)}
                </td>

                <td>
                  {r.matched
                    ? <span className="flag-badge match"><i className="bi bi-check-lg me-1" />Match</span>
                    : <span className="flag-badge mismatch">
                        <i className="bi bi-flag-fill me-1" />
                        {r.mismatches?.join(', ')}
                      </span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
