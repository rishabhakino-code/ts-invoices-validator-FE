export function ValidationTable({ comparedRows }) {
  if (!comparedRows?.length) return null;

  const matched   = comparedRows.filter((r) => r.matched).length;
  const mismatched = comparedRows.filter((r) => !r.matched).length;

  return (
    <div>
      {/* Summary chips */}
      <div className="summary-chips">
        <span className="chip" style={{ background: "rgba(16,185,129,.1)", color: "#059669" }}>
          <i className="bi bi-check-circle-fill" /> {matched} Matched
        </span>
        <span className="chip" style={{ background: "rgba(245,158,11,.1)", color: "#d97706" }}>
          <i className="bi bi-flag-fill" /> {mismatched} Mismatch{mismatched !== 1 ? "es" : ""}
        </span>
        <span className="chip" style={{ background: "rgba(99,102,241,.1)", color: "#6366f1" }}>
          <i className="bi bi-table" /> {comparedRows.length} Total
        </span>
      </div>

      <div className="table-scroll">
        <table className="val-table">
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
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {comparedRows.map((row, i) => (
              <tr key={i} className={!row.matched ? "row-mismatch" : ""}>
                <td>{row.rowIndex}</td>
                <td>{row.date}</td>
                <td>{row.category}</td>
                <td className={row.mismatches?.includes("hours") ? "cell-excel-mismatch" : ""}>
                  {row.excel?.hours ?? "—"}
                </td>
                <td className={row.mismatches?.includes("hours") ? "cell-pdf-mismatch" : ""}>
                  {row.pdf?.hours ?? "—"}
                </td>
                <td className={row.mismatches?.includes("technician") ? "cell-excel-mismatch" : ""}>
                  {row.excel?.technician ?? "—"}
                </td>
                <td className={row.mismatches?.includes("technician") ? "cell-pdf-mismatch" : ""}>
                  {row.pdf?.technician ?? "—"}
                </td>
                <td className={row.mismatches?.includes("cost") ? "cell-excel-mismatch" : ""}>
                  {row.excel?.cost != null ? `$${Number(row.excel.cost).toFixed(2)}` : "—"}
                </td>
                <td className={row.mismatches?.includes("cost") ? "cell-pdf-mismatch" : ""}>
                  {row.pdf?.cost != null ? `$${Number(row.pdf.cost).toFixed(2)}` : "—"}
                </td>
                <td>
                  {row.matched ? (
                    <span className="flag-badge flag-badge--match">
                      <i className="bi bi-check-lg me-1" />Match
                    </span>
                  ) : (
                    <span className="flag-badge flag-badge--fail">
                      <i className="bi bi-flag-fill me-1" />
                      {row.mismatches?.join(", ")}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
