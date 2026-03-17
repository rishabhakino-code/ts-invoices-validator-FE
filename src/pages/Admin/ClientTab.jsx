import { useState, useEffect } from "react";
import { Modal, FormGroup, TextInput, SelectInput,ConfirmModal, IconBtn, SearchBar, SkeletonRows, EmptyState, Pagination, badge } from "./AdminPage.jsx";

/* ═══════════════════════════════════════════════════════════
   CLIENT FORM MODAL
═══════════════════════════════════════════════════════════ */
export const INDUSTRIES = [
  "Finance", "Retail", "Technology", "Healthcare", "Legal", "Logistics",
  "Media", "Energy", "Manufacturing", "Hospitality", "Insurance",
  "Aviation", "Cybersecurity", "Education", "Government", "Other",
];

export function ClientFormModal({ client, msps, defaultMspId, onClose, onSave }) {
  const isEdit = !!client;

  const [form,   setForm]   = useState({ name: "", msp: "", code: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      name: client?.name || "",
      msp:  String(client?.msp?._id || client?.msp || defaultMspId || ""),
      code: client?.code || "",
    });
  }, [client, defaultMspId]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.msp)        newErrors.msp  = "This field is required";
    if (!form.name.trim()) newErrors.name = "This field is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <Modal
      title={isEdit ? "Edit Client" : "Add New Client"}
      subtitle={isEdit ? `Editing: ${client.name}` : "Create a new client under an MSP"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormGroup label="Parent MSP" required>
          <SelectInput name="msp" value={form.msp} onChange={onChange}
            options={msps} placeholder="— Select MSP —" error={errors.msp} />
        </FormGroup>
        <FormGroup label="Client Name" required>
          <TextInput name="name" value={form.name} onChange={onChange}
            placeholder="e.g. Apex Retail Group" error={errors.name} />
        </FormGroup>
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border-light)",
        }}>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary-brand" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Client"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════
   CLIENT TABLE
═══════════════════════════════════════════════════════════ */
function ClientTable({ clients, msps, loading, onEdit, onDelete }) {
  if (loading) return <SkeletonRows count={5} cols={7} />;
  if (!clients.length) return (
    <EmptyState icon="bi-person-badge" text="No clients found. Adjust the filter or add a new client." />
  );

  const mspMap = Object.fromEntries(msps.map(m => [m._id, m]));

  return (
    <div className="table-scroll">
      <table className="db-table">
        <thead>
          <tr><th>Client Name</th><th>MSP</th><th>Status</th><th>Created</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {clients.map(c => {
            const msp = mspMap[c.msp?._id || c.msp];
            return (
              <tr key={c._id}>
                <td>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.835rem" }}>
                    {c.name}
                  </span>
                </td>
                <td>
                  {msp ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: "var(--text-muted)", fontSize: "0.775rem" }}>{msp.name}</span>
                    </div>
                  ) : "—"}
                </td>
                <td>
                  <span style={c.isActive ? badge.active : badge.inactive}>
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={{ color: "var(--text-muted)" }}>
                  {new Date(c.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <IconBtn icon="bi-pencil" color="var(--primary)" onClick={() => onEdit(c)}   title="Edit Client" />
                    <IconBtn icon="bi-trash"  color="var(--danger)"  onClick={() => onDelete(c)} title="Deactivate Client" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   CLIENT TAB  (exported default — used by AdminPage)
═══════════════════════════════════════════════════════════ */
export default function ClientTab({
  clients, msps, loading,
  clientSearch, onClientSearchChange,
  filterMsp, onFilterMspChange,
  page, totalPages, onPageChange,
  onSave, onDelete,
}) {
  const [showForm,   setShowForm]   = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [delClient,  setDelClient]  = useState(null);

  const handleSave = async (form) => {
    await onSave(form, editClient);
    setShowForm(false);
    setEditClient(null);
  };

  const handleDelete = async () => {
    await onDelete(delClient);
    setDelClient(null);
  };

  return (
    <>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <select
          value={filterMsp} onChange={e => onFilterMspChange(e.target.value)}
          className="db-select form-select"
          style={{ width: 210, height: 36, fontSize: "0.835rem" }}
        >
          <option value="">All MSPs</option>
          {msps.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <SearchBar value={clientSearch} onChange={onClientSearchChange} placeholder="Search clients…" />
        <button className="btn btn-primary-brand btn-sm"
          onClick={() => { setEditClient(null); setShowForm(true); }}>
          <i className="bi bi-plus-lg me-1" /> Add Client
        </button>
      </div>

      <ClientTable
        clients={clients} msps={msps} loading={loading}
        onEdit={c => { setEditClient(c); setShowForm(true); }}
        onDelete={c => setDelClient(c)}
      />

      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />

      {showForm && (
        <ClientFormModal
          client={editClient} msps={msps}
          onClose={() => { setShowForm(false); setEditClient(null); }}
          onSave={handleSave}
        />
      )}

      {delClient && (
        <ConfirmModal
          title="Deactivate Client"
          message={`"${delClient.name}" will be deactivated and hidden from dropdowns. Historical records are preserved.`}
          onConfirm={handleDelete}
          onClose={() => setDelClient(null)}
        />
      )}
    </>
  );
}