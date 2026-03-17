import { useState, useEffect, useCallback } from "react";
import { adminClientApi } from "../../services/api.js";
import { Modal, FormGroup, TextInput, ConfirmModal, IconBtn, SearchBar, SkeletonRows, EmptyState, Pagination, badge } from "./AdminPage.jsx";
import { ClientFormModal } from "./ClientTab.jsx";

/* ═══════════════════════════════════════════════════════════
   MSP FORM MODAL
═══════════════════════════════════════════════════════════ */
function MSPFormModal({ msp, onClose, onSave }) {
  const isEdit = !!msp;

  const [form,   setForm]   = useState({ name: msp?.name || "", code: msp?.code || "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "This field is required";
    if (!form.code.trim()) newErrors.code = "This field is required";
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
      title={isEdit ? "Edit MSP" : "Add New MSP"}
      subtitle={isEdit ? `Editing: ${msp.name}` : "Create a new Managed Service Provider"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormGroup label="MSP Name" required>
          <TextInput name="name" value={form.name} onChange={onChange}
            placeholder="e.g. NovaTech Solutions" error={errors.name} />
        </FormGroup>
        <FormGroup label="Short Code" required>
          <TextInput name="code" value={form.code} onChange={onChange}
            placeholder="e.g. NTS" error={errors.code} />
        </FormGroup>
        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border-light)",
        }}>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary-brand" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Create MSP"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════
   CLIENTS SIDE DRAWER
═══════════════════════════════════════════════════════════ */
function ClientsDrawer({ msp, msps, toast, onClose }) {
  const [clients,    setClients]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [editClient, setEditClient] = useState(null);
  const [delTarget,  setDelTarget]  = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminClientApi.getByMsp(msp._id);
      setClients((res.data || []).map(c => ({ ...c, msp: msp._id })));
    } catch {
      toast.error("Failed to load clients");
    } finally {
      setLoading(false);
    }
  }, [msp]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async form => {
    try {
      if (editClient) {
        await adminClientApi.update(editClient._id, form);
        toast.success("Client updated");
      } else {
        await adminClientApi.create({ ...form, msp: msp._id });
        toast.success("Client created successfully");
      }
      setShowForm(false); setEditClient(null); load();
    } catch (e) { toast.error(e.message); }
  };

  const handleDelete = async () => {
    try {
      await adminClientApi.remove(delTarget._id);
      toast.warning("Client deactivated");
      setDelTarget(null); load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <div
        style={{ position: "fixed", inset: 0, background: "rgba(12,11,20,0.4)", zIndex: 1040 }}
        onClick={onClose}
      />
      <div style={{
        position: "fixed", right: 0, top: 0, bottom: 0, width: 700,
        background: "var(--surface)", zIndex: 1045,
        boxShadow: "-6px 0 40px rgba(0,0,0,0.14)",
        display: "flex", flexDirection: "column",
        borderLeft: "1px solid var(--border)",
      }}>
        {/* Header */}
        <div style={{
          padding: "18px 24px", borderBottom: "1px solid var(--border-light)",
          display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0,
        }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={badge.code}>{msp.code}</span>
              <h4 style={{ fontSize: "1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                {msp.name}
              </h4>
            </div>
            <p style={{ fontSize: "0.775rem", color: "var(--text-muted)", margin: "4px 0 0" }}>
              {loading ? "Loading…" : `${clients.length} client${clients.length !== 1 ? "s" : ""}`}
              &nbsp;·&nbsp;Click a row to edit
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="btn btn-primary-brand btn-sm"
              onClick={() => { setEditClient(null); setShowForm(true); }}>
              <i className="bi bi-plus-lg me-1" /> Add Client
            </button>
            <button onClick={onClose} style={{
              background: "var(--surface-2)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)", width: 32, height: 32,
              cursor: "pointer", display: "flex", alignItems: "center",
              justifyContent: "center", color: "var(--text-muted)",
            }}>
              <i className="bi bi-x-lg" style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {loading ? (
            <SkeletonRows count={4} cols={5} />
          ) : clients.length === 0 ? (
            <EmptyState icon="bi-people" text="No clients yet. Click 'Add Client' to create the first one." />
          ) : (
            <div className="table-scroll">
              <table className="db-table">
                <thead>
                  <tr><th>Name</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c._id} style={{ cursor: "pointer" }}
                      onClick={() => { setEditClient(c); setShowForm(true); }}>
                      <td><span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{c.name}</span></td>
                      <td>
                        <span style={c.isActive ? badge.active : badge.inactive}>
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <IconBtn icon="bi-pencil" color="var(--primary)"
                            onClick={() => { setEditClient(c); setShowForm(true); }} title="Edit" />
                          <IconBtn icon="bi-trash" color="var(--danger)"
                            onClick={() => setDelTarget(c)} title="Deactivate" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <ClientFormModal
          client={editClient} msps={msps} defaultMspId={msp._id}
          onClose={() => { setShowForm(false); setEditClient(null); }}
          onSave={handleSave}
        />
      )}
      {delTarget && (
        <ConfirmModal
          title="Deactivate Client"
          message={`"${delTarget.name}" will be deactivated and hidden from all dropdowns. Historical data is preserved.`}
          onConfirm={handleDelete}
          onClose={() => setDelTarget(null)}
        />
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════
   MSP TABLE
═══════════════════════════════════════════════════════════ */
function MSPTable({ msps, clientCountMap, loading, onEdit, onDelete, onViewClients }) {
  if (loading) return <SkeletonRows count={4} cols={6} />;
  if (!msps.length) return (
    <EmptyState icon="bi-building" text="No MSPs found. Click 'Add MSP' to get started." />
  );

  return (
    <div className="table-scroll">
      <table className="db-table">
        <thead>
          <tr><th>MSP Name</th><th>Clients</th><th>Status</th><th>Created</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {msps.map(m => (
            <tr key={m._id}>
              <td>
                <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.835rem" }}>
                  {m.name}
                </span>
              </td>
              <td>
                <button
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 0,
                    color: "var(--primary)", fontWeight: 700, fontSize: "0.8rem",
                    display: "flex", alignItems: "center", gap: 5 }}
                  onClick={() => onViewClients(m)}
                >
                  <i className="bi bi-people-fill" />
                  {clientCountMap[m._id] ?? 0} client{(clientCountMap[m._id] ?? 0) !== 1 ? "s" : ""}
                </button>
              </td>
              <td>
                <span style={m.isActive ? badge.active : badge.inactive}>
                  {m.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td style={{ color: "var(--text-muted)" }}>
                {new Date(m.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
              </td>
              <td>
                <div style={{ display: "flex", gap: 6 }}>
                  <IconBtn icon="bi-pencil" color="var(--primary)" onClick={() => onEdit(m)}   title="Edit MSP" />
                  <IconBtn icon="bi-trash"  color="var(--danger)"  onClick={() => onDelete(m)} title="Deactivate MSP" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MSP TAB  (exported default — used by AdminPage)
═══════════════════════════════════════════════════════════ */
export default function MspTab({
  msps, allMsps, clientCountMap, loading,
  mspSearch, onMspSearchChange,
  page, totalPages, onPageChange,
  onSave, onDelete,
  toast,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editMsp,  setEditMsp]  = useState(null);
  const [delMsp,   setDelMsp]   = useState(null);
  const [viewMsp,  setViewMsp]  = useState(null);

  const handleSave = async (form) => {
    await onSave(form, editMsp);
    setShowForm(false);
    setEditMsp(null);
  };

  const handleDelete = async () => {
    await onDelete(delMsp);
    setDelMsp(null);
  };

  return (
    <>
      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <SearchBar value={mspSearch} onChange={onMspSearchChange} placeholder="Search MSPs…" />
        <button className="btn btn-primary-brand btn-sm"
          onClick={() => { setEditMsp(null); setShowForm(true); }}>
          <i className="bi bi-plus-lg me-1" /> Add MSP
        </button>
      </div>

      {/* Info banner */}
      <div className="db-banner info" style={{
        marginBottom: 16, borderRadius: 0, borderLeft: "none", borderRight: "none", borderTop: "none",
      }}>
        <i className="bi bi-diagram-3-fill flex-shrink-0" />
        <div>
          <strong>One-to-Many Relationship:</strong>&nbsp;
          Each MSP can have unlimited Clients. A client name must be unique within its MSP,
          but the same name can exist under different MSPs.&nbsp;<br />
          Click the <i className="bi bi-people-fill" /> count on any row to view and manage its clients.
        </div>
      </div>

      <MSPTable
        msps={msps} clientCountMap={clientCountMap} loading={loading}
        onEdit={m => { setEditMsp(m); setShowForm(true); }}
        onDelete={m => setDelMsp(m)}
        onViewClients={m => setViewMsp(m)}
      />

      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />

      {showForm && (
        <MSPFormModal msp={editMsp}
          onClose={() => { setShowForm(false); setEditMsp(null); }}
          onSave={handleSave} />
      )}

      {delMsp && (
        <ConfirmModal
          title="Deactivate MSP"
          message={`Deactivating "${delMsp.name}" will also deactivate all its clients. Historical records are preserved.`}
          onConfirm={handleDelete}
          onClose={() => setDelMsp(null)}
        />
      )}

      {viewMsp && (
        <ClientsDrawer msp={viewMsp} msps={allMsps} toast={toast} onClose={() => setViewMsp(null)} />
      )}
    </>
  );
}