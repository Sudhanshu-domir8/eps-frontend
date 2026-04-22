// Products.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, X, Package } from "lucide-react";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  Product,
  ProductPayload,
} from "@/services/productService";

/**
 * Products page - complete, production-ready
 * - Loads products, supports search, refresh
 * - Add / Edit modal, Delete confirm modal
 * - Instant UI updates after create/update/delete
 * - UI consistent with Clients module (buttons, modals, table)
 */

/* ---------------------------
   Product Modal (Add / Edit)
   --------------------------- */

type ProductModalProps = {
  initial?: Product | null;
  onClose: () => void;
  onSaved: (product: Product) => void;
};

function ProductModal({ initial, onClose, onSaved }: ProductModalProps) {
  const isEdit = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState<string>(
    initial?.price != null ? String(initial.price) : ""
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(initial?.name ?? "");
    setPrice(initial?.price != null ? String(initial.price) : "");
    setDescription(initial?.description ?? "");
  }, [initial]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Product name is required");
      return;
    }
    const parsed = Number(price);
    if (!price || Number.isNaN(parsed) || parsed < 0) {
      toast.error("Valid price is required");
      return;
    }

    const payload: ProductPayload = {
      name: name.trim(),
      price: parsed,
      description: description.trim(),
    };

    try {
      setSaving(true);
      const saved = isEdit
        ? await updateProduct(initial!.id, payload)
        : await createProduct(payload);
      onSaved(saved);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl bg-white border border-border rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">{isEdit ? "Edit Product" : "Add Product"}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {isEdit ? "Update product details" : "Create a new product"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Product Name <span className="text-destructive">*</span></label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-md border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Product name"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Price <span className="text-destructive">*</span></label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground select-none">$</span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  step="0.01"
                  min="0"
                  className="h-10 w-full rounded-md border border-input pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={description ?? ""}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Short description (optional)"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onClose} className="h-10 px-4" disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" className="h-10 px-4" disabled={saving}>
              {saving ? (isEdit ? "Updating…" : "Saving…") : isEdit ? "Update" : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------------------
   Delete Confirmation
   --------------------------- */

type DeleteConfirmProps = {
  product: Product;
  onCancel: () => void;
  onConfirm: () => void;
  deleting: boolean;
};

function DeleteConfirm({ product, onCancel, onConfirm, deleting }: DeleteConfirmProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="w-full max-w-md bg-white border border-border rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-destructive/10">
              <Trash2 className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">Delete Product</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Are you sure you want to delete <span className="font-semibold">{product.name}</span>? This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" onClick={onCancel} className="h-10 px-4" disabled={deleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onConfirm} className="h-10 px-4" disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------
   Products Page
   --------------------------- */

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState<string>("");

  const loadProducts = useCallback(async () => {
    setError(null);
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openAdd = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditTarget(p);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditTarget(null);
  };

  const handleSaved = (saved: Product) => {
    // Instant UI update: replace if exists, else prepend
    setProducts((prev) => {
      const exists = prev.some((p) => String(p.id) === String(saved.id));
      if (exists) {
        return prev.map((p) => (String(p.id) === String(saved.id) ? saved : p));
      }
      return [saved, ...prev];
    });
    setModalOpen(false);
    setEditTarget(null);
    toast.success("Product saved");
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteProduct(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => String(p.id) !== String(deleteTarget.id)));
      setDeleteTarget(null);
      toast.success("Product deleted");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => (p.name ?? "").toLowerCase().includes(q));
  }, [products, search]);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="page-header">Products</h1>
            <p className="page-description">Manage your product catalog</p>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={loadProducts} variant="ghost" className="h-9 px-3">
              Refresh
            </Button>
            <Button onClick={openAdd} className="h-9 px-4">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name..."
              className="w-full h-10 rounded-md border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="text-sm text-muted-foreground">{products.length} total</div>
        </div>

        {/* Main Table Card */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {error ? (
            <div className="p-8 text-center">
              <div className="text-sm text-destructive mb-3">{error}</div>
              <div>
                <Button onClick={loadProducts} className="h-9 px-4">Retry</Button>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-muted/40">
                    <tr className="border-b border-border">
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground w-16">ID</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Name</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground w-32">Price</th>
                      <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Description</th>
                      <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground w-36">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {loading &&
                      Array.from({ length: 6 }).map((_, i) => (
                        <tr key={i}>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <td key={j} className="px-5 py-4">
                              <div className="h-4 rounded-md bg-muted animate-pulse" style={{ width: j === 4 ? "80px" : j === 3 ? "140px" : "60px", marginLeft: j === 4 ? "auto" : undefined }} />
                            </td>
                          ))}
                        </tr>
                      ))}

                    {!loading && filtered.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-3 text-muted-foreground">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                              <Package className="h-6 w-6" />
                            </div>
                            <div>
                              <p className="font-medium text-sm text-foreground">No products found</p>
                              <p className="text-xs mt-0.5">
                                Click <button onClick={openAdd} className="text-primary underline">Add Product</button> to create one.
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}

                    {!loading &&
                      filtered.map((p) => (
                        <tr key={p.id} className="group hover:bg-muted/30 transition-colors duration-100">
                          <td className="px-5 py-4 text-xs font-mono text-muted-foreground">#{p.id}</td>
                          <td className="px-5 py-4 font-medium text-foreground">{p.name}</td>
                          <td className="px-5 py-4 tabular-nums text-foreground">${(p.price ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="px-5 py-4 text-muted-foreground max-w-xs">
                            <span className="line-clamp-1">{p.description ?? <span className="text-muted-foreground/40 italic text-xs">No description</span>}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEdit(p)}
                                title="Edit"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground transition"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>

                              <button
                                onClick={() => setDeleteTarget(p)}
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

              {!loading && products.length > 0 && (
                <div className="px-5 py-3 border-t border-border bg-muted/20">
                  <p className="text-xs text-muted-foreground">{products.length} product{products.length !== 1 ? "s" : ""} total</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {modalOpen && <ProductModal initial={editTarget ?? undefined} onClose={closeModal} onSaved={handleSaved} />}

      {deleteTarget && <DeleteConfirm product={deleteTarget} onCancel={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirm} deleting={deleting} />}
    </AppLayout>
  );
}