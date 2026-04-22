import React, { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Eye, Pencil, Trash2, Power } from "lucide-react";
import { toast } from "sonner";

import API from "@/services/api";
import { getClients, createClient } from "@/services/clientService";
import {
  getClientProducts,
  getClientProductById,
  createClientProduct,
  updateClientProduct,
  deleteClientProduct,
  activateClientProduct,
  deactivateClientProduct,
} from "@/services/clientProductService";

type Client = { id?: number; name?: string; company?: string; [k: string]: any };
type Product = { id?: number; name?: string; basePrice?: number; [k: string]: any };
type Mapping = { [k: string]: any };

export default function ClientProductsPage(): JSX.Element {
  const [loading, setLoading] = useState(false);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [filterClient, setFilterClient] = useState<string | number | "">("");
  const [filterProduct, setFilterProduct] = useState<string | number | "">("");
  const [filterStatus, setFilterStatus] = useState<string | "">("");

  // form modal (now collects client details directly)
  const [formOpen, setFormOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingClientId, setEditingClientId] = useState<number | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState<any>({
    clientName: "",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    productId: "",
    assignedPrice: "",
    quantity: "",
    status: "ACTIVE",
  });

  // details
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [details, setDetails] = useState<Mapping | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // confirm
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"DELETE" | "ACTIVATE" | "DEACTIVATE" | "">("");
  const [target, setTarget] = useState<Mapping | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const safeArray = (v: any) => (Array.isArray(v) ? v : []);

  const loadProducts = async () => {
    try {
      const res = await API.get("/api/admin/products");
      const data = res?.data?.data ?? res?.data?.content ?? res?.data ?? res;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load products", err);
      setProducts([]);
    }
  };

  const loadClients = async () => {
    try {
      const res = await getClients();
      setClients(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to load clients", err);
      setClients([]);
    }
  };

  const loadMappings = async () => {
    setLoading(true);
    try {
      const res = await getClientProducts();
      setMappings(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to load mappings", err);
      toast.error("Failed to load client-product mappings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
    loadProducts();
    loadMappings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = mappings.filter((m) => {
    const q = search.trim().toLowerCase();
    if (filterClient && String(m.clientId) !== String(filterClient)) return false;
    if (filterProduct && String(m.productId) !== String(filterProduct)) return false;
    if (filterStatus && String(m.status).toUpperCase() !== String(filterStatus).toUpperCase()) return false;
    if (!q) return true;
    return (
      String(m.id ?? "").toLowerCase().includes(q) ||
      String(m.clientName ?? m.client?.name ?? "").toLowerCase().includes(q) ||
      String(m.productName ?? m.product?.name ?? "").toLowerCase().includes(q)
    );
  });

  /* ---------- Form handlers ---------- */
  const openAdd = () => {
    setIsEdit(false);
    setEditingId(null);
    setEditingClientId(null);
    setForm({
      clientName: "",
      companyName: "",
      email: "",
      phone: "",
      address: "",
      productId: "",
      assignedPrice: "",
      quantity: "",
      status: "ACTIVE",
    });
    setFormOpen(true);
  };

  const openEdit = (m: Mapping) => {
    setIsEdit(true);
    setEditingId(m.id);
    setEditingClientId(m.clientId ?? null);
    setForm({
      clientName: m.clientName ?? findClient(m.clientId)?.name ?? "",
      companyName: m.clientCompanyName ?? findClient(m.clientId)?.company ?? "",
      email: m.clientEmail ?? "",
      phone: m.clientPhone ?? "",
      address: m.clientAddress ?? "",
      productId: m.productId ?? m.product_id ?? "",
      assignedPrice: m.assignedPrice ?? m.assigned_price ?? "",
      quantity: m.quantity ?? m.qty ?? "",
      status: m.status ?? "ACTIVE",
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    // validation
    if (!form.clientName || !form.clientName.toString().trim()) {
      toast.error("Client Name is required");
      return;
    }
    if (!form.companyName || !form.companyName.toString().trim()) {
      toast.error("Company Name is required");
      return;
    }
    if (!form.productId) {
      toast.error("Please select a product");
      return;
    }

    setFormLoading(true);
    try {
      if (isEdit && editingId) {
        // update mapping only (keep existing client association)
        const payload = {
          clientId: editingClientId,
          productId: Number(form.productId),
          assignedPrice: form.assignedPrice ? Number(form.assignedPrice) : undefined,
          quantity: form.quantity ? Number(form.quantity) : undefined,
          status: form.status,
        };
        await updateClientProduct(editingId, payload);
        toast.success("Mapping updated");
      } else {
        // Create client first
        const clientPayload: any = {
          name: form.clientName.toString().trim(),
          company: form.companyName.toString().trim(),
        };
        if (form.email) clientPayload.email = form.email.toString().trim();
        if (form.phone) clientPayload.phone = form.phone.toString().trim();
        if (form.address) clientPayload.address = form.address.toString().trim();

        const created = await createClient(clientPayload);

        // try to extract id robustly
        let clientId: number | null = null;
        if (created) {
          if (typeof created === "number") clientId = created;
          else if (created.id != null) clientId = Number(created.id);
          else if (Array.isArray(created) && created[0]?.id != null) clientId = Number(created[0].id);
          else if (created?.data?.id != null) clientId = Number(created.data.id);
        }

        if (!clientId) {
          throw new Error("Failed to obtain created client id");
        }

        // create mapping
        const mappingPayload = {
          clientId: clientId,
          productId: Number(form.productId),
          assignedPrice: form.assignedPrice ? Number(form.assignedPrice) : undefined,
          quantity: form.quantity ? Number(form.quantity) : undefined,
          status: form.status,
        };
        await createClientProduct(mappingPayload);

        toast.success("Client created and product assigned successfully");

        // reload clients for filters and mappings
        await loadClients();
      }

      // close and reset form, reload mappings
      setFormOpen(false);
      setForm({
        clientName: "",
        companyName: "",
        email: "",
        phone: "",
        address: "",
        productId: "",
        assignedPrice: "",
        quantity: "",
        status: "ACTIVE",
      });
      setEditingId(null);
      setEditingClientId(null);
      await loadMappings();
    } catch (err) {
      console.error("Save mapping failed", err);
      toast.error("Save failed");
    } finally {
      setFormLoading(false);
    }
  };

  /* ---------- Details ---------- */
  const openDetails = async (id: number | string) => {
    setDetailsLoading(true);
    setDetailsOpen(true);
    setDetails(null);
    try {
      const d = await getClientProductById(Number(id));
      setDetails(d as any);
    } catch (err) {
      console.error("Failed to load details", err);
      toast.error("Failed to load details");
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  /* ---------- Confirm actions ---------- */
  const openConfirm = (action: "DELETE" | "ACTIVATE" | "DEACTIVATE", m: Mapping) => {
    setTarget(m);
    setConfirmAction(action);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!target || !confirmAction) return;
    setConfirmLoading(true);
    try {
      if (confirmAction === "DELETE") {
        await deleteClientProduct(target.id);
        toast.success("Mapping deleted");
      } else if (confirmAction === "ACTIVATE") {
        await activateClientProduct(target.id);
        toast.success("Mapping activated");
      } else if (confirmAction === "DEACTIVATE") {
        await deactivateClientProduct(target.id);
        toast.success("Mapping deactivated");
      }
      setConfirmOpen(false);
      setTarget(null);
      setConfirmAction("");
      await loadMappings();
    } catch (err) {
      console.error("Confirm action failed", err);
      toast.error("Operation failed");
    } finally {
      setConfirmLoading(false);
    }
  };

  const findClient = (id?: number | string) => safeArray(clients).find((c) => String(c.id ?? c.clientId ?? c.client_id) === String(id));
  const findProduct = (id?: number | string) => safeArray(products).find((p) => String(p.id ?? p.productId ?? p.product_id) === String(id));

  return (
    <AppLayout title="Client Products" subtitle="Assign products to clients">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Client Products</h2>
            <p className="text-sm text-gray-500 mt-1">Assign products to clients</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <Input className="pl-10 h-10 rounded-lg w-72" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            <Button onClick={openAdd} className="flex items-center gap-2 h-10">
              <Plus size={14} /> Assign Product
            </Button>
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm border">
          <CardHeader className="px-4 py-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Filters</CardTitle>
              <div className="flex items-center gap-3">
                <select value={filterClient} onChange={(e) => setFilterClient(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
                  <option value="">All Clients</option>
                  {safeArray(clients).map((c) => (
                    <option key={c.id ?? c.clientId} value={c.id ?? c.clientId ?? c.client_id}>
                      {c.name ?? c.clientName ?? c.client_name}
                    </option>
                  ))}
                </select>

                <select value={filterProduct} onChange={(e) => setFilterProduct(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
                  <option value="">All Products</option>
                  {safeArray(products).map((p) => (
                    <option key={p.id ?? p.productId} value={p.id ?? p.productId ?? p.product_id}>
                      {p.name ?? p.productName ?? p.product_name}
                    </option>
                  ))}
                </select>

                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border px-3 py-2 text-sm">
                  <option value="">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>

                <Button onClick={() => { setFilterClient(""); setFilterProduct(""); setFilterStatus(""); setSearch(""); }} className="h-10 bg-gray-100 text-gray-700">
                  Reset
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-600 uppercase">
                    <th className="p-3 w-[60px]">ID</th>
                    <th className="p-3">Client</th>
                    <th className="p-3 w-[200px]">Company</th>
                    <th className="p-3">Product</th>
                    <th className="p-3 w-[120px]">Base Price</th>
                    <th className="p-3 w-[120px]">Assigned Price</th>
                    <th className="p-3 w-[100px]">Qty</th>
                    <th className="p-3 w-[120px] text-center">Status</th>
                    <th className="p-3 w-[160px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr><td colSpan={9} className="p-8 text-center text-gray-500">Loading...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={9} className="p-8 text-center text-gray-500">No mappings found</td></tr>
                  ) : (
                    filtered.map((m) => (
                      <tr key={m.id} className="border-t hover:bg-gray-50">
                        <td className="p-3 align-middle whitespace-nowrap">{m.id}</td>

                        <td className="p-3 align-middle">
                          <button onClick={() => openDetails(m.id)} className="text-sm font-medium text-blue-600 hover:underline">
                            {m.clientName ?? findClient(m.clientId)?.name ?? "-"}
                          </button>
                        </td>

                        <td className="p-3 align-middle whitespace-nowrap text-gray-700">{m.clientCompanyName ?? findClient(m.clientId)?.company ?? "-"}</td>

                        <td className="p-3 align-middle">{m.productName ?? findProduct(m.productId)?.name ?? "-"}</td>

                        <td className="p-3 align-middle whitespace-nowrap">{m.basePrice != null ? Number(m.basePrice).toFixed(2) : "-"}</td>

                        <td className="p-3 align-middle whitespace-nowrap">{m.assignedPrice != null ? Number(m.assignedPrice).toFixed(2) : "-"}</td>

                        <td className="p-3 align-middle whitespace-nowrap">{m.quantity ?? "-"}</td>

                        <td className="p-3 align-middle text-center">
                          <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${String(m.status).toUpperCase() === "ACTIVE" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}>
                            {m.status ?? "INACTIVE"}
                          </span>
                        </td>

                        <td className="p-3 align-middle text-center">
                          <div className="flex items-center justify-center gap-3">
                            <button onClick={() => openDetails(m.id)} title="View" className="text-gray-600 hover:text-gray-900"><Eye size={16} /></button>
                            <button onClick={() => openEdit(m)} title="Edit" className="text-gray-600 hover:text-gray-900"><Pencil size={16} /></button>
                            {String(m.status).toUpperCase() === "ACTIVE" ? (
                              <button onClick={() => openConfirm("DEACTIVATE", m)} title="Deactivate" className="text-gray-600 hover:text-gray-900"><Power size={16} /></button>
                            ) : (
                              <button onClick={() => openConfirm("ACTIVATE", m)} title="Activate" className="text-gray-600 hover:text-gray-900"><Power size={16} /></button>
                            )}
                            <button onClick={() => openConfirm("DELETE", m)} title="Delete" className="text-red-500 hover:text-red-700"><Trash2 size={16} /></button>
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

        {/* Form Modal (collects client details directly) */}
        {formOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setFormOpen(false); }}>
            <div ref={formRef} className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{isEdit ? "Edit Mapping" : "Assign Product to Client"}</h3>
                  <p className="mt-1 text-sm text-gray-500">{isEdit ? "Update mapping details" : "Create a new client and assign a product"}</p>
                </div>
                <button onClick={() => setFormOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">✕</button>
              </div>

              <div className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Client Name *</label>
                    <input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company Name *</label>
                    <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Product *</label>
                    <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm">
                      <option value="">Select product</option>
                      {safeArray(products).map((p) => (
                        <option key={p.id ?? p.productId} value={p.id ?? p.productId ?? p.product_id}>
                          {p.name ?? p.productName ?? p.product_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Assigned Price</label>
                    <input type="number" value={form.assignedPrice} onChange={(e) => setForm({ ...form, assignedPrice: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                    <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-2 w-full rounded-lg border px-3 py-2 text-sm">
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                  <button onClick={() => setFormOpen(false)} className="h-10 px-4 rounded-md bg-gray-100 text-gray-700">Cancel</button>
                  <button onClick={handleSave} disabled={formLoading} className={`h-10 px-4 rounded-md text-white ${formLoading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"}`}>{formLoading ? "Saving..." : isEdit ? "Update" : "Save"}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {detailsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={(e) => { if (e.target === e.currentTarget) setDetailsOpen(false); }}>
            <div className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{detailsLoading ? "Loading..." : details?.productName ?? "Mapping Details"}</h3>
                  <p className="mt-1 text-sm text-gray-500">Full mapping information</p>
                </div>
                <button onClick={() => setDetailsOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">✕</button>
              </div>

              <div className="px-6 pb-6">
                {detailsLoading ? (
                  <div className="p-6 text-center text-gray-500">Loading details...</div>
                ) : details ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs text-gray-500">Client Name</div>
                      <div className="text-sm text-gray-800">{details.clientName ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Company</div>
                      <div className="text-sm text-gray-800">{details.clientCompanyName ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Product Name</div>
                      <div className="text-sm text-gray-800">{details.productName ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Description</div>
                      <div className="text-sm text-gray-800">{details.productDescription ?? "-"}</div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500">Base Price</div>
                      <div className="text-sm text-gray-800">{details.basePrice != null ? Number(details.basePrice).toFixed(2) : "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Assigned Price</div>
                      <div className="text-sm text-gray-800">{details.assignedPrice != null ? Number(details.assignedPrice).toFixed(2) : "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Quantity</div>
                      <div className="text-sm text-gray-800">{details.quantity ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Status</div>
                      <div className="text-sm text-gray-800">{details.status ?? "-"}</div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-gray-500">No details available</div>
                )}

                <div className="mt-6 flex justify-end">
                  <button className="h-10 px-4 rounded-md border border-gray-200 bg-white text-sm" onClick={() => setDetailsOpen(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {confirmOpen && target && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={(e) => { if (e.target === e.currentTarget) setConfirmOpen(false); }}>
            <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-xl p-6" onMouseDown={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-gray-900">Confirm</h3>
              <p className="mt-3 text-sm text-gray-600">
                {confirmAction === "DELETE" && `Do you want to delete mapping for "${target.productName ?? target.id}"?`}
                {confirmAction === "DEACTIVATE" && `Do you want to deactivate mapping for "${target.productName ?? target.id}"?`}
                {confirmAction === "ACTIVATE" && `Do you want to activate mapping for "${target.productName ?? target.id}"?`}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button className="h-10 px-4 rounded-md bg-gray-100" onClick={() => setConfirmOpen(false)} disabled={confirmLoading}>Cancel</button>
                <button className={`h-10 px-4 rounded-md text-white ${confirmLoading ? "bg-gray-400" : confirmAction === "DELETE" ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}`} onClick={handleConfirm} disabled={confirmLoading}>
                  {confirmLoading ? "Processing..." : confirmAction === "DELETE" ? "Delete" : "Yes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
