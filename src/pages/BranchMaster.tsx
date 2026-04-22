import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { hasPermissionName, isSuperAdmin } from "@/utils/permission";
import { toast } from "sonner";
import { getBranches } from "@/services/branchService";

type Branch = {
  id: number;
  branch_code?: string;
  branch_name?: string;
  company_id?: number | string;
  location_id?: number | string;
  status?: string;
  [k: string]: any;
};

const API_BASE = "/api/admin/branches";

const BranchMaster: React.FC = () => {
  const { auth } = useAuth();
  const token = auth?.token ?? localStorage.getItem("token") ?? undefined;
  const role = auth?.role ?? null;
  const permissions = auth?.permissions ?? [];

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [branchCode, setBranchCode] = useState("");
  const [branchName, setBranchName] = useState("");
  const [companyId, setCompanyId] = useState<string | number>("");
  const [locationId, setLocationId] = useState<string | number>("");
  const [creating, setCreating] = useState(false);

  // Permission derived flags
  const canRead = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_READ", permissions),
    [role, permissions]
  );
  const canCreate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_CREATE", permissions),
    [role, permissions]
  );
  const canDelete = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_DELETE", permissions),
    [role, permissions]
  );
  const canUpdate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_UPDATE", permissions),
    [role, permissions]
  );

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const fetchBranches = async () => {
    if (!canRead) {
      setBranches([]);
      setError("You do not have permission to view branches.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      console.log("📥 CALL: getBranches");
      const items = await getBranches();
      console.log("✅ RECEIVED branches:", items);
      // items expected to be array of branches in camelCase
      setBranches(items || []);
    } catch (err: any) {
      console.error("❌ ERROR loading branches:", err);
      setError(err?.message || "Failed to load branches");
      toast.error(err?.message || "Failed to load branches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, permissions]);

  const handleCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canCreate) {
      toast.error("No permission to create branch");
      return;
    }
    if (!branchCode || !branchName) {
      toast.error("Please provide branch code and name");
      return;
    }
    setCreating(true);
    try {
      const payload = {
        branch_code: branchCode,
        branch_name: branchName,
        company_id: companyId || null,
        location_id: locationId || null,
      };
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || res.statusText);
      }
      toast.success("Branch created");
      setBranchCode("");
      setBranchName("");
      setCompanyId("");
      setLocationId("");
      await fetchBranches();
    } catch (err: any) {
      console.error("Create branch failed:", err);
      toast.error(err?.message || "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!canDelete) {
      toast.error("No permission to delete branch");
      return;
    }
    if (!confirm("Delete branch? This action cannot be undone.")) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || res.statusText);
      }
      toast.success("Branch deleted");
      await fetchBranches();
    } catch (err: any) {
      console.error("Delete branch failed:", err);
      toast.error(err?.message || "Delete failed");
    }
  };

  const handleToggleStatus = async (b: Branch) => {
    if (!canUpdate) {
      toast.error("No permission to update branch");
      return;
    }
    try {
      const payload = { ...b, status: b.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" };
      const res = await fetch(`${API_BASE}/${b.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || res.statusText);
      }
      toast.success("Branch updated");
      await fetchBranches();
    } catch (err: any) {
      console.error("Update branch failed:", err);
      toast.error(err?.message || "Update failed");
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="bg-white p-4 rounded shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Branch Management</h2>
              <p className="text-sm text-gray-500">Manage branches (create, list, delete)</p>
            </div>
            {/* permissions display removed - UI should show branch data, not permissions */}
          </div>

          {/* Create form (visible only if canCreate) */}
          {canCreate && (
            <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="text-xs text-gray-500">Branch Code</label>
                <input
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="e.g. BR001"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Branch Name</label>
                <input
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="e.g. Mumbai Branch"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Company ID</label>
                <input
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="Company ID"
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-500">Location ID</label>
                  <input
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder="Location ID"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    {creating ? "Creating..." : "Create Branch"}
                  </button>
                </div>
              </div>
            </form>
          )}

          {!canCreate && (
            <div className="mt-4 text-sm text-gray-500">You do not have permission to create branches.</div>
          )}
        </div>

        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-sm font-medium mb-3">Branches</h3>

          {loading ? (
            <div className="py-6 text-center text-gray-500">Loading branches...</div>
          ) : error ? (
            <div className="py-6 text-center text-red-500">{error}</div>
          ) : branches.length === 0 ? (
            <div className="py-6 text-center text-gray-500">No branches found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left bg-gray-50">
                    <th className="px-4 py-3">Branch Code</th>
                    <th className="px-4 py-3">Branch Name</th>
                    <th className="px-4 py-3">Company ID</th>
                    <th className="px-4 py-3">Location ID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => (
                    <tr key={b.branchId} className="border-t">
                      <td className="px-4 py-3">{b.branchCode}</td>
                      <td className="px-4 py-3">{b.branchName}</td>
                      <td className="px-4 py-3">{b.companyId}</td>
                      <td className="px-4 py-3">{b.locationId}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-1 text-xs rounded ${
                            b.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {b.status ?? "UNKNOWN"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {canUpdate && (
                            <button
                              onClick={() => handleToggleStatus(b)}
                              className="text-indigo-600 hover:underline text-sm"
                            >
                              Toggle Status
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(b.branchId)}
                              className="text-red-600 hover:underline text-sm"
                            >
                              Delete
                            </button>
                          )}
                          {!canUpdate && !canDelete && (
                            <span className="text-xs text-gray-400">No actions</span>
                          )}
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
    </AppLayout>
  );
};

export default BranchMaster;