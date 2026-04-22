import React, { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  getInvoices,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  uploadInvoiceFile,
  type Invoice,
  type InvoicePayload,
} from "@/services/invoiceService";
import { getClients } from "@/services/clientService";
import {
  Plus,
  Pencil,
  Trash2,
  UploadCloud,
  X,
  RefreshCw,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STATUS_OPTIONS = ["PENDING", "PAID", "OVERDUE", "CANCELLED"] as const;
type StatusOption = typeof STATUS_OPTIONS[number];

const STATUS_STYLES: Record<string, string> = {
  PAID: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  OVERDUE: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Client = { id: string | number; name: string };

type InvoiceFormState = {
  invoiceNumber: string;
  clientId: string;
  date: string;
  amount: string;
  status: StatusOption;
  notes: string;
};

const EMPTY_FORM: InvoiceFormState = {
  invoiceNumber: "",
  clientId: "",
  date: "",
  amount: "",
  status: "PENDING",
  notes: "",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(d?: string | null) {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString();
}

function formatAmount(n?: number | null) {
  if (n == null) return "—";
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function invoiceToForm(inv: Invoice, clients: Client[]): InvoiceFormState {
  const clientId =
    inv.clientId != null
      ? String(inv.clientId)
      : clients.find((c) => c.name === inv.clientName)
        ? String(clients.find((c) => c.name === inv.clientName)!.id)
        : "";

  return {
    invoiceNumber: inv.invoiceNumber ?? "",
    clientId,
    date: inv.date ? inv.date.slice(0, 10) : "",
    amount: inv.amount != null ? String(inv.amount) : "",
    status: (inv.status as StatusOption) ?? "PENDING",
    notes: inv.notes ?? "",
  };
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status?: string | null }) {
  const s = status?.toUpperCase() ?? "PENDING";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[s] ?? "bg-gray-100 text-gray-500"}`}
    >
      {s}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function InvoicesPage() {
  // ── Data ──────────────────────────────────────────────────────────────────
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(true);

  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  // ── Modals ────────────────────────────────────────────────────────────────
  const [invoiceModal, setInvoiceModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    invoice?: Invoice;
  }>({ open: false, mode: "create" });

  const [deleteModal, setDeleteModal] = useState<{
    open: boolean;
    invoice?: Invoice;
  }>({ open: false });

  const [uploadModal, setUploadModal] = useState<{
    open: boolean;
    invoice?: Invoice;
  }>({ open: false });

  // ── Form ──────────────────────────────────────────────────────────────────
  const [form, setForm] = useState<InvoiceFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // ── Delete ────────────────────────────────────────────────────────────────
  const [deleting, setDeleting] = useState(false);

  // ── Upload ────────────────────────────────────────────────────────────────
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Status inline ─────────────────────────────────────────────────────────
  const [statusUpdatingId, setStatusUpdatingId] = useState<
    string | number | null
  >(null);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadInvoices = async () => {
    try {
      setLoadingInvoices(true);
      const data = await getInvoices();
      setInvoices(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to load invoices");
      setInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  const loadClients = async () => {
    try {
      setLoadingClients(true);
      const res = await getClients();
      setClients((res || []).map((c: any) => ({ id: c.id, name: c.name })));
    } catch {
      setClients([]);
    } finally {
      setLoadingClients(false);
    }
  };

  useEffect(() => {
    loadInvoices();
    loadClients();
  }, []);

  // ── Invoice modal ─────────────────────────────────────────────────────────
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setInvoiceModal({ open: true, mode: "create" });
  };

  const openEdit = (inv: Invoice) => {
    setForm(invoiceToForm(inv, clients));
    setInvoiceModal({ open: true, mode: "edit", invoice: inv });
  };

  const closeInvoiceModal = () => {
    if (saving) return;
    setInvoiceModal({ open: false, mode: "create" });
  };

  const handleFormChange = (
    field: keyof InvoiceFormState,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.invoiceNumber.trim()) {
      toast.error("Invoice number is required.");
      return;
    }
    if (!form.amount || isNaN(Number(form.amount))) {
      toast.error("Please enter a valid amount.");
      return;
    }

    const payload: InvoicePayload = {
      invoiceNumber: form.invoiceNumber.trim(),
      clientId: form.clientId || null,
      date: form.date || null,
      amount: Number(form.amount),
      status: form.status,
      notes: form.notes || undefined,
    };

    try {
      setSaving(true);
      if (invoiceModal.mode === "create") {
        const created = await createInvoice(payload);
        setInvoices((prev) => [created, ...prev]);
        toast.success("Invoice created");
      } else if (invoiceModal.invoice) {
        const updated = await updateInvoice(invoiceModal.invoice.id, payload);
        setInvoices((prev) =>
          prev.map((inv) =>
            String(inv.id) === String(invoiceModal.invoice!.id)
              ? updated
              : inv
          )
        );
        toast.success("Invoice updated");
      }
      closeInvoiceModal();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to save invoice");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const openDelete = (inv: Invoice) =>
    setDeleteModal({ open: true, invoice: inv });
  const closeDelete = () => {
    if (deleting) return;
    setDeleteModal({ open: false });
  };

  const handleDelete = async () => {
    if (!deleteModal.invoice) return;
    try {
      setDeleting(true);
      await deleteInvoice(deleteModal.invoice.id);
      setInvoices((prev) =>
        prev.filter(
          (inv) => String(inv.id) !== String(deleteModal.invoice!.id)
        )
      );
      toast.success("Invoice deleted");
      setDeleteModal({ open: false });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to delete invoice");
    } finally {
      setDeleting(false);
    }
  };

  // ── Upload ────────────────────────────────────────────────────────────────
  const openUpload = (inv: Invoice) => {
    setUploadFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setUploadModal({ open: true, invoice: inv });
  };
  const closeUpload = () => {
    if (uploading) return;
    setUploadModal({ open: false });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      toast.error("Please select a file.");
      return;
    }
    if (!uploadModal.invoice) return;

    const fd = new FormData();
    fd.append("file", uploadFile, uploadFile.name);
    fd.append("invoiceId", String(uploadModal.invoice.id));

    try {
      setUploading(true);
      await uploadInvoiceFile(fd);
      toast.success("File uploaded successfully");
      closeUpload();
      await loadInvoices();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ── Status ────────────────────────────────────────────────────────────────
  const handleStatusChange = async (
    inv: Invoice,
    newStatus: string
  ) => {
    if (newStatus === inv.status) return;
    try {
      setStatusUpdatingId(inv.id);
      const updated = await updateInvoiceStatus(inv.id, {
        status: newStatus,
      });
      setInvoices((prev) =>
        prev.map((i) => (String(i.id) === String(inv.id) ? updated : i))
      );
      toast.success("Status updated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to update status");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="page-header">Invoices</h1>
            <p className="page-description">
              Manage invoices, payments and uploads
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="h-9 px-3"
              onClick={loadInvoices}
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button onClick={openCreate} className="h-9 px-4">
              <Plus className="h-4 w-4 mr-2" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {loadingInvoices ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading invoices…
            </div>
          ) : invoices.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">
              <div className="mb-3 text-4xl opacity-20">🧾</div>
              <p className="font-medium">No invoices found.</p>
              <p className="text-sm mt-1">
                Click <span className="font-semibold">New Invoice</span> to get
                started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr className="border-b border-border">
                    {[
                      "Invoice #",
                      "Client",
                      "Date",
                      "Amount",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground ${h === "Actions" ? "text-right" : "text-left"}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="group hover:bg-muted/30 transition-colors duration-100"
                    >
                      <td className="px-5 py-4 font-medium text-foreground">
                        {inv.invoiceNumber || (
                          <span className="italic text-muted-foreground/40">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {inv.clientName ?? (
                          <span className="italic text-muted-foreground/40">
                            Unknown
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-foreground">
                        {formatDate(inv.date)}
                      </td>
                      <td className="px-5 py-4 text-foreground tabular-nums">
                        {formatAmount(inv.amount)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={inv.status ?? "PENDING"}
                          onChange={(e) =>
                            handleStatusChange(inv, e.target.value)
                          }
                          disabled={statusUpdatingId === inv.id}
                          className={`text-xs font-medium rounded-full px-2.5 py-0.5 border-0 focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer disabled:opacity-50 ${STATUS_STYLES[inv.status?.toUpperCase() ?? "PENDING"] ?? "bg-gray-100 text-gray-500"}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Upload */}
                          <button
                            onClick={() => openUpload(inv)}
                            title="Upload file"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent text-muted-foreground hover:bg-muted/60 transition"
                          >
                            <UploadCloud className="h-3.5 w-3.5" />
                          </button>
                          {/* Edit */}
                          <button
                            onClick={() => openEdit(inv)}
                            title="Edit invoice"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent text-muted-foreground hover:bg-muted/60 transition"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {/* Delete */}
                          <button
                            onClick={() => openDelete(inv)}
                            title="Delete invoice"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-transparent text-destructive hover:bg-destructive/10 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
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

      {/* ── Create / Edit Modal ── */}
      {invoiceModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && closeInvoiceModal()}
        >
          <div className="w-full max-w-lg bg-white border border-border rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold">
                {invoiceModal.mode === "create"
                  ? "New Invoice"
                  : "Edit Invoice"}
              </h2>
              <button
                onClick={closeInvoiceModal}
                disabled={saving}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 transition disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveInvoice} className="px-6 py-5 space-y-4">
              {/* Invoice Number */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Invoice Number{" "}
                  <span className="text-destructive">*</span>
                </label>
                <input
                  value={form.invoiceNumber}
                  onChange={(e) =>
                    handleFormChange("invoiceNumber", e.target.value)
                  }
                  placeholder="e.g. INV-2024-001"
                  required
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Client */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Client
                </label>
                <select
                  value={form.clientId}
                  onChange={(e) =>
                    handleFormChange("clientId", e.target.value)
                  }
                  disabled={loadingClients}
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                >
                  <option value="">
                    {loadingClients ? "Loading clients…" : "Select a client"}
                  </option>
                  {clients.map((c) => (
                    <option key={String(c.id)} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date + Amount (2-col) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => handleFormChange("date", e.target.value)}
                    className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Amount <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      handleFormChange("amount", e.target.value)
                    }
                    placeholder="0.00"
                    required
                    className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    handleFormChange("status", e.target.value as StatusOption)
                  }
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Notes
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => handleFormChange("notes", e.target.value)}
                  rows={2}
                  placeholder="Optional notes…"
                  className="w-full rounded-md border border-input px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={closeInvoiceModal}
                  disabled={saving}
                  className="h-10 px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5"
                >
                  {saving
                    ? "Saving…"
                    : invoiceModal.mode === "create"
                      ? "Create Invoice"
                      : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Upload Modal ── */}
      {uploadModal.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && closeUpload()}
        >
          <div className="w-full max-w-md bg-white border border-border rounded-lg shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-lg font-semibold">Upload File</h2>
                {uploadModal.invoice && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {uploadModal.invoice.invoiceNumber}
                  </p>
                )}
              </div>
              <button
                onClick={closeUpload}
                disabled={uploading}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 transition disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  File <span className="text-destructive">*</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  required
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-muted file:text-foreground hover:file:bg-muted/80 cursor-pointer"
                />
                {uploadFile && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Selected:{" "}
                    <span className="font-medium">{uploadFile.name}</span>
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={closeUpload}
                  disabled={uploading}
                  className="h-10 px-4"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading} className="h-10 px-5">
                  {uploading ? (
                    "Uploading…"
                  ) : (
                    <>
                      <UploadCloud className="h-4 w-4 mr-2" />
                      Upload
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteModal.open && deleteModal.invoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && closeDelete()}
        >
          <div className="w-full max-w-md bg-white border border-border rounded-lg shadow-lg overflow-hidden">
            <div className="px-6 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-destructive/10">
                  <Trash2 className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">Delete Invoice</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Are you sure you want to delete invoice{" "}
                    <span className="font-semibold text-foreground">
                      {deleteModal.invoice.invoiceNumber}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={closeDelete}
                  disabled={deleting}
                  className="h-10 px-4"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="h-10 px-4"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}