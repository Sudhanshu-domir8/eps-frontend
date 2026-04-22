import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { hasPermissionName, isSuperAdmin } from "@/utils/permission";
import { toast } from "sonner";
import API from "@/services/api"; // use axios instance for API calls

type Position = {
  positionId: number;
  positionTitle?: string;
  gradeLevel?: number;
  managerial?: boolean;
  status?: string;
  [k: string]: any;
};

const API_BASE = "/api/admin/positions";

const Positions: React.FC = () => {
  const { auth } = useAuth();
  const token = auth?.token ?? localStorage.getItem("token") ?? undefined;
  const role = auth?.role ?? null;
  const permissions = auth?.permissions ?? [];

  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState<number | "">("");
  const [isManagerial, setIsManagerial] = useState(false);
  const [creating, setCreating] = useState(false);

  const canRead = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("POSITION_READ", permissions),
    [role, permissions]
  );
  const canCreate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("POSITION_CREATE", permissions),
    [role, permissions]
  );
  const canDelete = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("POSITION_DELETE", permissions),
    [role, permissions]
  );

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const fetchPositions = async () => {
    if (!canRead) {
      setPositions([]);
      setError("You do not have permission to view positions.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await API.get(API_BASE, { headers: { ...authHeaders } });
      // backend returns { status, message, data }
      const items: Position[] = res.data?.data ?? [];
      console.log("Positions API response data:", items);
      setPositions(items);
    } catch (err: any) {
      console.error("Failed to load positions:", err);
      setError(err?.message || "Failed to load positions");
      toast.error(err?.message || "Failed to load positions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, permissions]);

  const handleCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!canCreate) {
      toast.error("No permission to create position");
      return;
    }
    if (!title) {
      toast.error("Position title is required");
      return;
    }
    setCreating(true);
    try {
      // keep existing payload shape (server may accept either; do minimal change)
      const payload = {
        position_title: title,
        grade_level: grade === "" ? null : Number(grade),
        is_managerial: !!isManagerial,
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
      toast.success("Position created");
      setTitle("");
      setGrade("");
      setIsManagerial(false);
      await fetchPositions();
    } catch (err: any) {
      console.error("Create position failed:", err);
      toast.error(err?.message || "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!canDelete) {
      toast.error("No permission to delete position");
      return;
    }
    if (!confirm("Delete position? This action cannot be undone.")) return;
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
      toast.success("Position deleted");
      await fetchPositions();
    } catch (err: any) {
      console.error("Delete position failed:", err);
      toast.error(err?.message || "Delete failed");
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="bg-white p-4 rounded shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Position Management</h2>
              <p className="text-sm text-gray-500">Manage positions in the organization</p>
            </div>
            {/* removed rendering of permissions to avoid showing auth data in UI */}
          </div>

          {canCreate ? (
            <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <div>
                <label className="text-xs text-gray-500">Position Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="e.g. Software Engineer"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Grade Level</label>
                <input
                  type="number"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="e.g. 5"
                />
              </div>
              <div className="flex items-center gap-2">
                <div>
                  <label className="text-xs text-gray-500 block">Is Managerial</label>
                  <input
                    type="checkbox"
                    checked={isManagerial}
                    onChange={(e) => setIsManagerial(e.target.checked)}
                    className="h-4 w-4"
                  />
                </div>
              </div>
              <div>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  {creating ? "Creating..." : "Create Position"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4 text-sm text-gray-500">You do not have permission to create positions.</div>
          )}
        </div>

        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="text-sm font-medium mb-3">Positions</h3>

          {loading ? (
            <div className="py-6 text-center text-gray-500">Loading...</div>
          ) : error ? (
            <div className="py-6 text-center text-red-500">{error}</div>
          ) : positions.length === 0 ? (
            <div className="py-6 text-center text-gray-500">No Data Found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left bg-gray-50">
                    <th className="px-4 py-3">Position Title</th>
                    <th className="px-4 py-3">Grade Level</th>
                    <th className="px-4 py-3">Is Managerial</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => (
                    <tr key={p.positionId} className="border-t">
                      <td className="px-4 py-3">{p.positionTitle}</td>
                      <td className="px-4 py-3">{p.gradeLevel ?? "-"}</td>
                      <td className="px-4 py-3">{p.managerial ? "Yes" : "No"}</td>
                      <td className="px-4 py-3">{p.status ?? "UNKNOWN"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {canDelete ? (
                            <button
                              onClick={() => handleDelete(p.positionId)}
                              className="text-red-600 hover:underline text-sm"
                            >
                              Delete
                            </button>
                          ) : (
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

export default Positions;