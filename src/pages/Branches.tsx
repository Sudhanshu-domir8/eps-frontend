import React, { useEffect, useMemo, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { hasPermissionName, isSuperAdmin } from "@/utils/permission";
import { toast } from "sonner";

import {
  getBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
  activateBranch,
  deactivateBranch,
  getBranchesByCompany,
  getBranchesByLocation
} from "@/services/branchService";

import { getOrganizations } from "@/services/organizationService";
import { getCompaniesByOrg } from "@/services/companyService";
import { getLocationsByCompany } from "@/services/locationService";

import { Plus, Search, Eye, Pencil, Trash2, Power } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Branch = {
  branchId: number | string;
  branch_code?: string;
  branch_name?: string;
  branchCode?: string;
  branchName?: string;
  companyId?: number | string;
  company_id?: number | string;
  locationId?: number | string;
  location_id?: number | string;
  startDate?: string;
  status?: string;
  manager?: string;
  createdAt?: string;
  updatedAt?: string;
  [k: string]: any;
};

export default function Branches() {
  const { auth } = useAuth();
  const role = auth?.role ?? null;
  const permissions = auth?.permissions ?? [];

  // permissions
  const canRead = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_READ", permissions),
    [role, permissions]
  );
  const canCreate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_CREATE", permissions),
    [role, permissions]
  );
  const canUpdate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_UPDATE", permissions),
    [role, permissions]
  );
  const canDelete = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_DELETE", permissions),
    [role, permissions]
  );
  const canDetail = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_DETAIL", permissions),
    [role, permissions]
  );
  const canActivate = useMemo(
    () => isSuperAdmin(role, permissions) || hasPermissionName("BRANCH_ACTIVATE", permissions) || hasPermissionName("BRANCH_DEACTIVATE", permissions),
    [role, permissions]
  );

  const [branches, setBranches] = useState<Branch[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  // add/edit modal
  const [openForm, setOpenForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [form, setForm] = useState<any>({
    branch_code: "",
    branch_name: "",
    branchCode: "",
    branchName: "",
    companyId: "",
    locationId: "",
    startDate: "",
    status: "ACTIVE"
  });

  // confirm modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"DELETE" | "TOGGLE" | "">("");
  const [targetBranch, setTargetBranch] = useState<Branch | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  // details modal
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [details, setDetails] = useState<Branch | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  /* ---------- Data loaders ---------- */
  const loadCompaniesAndLocations = async () => {
    try {
      const orgs = await getOrganizations();
      setOrganizations(orgs || []);

      const companyResponses = await Promise.all(
        (orgs || []).map((o: any) => getCompaniesByOrg(o.organizationId))
      );
      const allCompanies = companyResponses.flatMap((r: any) =>
        Array.isArray(r) ? r : r?.data || []
      );
      setCompanies(allCompanies || []);

      // fetch locations for each company
      const locationResponses = await Promise.all(
        (allCompanies || []).map((c: any) => getLocationsByCompany(c.companyId))
      );
      const allLocations = locationResponses.flatMap((r: any) =>
        Array.isArray(r) ? r : r?.data || []
      );
      setLocations(allLocations || []);
    } catch (err) {
      console.error("Failed to load companies/locations", err);
    }
  };

  const normalizeBranch = (item: any): Branch => {
    // support both camelCase and snake_case and nested shapes
    const branchId = item.branchId ?? item.branch_id ?? item.id;
    const branchCode = item.branchCode ?? item.branch_code ?? item.code ?? "";
    const branchName = item.branchName ?? item.branch_name ?? item.name ?? "";
    const companyId = item.companyId ?? item.company_id ?? item.company?.companyId ?? item.company?.id;
    const locationId = item.locationId ?? item.location_id ?? item.location?.locationId ?? item.location?.id;
    const startDate = item.startDate ?? item.start_date ?? item.start;
    const status = item.status ?? item.state ?? "INACTIVE";

    return {
      ...item,
      branchId,
      branchCode,
      branchName,
      companyId,
      locationId,
      startDate,
      status
    };
  };

  const loadBranches = async () => {
    if (!canRead) return setBranches([]);
    setLoading(true);
    try {
      const res = await getBranches();
      console.log("Branches API response:", res);
      const data = Array.isArray(res) ? res : res?.data || res || [];
      const normalized = (data || []).map((item: any) => normalizeBranch(item));
      setBranches(normalized);
    } catch (err) {
      console.error("Failed to load branches", err);
      toast.error("Failed to load branches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadCompaniesAndLocations();
      await loadBranches();
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, permissions]);

  /* ---------- Helpers ---------- */
  const findCompany = (id?: number | string) =>
    companies.find((c) => String(c.companyId) === String(id));

  const findLocation = (id?: number | string) =>
    locations.find((l) => String(l.locationId) === String(id));

  const findOrganizationForCompany = (companyId?: number | string) => {
    const comp = findCompany(companyId);
    return organizations.find((o) => o.organizationId === comp?.organizationId);
  };

  const filtered = branches.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const comp = findCompany(b.companyId)?.companyName || "";
    const loc = findLocation(b.locationId)?.locationName || "";
    return (
      String(b.branchId).includes(q) ||
      (b.branchName || "").toLowerCase().includes(q) ||
      (b.branchCode || "").toLowerCase().includes(q) ||
      comp.toLowerCase().includes(q) ||
      loc.toLowerCase().includes(q)
    );
  });

  /* ---------- Open Add ---------- */
  const openAdd = () => {
    setIsEdit(false);
    setEditingId(null);
    setForm({
      branch_code: "",
      branch_name: "",
      branchCode: "",
      branchName: "",
      companyId: companies[0]?.companyId ?? "",
      locationId: "",
      startDate: "",
      status: "ACTIVE"
    });
    setOpenForm(true);
  };

  /* ---------- Open Edit ---------- */
  const openEdit = (b: Branch) => {
    setIsEdit(true);
    setEditingId(b.branchId);
    setForm({
      branch_code: b.branch_code ?? b.branchCode ?? "",
      branch_name: b.branch_name ?? b.branchName ?? "",
      branchCode: b.branchCode ?? b.branch_code ?? "",
      branchName: b.branchName ?? b.branch_name ?? "",
      companyId: b.companyId ?? b.company_id ?? "",
      locationId: b.locationId ?? b.location_id ?? "",
      startDate: b.startDate ?? b.start_date ?? "",
      status: b.status ?? "ACTIVE"
    });
    // ensure locations for selected company are available
    if (b.companyId) {
      getLocationsByCompany(b.companyId).then((res) => {
        const locs = Array.isArray(res) ? res : res?.data || [];
        setLocations((prev) => {
          const map = new Map(prev.map((p) => [String(p.locationId), p]));
          locs.forEach((l: any) => map.set(String(l.locationId), l));
          return Array.from(map.values());
        });
      }).catch(()=>{});
    }
    setOpenForm(true);
  };

  /* ---------- Save (create/update) ---------- */
  const handleSave = async () => {
    if (!form.branchCode?.trim() && !form.branch_code?.trim()) {
      toast.error("Please provide branch code");
      return;
    }
    if (!form.branchName?.trim() && !form.branch_name?.trim()) {
      toast.error("Please provide branch name");
      return;
    }
    if (!form.companyId) {
      toast.error("Please select company");
      return;
    }

    setFormLoading(true);
    try {
      const payload: any = {
        branch_code: form.branchCode ?? form.branch_code,
        branch_name: form.branchName ?? form.branch_name,
        companyId: Number(form.companyId),
        locationId: form.locationId ? Number(form.locationId) : null,
        startDate: form.startDate || null
      };

      if (isEdit && editingId) {
        await updateBranch(editingId, payload);
        const original = branches.find((br) => String(br.branchId) === String(editingId));
        if (original && original.status !== form.status) {
          if (String(form.status).toUpperCase() === "ACTIVE") {
            await activateBranch(editingId);
          } else {
            await deactivateBranch(editingId);
          }
        }
        toast.success("Branch updated");
      } else {
        await createBranch({ ...payload, status: form.status });
        toast.success("Branch created");
      }
      setOpenForm(false);
      await loadBranches();
    } catch (err) {
      console.error("Save branch failed", err);
      toast.error("Save failed");
    } finally {
      setFormLoading(false);
    }
  };

  /* ---------- Delete / Toggle with confirm ---------- */
  const openConfirmDelete = (b: Branch) => {
    setTargetBranch(b);
    setConfirmAction("DELETE");
    setConfirmOpen(true);
  };

  const openConfirmToggle = (b: Branch) => {
    setTargetBranch(b);
    setConfirmAction("TOGGLE");
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!targetBranch || !confirmAction) return;
    setConfirmLoading(true);
    try {
      if (confirmAction === "DELETE") {
        await deleteBranch(targetBranch.branchId);
        toast.success("Branch deleted");
      } else if (confirmAction === "TOGGLE") {
        if (String(targetBranch.status).toUpperCase() === "ACTIVE") {
          await deactivateBranch(targetBranch.branchId);
          toast.success("Branch deactivated");
        } else {
          await activateBranch(targetBranch.branchId);
          toast.success("Branch activated");
        }
      }
      setConfirmOpen(false);
      setTargetBranch(null);
      setConfirmAction("");
      await loadBranches();
    } catch (err) {
      console.error("Confirm action failed", err);
      toast.error("Operation failed");
    } finally {
      setConfirmLoading(false);
    }
  };

  /* ---------- Details ---------- */
  const openDetails = async (id: number | string) => {
    if (!canDetail && !canRead) return;
    setDetailsLoading(true);
    setDetailsOpen(true);
    setDetails(null);
    try {
      const data = await getBranchById(id);
      console.log("Branch details raw:", data);
      const normalized = normalizeBranch(data || {});
      setDetails(normalized);
    } catch (err) {
      console.error("Failed to load details", err);
      toast.error("Failed to load details");
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  /* ---------- Company changed => load locations ---------- */
  const handleCompanyChange = async (companyId: string | number) => {
    setForm((s: any) => ({ ...s, companyId, locationId: "" }));
    if (!companyId) return;
    try {
      const res = await getLocationsByCompany(companyId);
      const locs = Array.isArray(res) ? res : res?.data || [];
      // merge with existing list
      setLocations((prev) => {
        const map = new Map(prev.map((p) => [String(p.locationId), p]));
        locs.forEach((l: any) => map.set(String(l.locationId), l));
        return Array.from(map.values());
      });
    } catch (err) {
      // ignore
    }
  };

  /* ---------- UI ---------- */
  return (
    <AppLayout title="Branch Management" subtitle="Manage company branches">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Branch Management</h2>
            <p className="text-sm text-gray-500 mt-1">Manage company branches</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <Input
                className="pl-10 h-10 rounded-lg w-72"
                placeholder="Search branches, company, location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {canCreate && (
              <Button onClick={openAdd} className="flex items-center gap-2 h-10">
                <Plus size={14} /> Add Branch
              </Button>
            )}
          </div>
        </div>

        <Card className="rounded-2xl shadow-sm border">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm">Branch List</CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-600 uppercase">
                    <th className="p-3 w-[80px]">ID</th>
                    <th className="p-3 w-[140px]">Branch Code</th>
                    <th className="p-3">Branch Name</th>
                    <th className="p-3 w-[220px]">Company</th>
                    <th className="p-3 w-[220px]">Location</th>
                    <th className="p-3 w-[140px]">Start Date</th>
                    <th className="p-3 w-[120px] text-center">Status</th>
                    <th className="p-3 w-[160px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-gray-500">Loading...</td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-gray-500">No branches found</td>
                    </tr>
                  ) : (
                    filtered.map((b) => {
                      const comp = findCompany(b.companyId);
                      const loc = findLocation(b.locationId);
                      return (
                        <tr key={b.branchId} className="border-t hover:bg-gray-50">
                          <td className="p-3 align-middle whitespace-nowrap">{b.branchId}</td>

                          <td className="p-3 align-middle whitespace-nowrap">{b.branchCode ?? b.branch_code ?? "-"}</td>

                          <td className="p-3 align-middle">
                            <button
                              onClick={() => openDetails(b.branchId)}
                              className="text-sm font-medium text-blue-600 hover:underline truncate max-w-[420px] block whitespace-nowrap"
                            >
                              {b.branchName ?? b.branch_name ?? "-"}
                            </button>
                          </td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{comp?.companyName || "-"}</td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{loc?.locationName || "-"}</td>

                          <td className="p-3 align-middle whitespace-nowrap">{b.startDate ? new Date(b.startDate).toLocaleDateString() : "-"}</td>

                          <td className="p-3 align-middle text-center">
                            <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                              String(b.status).toUpperCase() === "ACTIVE"
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-500"
                            }`}>
                              {b.status || "INACTIVE"}
                            </span>
                          </td>

                          <td className="p-3 align-middle text-center">
                            <div className="flex items-center justify-center gap-4">
                              <button
                                onClick={() => openDetails(b.branchId)}
                                title="View"
                                className="text-gray-600 hover:text-gray-900"
                              >
                                <Eye size={16} />
                              </button>

                              {canUpdate && (
                                <button
                                  onClick={() => openEdit(b)}
                                  title="Edit"
                                  className="text-gray-600 hover:text-gray-900"
                                >
                                  <Pencil size={16} />
                                </button>
                              )}

                              {canActivate && (
                                <button
                                  onClick={() => openConfirmToggle(b)}
                                  title={String(b.status).toUpperCase() === "ACTIVE" ? "Deactivate" : "Activate"}
                                  className="text-gray-600 hover:text-gray-900"
                                >
                                  <Power size={16} />
                                </button>
                              )}

                              {canDelete && (
                                <button
                                  onClick={() => openConfirmDelete(b)}
                                  title="Delete"
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Add / Edit Modal */}
        {openForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpenForm(false);
            }}
          >
            <div
              ref={formRef}
              className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{isEdit ? "Edit Branch" : "Add Branch"}</h3>
                  <p className="mt-1 text-sm text-gray-500">{isEdit ? "Update branch details" : "Create a new branch"}</p>
                </div>
                <button onClick={() => setOpenForm(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">
                  <XIcon />
                </button>
              </div>

              <div className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Branch Code</label>
                    <input
                      type="text"
                      value={form.branchCode ?? form.branch_code ?? ""}
                      onChange={(e) => setForm({ ...form, branchCode: e.target.value, branch_code: e.target.value })}
                      disabled={isEdit}
                      className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm ${isEdit ? "bg-gray-100" : ""}`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Branch Name</label>
                    <input
                      type="text"
                      value={form.branchName ?? form.branch_name ?? ""}
                      onChange={(e) => setForm({ ...form, branchName: e.target.value, branch_name: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company</label>
                    <select
                      value={form.companyId}
                      onChange={(e) => handleCompanyChange(e.target.value)}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="">Select Company</option>
                      {companies.map((c) => (
                        <option key={c.companyId} value={c.companyId}>
                          {c.companyName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Location</label>
                    <select
                      value={form.locationId}
                      onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="">Select Location</option>
                      {locations
                        .filter((l) => !form.companyId || String(l.companyId) === String(form.companyId))
                        .map((l) => (
                          <option key={l.locationId} value={l.locationId}>
                            {l.locationName}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                    <input
                      type="date"
                      value={form.startDate || ""}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                  <button onClick={() => setOpenForm(false)} className="h-10 px-4 rounded-md bg-gray-100 text-gray-700">
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={formLoading} className={`h-10 px-4 rounded-md text-white ${formLoading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"}`}>
                    {formLoading ? "Saving..." : isEdit ? "Update" : "Create"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {confirmOpen && targetBranch && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setConfirmOpen(false);
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-xl p-6" onMouseDown={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-gray-900">Confirm</h3>
              <p className="mt-3 text-sm text-gray-600">
                {confirmAction === "DELETE" && `Do you want to delete branch "${targetBranch.branchName ?? targetBranch.branch_name}"?`}
                {confirmAction === "TOGGLE" && `Do you want to change status for "${targetBranch.branchName ?? targetBranch.branch_name}"?`}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button className="h-10 px-4 rounded-md bg-gray-100" onClick={() => setConfirmOpen(false)} disabled={confirmLoading}>
                  Cancel
                </button>
                <button
                  className={`h-10 px-4 rounded-md text-white ${confirmLoading ? "bg-gray-400" : confirmAction === "DELETE" ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}`}
                  onClick={handleConfirm}
                  disabled={confirmLoading}
                >
                  {confirmLoading ? "Processing..." : confirmAction === "DELETE" ? "Delete" : "Yes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {detailsOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDetailsOpen(false);
            }}
          >
            <div className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{detailsLoading ? "Loading..." : details?.branchName ?? details?.branch_name ?? "Branch Details"}</h3>
                  <p className="mt-1 text-sm text-gray-500">Full branch information</p>
                </div>
                <button onClick={() => setDetailsOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100">
                  <XIcon />
                </button>
              </div>

              <div className="px-6 pb-6">
                {detailsLoading ? (
                  <div className="p-6 text-center text-gray-500">Loading details...</div>
                ) : details ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs text-gray-500">Branch Name</div>
                      <div className="text-sm text-gray-800">{details.branchName ?? details.branch_name ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Branch Code</div>
                      <div className="text-sm text-gray-800">{details.branchCode ?? details.branch_code ?? "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Manager</div>
                      <div className="text-sm text-gray-800">{details.manager || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Start Date</div>
                      <div className="text-sm text-gray-800">{details.startDate ? new Date(details.startDate).toLocaleDateString() : "-"}</div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500">Company</div>
                      <div className="text-sm text-gray-800">{details.companyName || findCompany(details.companyId)?.companyName || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Location</div>
                      <div className="text-sm text-gray-800">{details.locationName || findLocation(details.locationId)?.locationName || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Status</div>
                      <div className="text-sm text-gray-800">{details.status || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Created At</div>
                      <div className="text-sm text-gray-800">{details.createdAt ? new Date(details.createdAt).toLocaleString() : "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Updated At</div>
                      <div className="text-sm text-gray-800">{details.updatedAt ? new Date(details.updatedAt).toLocaleString() : "-"}</div>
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

      </div>
    </AppLayout>
  );
}

/* ---------- small X icon component to avoid extra imports ---------- */
function XIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}