import React, { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { getClients, createClient, updateClient, deleteClient } from "@/services/clientService";

type Client = {
  id?: number;
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  createdAt?: string;
  [k: string]: any;
};

export default function ClientsPage(): JSX.Element {
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");

  // add / edit form
  const [formOpen, setFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState<{ name: string; company: string; email: string; phone: string }>({
    name: "",
    company: "",
    email: "",
    phone: ""
  });

  // view modal
  const [viewOpen, setViewOpen] = useState(false);
  const [viewClient, setViewClient] = useState<Client | null>(null);

  // delete confirm
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetClient, setTargetClient] = useState<Client | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const loadClients = async () => {
    setLoading(true);
    try {
      const res = await getClients();
      setClients(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to load clients", err);
      toast.error("Failed to load clients");
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(c.id ?? "").toLowerCase().includes(q) ||
      String(c.name ?? "").toLowerCase().includes(q) ||
      String(c.company ?? "").toLowerCase().includes(q) ||
      String(c.email ?? "").toLowerCase().includes(q) ||
      String(c.phone ?? "").toLowerCase().includes(q)
    );
  });

  const openAdd = () => {
    setIsEdit(false);
    setEditingClient(null);
    setForm({ name: "", company: "", email: "", phone: "" });
    setFormOpen(true);
  };

  const openEdit = (c: Client) => {
    setIsEdit(true);
    setEditingClient(c);
    setForm({
      name: c.name ?? "",
      company: c.company ?? "",
      email: c.email ?? "",
      phone: c.phone ?? ""
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    setFormLoading(true);
    try {
      if (isEdit && editingClient?.id) {
        await updateClient(editingClient.id, {
          name: form.name.trim(),
          company: form.company.trim(),
          email: form.email.trim(),
          phone: form.phone.trim()
        });
        toast.success("Client updated");
      } else {
        await createClient({
          name: form.name.trim(),
          company: form.company.trim(),
          email: form.email.trim(),
          phone: form.phone.trim()
        });
        toast.success("Client created");
      }
      setFormOpen(false);
      await loadClients();
    } catch (err) {
      console.error("Save client failed", err);
      toast.error("Save failed");
    } finally {
      setFormLoading(false);
    }
  };

  const openView = (c: Client) => {
    setViewClient(c);
    setViewOpen(true);
  };

  const openDelete = (c: Client) => {
    setTargetClient(c);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!targetClient?.id) return;
    setConfirmLoading(true);
    try {
      await deleteClient(targetClient.id);
      toast.success("Client deleted");
      setConfirmOpen(false);
      setTargetClient(null);
      await loadClients();
    } catch (err) {
      console.error("Delete failed", err);
      toast.error("Delete failed");
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <AppLayout title="Clients" subtitle="Manage clients">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Clients</h2>
            <p className="text-sm text-gray-500 mt-1">Manage your clients</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <Input
                className="pl-10 h-10 rounded-lg w-72"
                placeholder="Search clients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Button onClick={openAdd} className="flex items-center gap-2 h-10">
              <Plus size={14} /> Add Client
            </Button>
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm border">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm">Client List</CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-600 uppercase">
                    <th className="p-3 w-[60px]">ID</th>
                    <th className="p-3">Name</th>
                    <th className="p-3 w-[200px]">Company</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3 w-[140px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        Loading...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        No clients found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id ?? c.name} className="border-t hover:bg-gray-50">
                        <td className="p-3 align-middle whitespace-nowrap">{c.id ?? "-"}</td>
                        <td className="p-3 align-middle">{c.name ?? "-"}</td>
                        <td className="p-3 align-middle">{c.company ?? "-"}</td>
                        <td className="p-3 align-middle">{c.email ?? "-"}</td>
                        <td className="p-3 align-middle">{c.phone ?? "-"}</td>
                        <td className="p-3 align-middle text-center">
                          <div className="flex items-center justify-center gap-3">
                            <button title="View" onClick={() => openView(c)} className="text-gray-600 hover:text-gray-900">
                              <Eye size={16} />
                            </button>
                            <button title="Edit" onClick={() => openEdit(c)} className="text-gray-600 hover:text-gray-900">
                              <Pencil size={16} />
                            </button>
                            <button title="Delete" onClick={() => openDelete(c)} className="text-red-500 hover:text-red-700">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Add / Edit Modal */}
        {formOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setFormOpen(false);
            }}
          >
            <div
              ref={formRef}
              className="w-full max-w-lg rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{isEdit ? "Edit Client" : "Add Client"}</h3>
                  <p className="mt-1 text-sm text-gray-500">{isEdit ? "Update client details" : "Create a new client"}</p>
                </div>
                <button onClick={() => setFormOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">
                  ✕
                </button>
              </div>

              <div className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company</label>
                    <input
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                  <button onClick={() => setFormOpen(false)} className="h-10 px-4 rounded-md bg-gray-100 text-gray-700">
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={formLoading}
                    className={`h-10 px-4 rounded-md text-white ${formLoading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"}`}
                  >
                    {formLoading ? "Saving..." : isEdit ? "Update" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewOpen && viewClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewOpen(false); }}>
            <div className="w-full max-w-lg rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Client Details</h3>
                  <p className="mt-1 text-sm text-gray-500">Full client information</p>
                </div>
                <button onClick={() => setViewOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">✕</button>
              </div>

              <div className="px-6 pb-6">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <div className="text-xs text-gray-500">Name</div>
                    <div className="text-sm text-gray-800">{viewClient.name ?? "-"}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Company</div>
                    <div className="text-sm text-gray-800">{viewClient.company ?? "-"}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Email</div>
                    <div className="text-sm text-gray-800">{viewClient.email ?? "-"}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Phone</div>
                    <div className="text-sm text-gray-800">{viewClient.phone ?? "-"}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Created At</div>
                    <div className="text-sm text-gray-800">{viewClient.createdAt ? new Date(viewClient.createdAt).toLocaleString() : "-"}</div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button className="h-10 px-4 rounded-md border border-gray-200 bg-white text-sm" onClick={() => setViewOpen(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirm Modal */}
        {confirmOpen && targetClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={(e) => { if (e.target === e.currentTarget) setConfirmOpen(false); }}>
            <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-xl p-6" onMouseDown={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-gray-900">Confirm</h3>
              <p className="mt-3 text-sm text-gray-600">Do you want to delete this client?</p>

              <div className="mt-6 flex justify-end gap-3">
                <button className="h-10 px-4 rounded-md bg-gray-100" onClick={() => setConfirmOpen(false)} disabled={confirmLoading}>Cancel</button>
                <button className={`h-10 px-4 rounded-md text-white ${confirmLoading ? "bg-gray-400" : "bg-red-600 hover:bg-red-700"}`} onClick={handleDelete} disabled={confirmLoading}>
                  {confirmLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}