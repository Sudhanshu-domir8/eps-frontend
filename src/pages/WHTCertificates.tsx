import React, { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  getAllCertificates,
  uploadCertificate,
  deleteCertificate,
} from "@/services/whtService";
import { getClients } from "@/services/clientService";
import { Plus, UploadCloud, Trash2, X, RefreshCw } from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Certificate = {
  id: string | number;
  clientId?: string | number | null;
  clientName?: string | null;
  name?: string | null;
  date?: string | null;
  fileUrl?: string | null;
};

type Client = {
  id: string | number;
  name: string;
};

// ---------------------------------------------------------------------------
// Normalise helpers
// ---------------------------------------------------------------------------

/**
 * Extracts a certificate from any backend shape.
 * Covers camelCase, snake_case and nested variants.
 */
function normalizeCertificate(raw: any): Certificate {
  return {
    id:
      raw?.id ??
      raw?.certificateId ??
      raw?.certificate_id ??
      Math.random().toString(36).slice(2, 9),

    clientId:
      raw?.clientId ??
      raw?.client_id ??
      raw?.client?.id ??
      null,

    clientName:
      raw?.clientName ??
      raw?.client_name ??
      raw?.client?.name ??
      null,

    name:
      raw?.certificateName ??
      raw?.certificate_name ??
      raw?.name ??
      raw?.certName ??
      raw?.documentName ??
      raw?.fileName ??
      raw?.file_name ??
      null,

    date:
      raw?.certificateDate ??
      raw?.certificate_date ??
      raw?.date ??
      raw?.uploadedAt ??
      raw?.uploaded_at ??
      raw?.createdAt ??
      raw?.created_at ??
      null,

    fileUrl:
      raw?.fileUrl ??
      raw?.file_url ??
      raw?.filePath ??
      raw?.file_path ??
      raw?.url ??
      null,
  };
}

function normalizeArray(res: any): Certificate[] {
  const items: any[] = Array.isArray(res)
    ? res
    : Array.isArray(res?.data)
    ? res.data
    : res
    ? [res]
    : [];
  return items.map(normalizeCertificate);
}

function formatDate(d?: string | null): string {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString();
}

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

export default function WHTCertificatesPage() {
  // ── Data state ──────────────────────────────────────────────────────────
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(true);

  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);

  // ── Upload modal state ───────────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [certName, setCertName] = useState("");
  const [certDate, setCertDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // ── Delete state ─────────────────────────────────────────────────────────
  const [deletingId, setDeletingId] = useState<string | number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Load data ────────────────────────────────────────────────────────────
  const loadCertificates = async () => {
    try {
      setLoadingCerts(true);
      const res = await getAllCertificates();
      setCertificates(normalizeArray(res));
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to load certificates");
      setCertificates([]);
    } finally {
      setLoadingCerts(false);
    }
  };

  const loadClients = async () => {
    try {
      setLoadingClients(true);
      const res = await getClients();
      setClients(
        (res || []).map((c: any) => ({ id: c.id, name: c.name }))
      );
    } catch {
      setClients([]);
    } finally {
      setLoadingClients(false);
    }
  };

  useEffect(() => {
    loadCertificates();
    loadClients();
  }, []);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const openModal = () => {
    setSelectedClientId("");
    setCertName("");
    setCertDate("");
    setFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (uploading) return; // prevent accidental close during upload
    setModalOpen(false);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClientId) {
      toast.error("Please select a client.");
      return;
    }
    if (!file) {
      toast.error("Please select a file to upload.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file, file.name);
    fd.append("clientId", selectedClientId);
    if (certName) fd.append("certificateName", certName);
    if (certDate) fd.append("certificateDate", certDate);

    try {
      setUploading(true);
      const res = await uploadCertificate(fd);
      const payload = res?.data ?? res;

      const newCert = normalizeCertificate({
        ...payload,
        // Fallbacks for fields the backend might not echo back
        clientId: payload?.clientId ?? selectedClientId,
        clientName:
          payload?.clientName ??
          clients.find((c) => String(c.id) === selectedClientId)?.name ??
          null,
        certificateName: payload?.certificateName ?? (certName || file.name),
        certificateDate: payload?.certificateDate ?? (certDate || null),
      });

      setCertificates((prev) => [newCert, ...prev]);
      toast.success("Certificate uploaded successfully");
      closeModal();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteConfirm = (id: string | number) => setDeletingId(id);

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      setDeleting(true);
      await deleteCertificate(deletingId);
      setCertificates((prev) =>
        prev.filter((c) => String(c.id) !== String(deletingId))
      );
      toast.success("Certificate deleted");
      setDeletingId(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* ── Page header ── */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="page-header">WHT Certificates</h1>
            <p className="page-description">Upload and manage WHT certificates</p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => { loadCertificates(); loadClients(); }}
              variant="ghost"
              className="h-9 px-3"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>

            {/* Single upload entry-point */}
            <Button onClick={openModal} className="h-9 px-4">
              <Plus className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>

        {/* ── Certificates table ── */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {loadingCerts ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading certificates…
            </div>
          ) : certificates.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">
              <UploadCloud className="h-8 w-8 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No certificates found.</p>
              <p className="text-sm mt-1">
                Click <span className="font-semibold">Upload</span> to add your
                first certificate.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr className="border-b border-border">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Client
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Certificate Name
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Date
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      File
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {certificates.map((c) => (
                    <tr
                      key={c.id}
                      className="group hover:bg-muted/30 transition-colors duration-100"
                    >
                      <td className="px-5 py-4 font-medium text-foreground">
                        {c.clientName ?? (
                          <span className="text-muted-foreground/40 italic">
                            Unknown
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {c.name ?? (
                          <span className="text-muted-foreground/40 italic">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-foreground">
                        {formatDate(c.date)}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {c.fileUrl ? (
                          <a
                            href={c.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary underline hover:opacity-80"
                          >
                            View
                          </a>
                        ) : (
                          <span className="text-muted-foreground/40 italic">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {c.fileUrl && (
                            <a
                              href={c.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Download"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-transparent text-muted-foreground hover:bg-muted/60 transition"
                            >
                              <UploadCloud className="h-4 w-4 rotate-180" />
                            </a>
                          )}
                          <button
                            onClick={() => handleDeleteConfirm(c.id)}
                            title="Delete"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-transparent text-destructive hover:bg-destructive/10 transition"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* ── Upload Modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div className="w-full max-w-lg bg-white border border-border rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold">Upload WHT Certificate</h2>
              <button
                onClick={closeModal}
                disabled={uploading}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 transition disabled:opacity-40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleUpload} className="px-6 py-5 space-y-4">
              {/* Client */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Client <span className="text-destructive">*</span>
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  disabled={loadingClients}
                  required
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

              {/* Certificate Name */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Certificate Name
                </label>
                <input
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="e.g. WHT Certificate 2024"
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium mb-1.5">Date</label>
                <input
                  type="date"
                  value={certDate}
                  onChange={(e) => setCertDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* File */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  File <span className="text-destructive">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  required
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-muted file:text-foreground hover:file:bg-muted/80 cursor-pointer"
                />
                {file && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Selected: <span className="font-medium">{file.name}</span>
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={closeModal}
                  disabled={uploading}
                  className="h-10 px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={uploading}
                  className="h-10 px-5"
                >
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
      {deletingId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && !deleting && setDeletingId(null)}
        >
          <div className="w-full max-w-md bg-white border border-border rounded-lg shadow-lg overflow-hidden">
            <div className="px-6 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-destructive/10">
                  <Trash2 className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">Delete Certificate</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Are you sure you want to delete this certificate? This action
                    cannot be undone.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setDeletingId(null)}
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