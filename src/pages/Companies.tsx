import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";

import {
  getCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
  toggleCompanyStatus
} from "@/services/companyService";

import { getOrganizations } from "@/services/organizationService";
import {
  getAllDepartments,
  assignDepartmentToCompany
} from "@/services/departmentService";

import { Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

// RBAC
import { hasPermission } from "@/utils/permission";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";

interface Company {
  companyId: number;
  companyCode: string;
  companyName: string;
  organizationId: number;
  status: string;
}

interface Department {
  departmentId?: number;
  name?: string;
  [k: string]: any;
}

export default function Companies() {
  if (!hasPermission("ORG_COMPANY_READ")) {
    return <Navigate to="/hr" />;
  }

  const [companies, setCompanies] = useState<Company[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState<"DELETE" | "TOGGLE" | null>(null);
  const [targetCompany, setTargetCompany] = useState<Company | null>(null);

  const [formData, setFormData] = useState<any>({
    companyId: null,
    companyName: "",
    companyCode: "",
    organizationId: null,
    status: "ACTIVE"
  });

  // Departments: fetched list and selected names
  const [departmentsList, setDepartmentsList] = useState<Department[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);

  // Keep original selected company so we can detect status changes
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState("");

  const loadOrganizations = async () => {
    try {
      const res = await getOrganizations();
      setOrganizations(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load organizations");
    }
  };

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const res = await getCompanies();
      setCompanies(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load companies");
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await getAllDepartments();
      console.log("departments", res);
      const list = Array.isArray(res)
        ? res.map((dept: any) => {
            const deptLabel =
              dept.departmentName ||
              dept.name ||
              dept.deptName ||
              dept.title ||
              "Unnamed Department";
            const deptId = dept.departmentId ?? dept.id ?? null;
            return { ...dept, departmentId: deptId, name: deptLabel };
          })
        : [];
      setDepartmentsList(list);
    } catch (err) {
      console.error("Failed to load departments", err);
      setDepartmentsList([]);
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadOrganizations();
      await loadCompanies();
    };
    init();
  }, []);

  const openAdd = async () => {
    setIsEdit(false);
    setSelectedCompany(null);
    setFormData({
      companyId: null,
      companyName: "",
      companyCode: "",
      organizationId: organizations[0]?.organizationId ?? null,
      status: "ACTIVE"
    });
    setSelectedDepartments([]);
    // fetch departments when modal opens
    await loadDepartments();
    setOpen(true);
  };

  const openEdit = (c: Company) => {
    setIsEdit(true);
    // store the original company so we can compare status later
    setSelectedCompany(c);
    setFormData({
      companyId: c.companyId,
      companyName: c.companyName,
      companyCode: c.companyCode,
      organizationId: c.organizationId ?? (organizations[0]?.organizationId ?? null),
      status: c.status ?? "ACTIVE"
    });
    // departments selection only used during creation per requirements
    setSelectedDepartments([]);
    setOpen(true);
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    // keep organizationId as number
    if (name === "organizationId") {
      setFormData((s: any) => ({ ...s, [name]: value === "" ? null : Number(value) }));
    } else {
      setFormData((s: any) => ({ ...s, [name]: value }));
    }
  };

  const toggleDepartmentSelection = (name: string) => {
    setSelectedDepartments((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  };

  const selectAllDepartments = () => {
    const names = departmentsList.map((d) => String(d.name ?? "").trim()).filter(Boolean);
    setSelectedDepartments(names);
  };

  const deselectAllDepartments = () => {
    setSelectedDepartments([]);
  };

  async function handleSave() {
    if (!formData.companyName || !formData.companyCode || !formData.organizationId) {
      toast.error("All fields are required");
      return;
    }
    setSaving(true);
    try {
      if (isEdit && formData.companyId) {
        const updatePayload = {
          companyName: formData.companyName,
          organizationId: Number(formData.organizationId)
        };

        await updateCompany(formData.companyId, updatePayload);

        if (selectedCompany && selectedCompany.status !== formData.status) {
          await toggleCompanyStatus(formData.companyId, selectedCompany.status);
          const statusMsg = String(formData.status ?? "").toUpperCase() === "ACTIVE" ? "Activated" : "Deactivated";
          toast.success(`Company ${statusMsg}`);
        } else {
          toast.success("Company updated");
        }
      } else {
        const payload = {
          companyName: formData.companyName,
          companyCode: formData.companyCode,
          organizationId: Number(formData.organizationId),
          status: formData.status
        };

        const created = await createCompany(payload);

        let companyId: number | null = null;
        if (created) {
          if (typeof created === "number") companyId = created;
          else if (created.companyId != null) companyId = Number(created.companyId);
          else if (created.id != null) companyId = Number(created.id);
          else if (created.data?.companyId != null) companyId = Number(created.data.companyId);
          else if (Array.isArray(created) && created[0]?.companyId != null) companyId = Number(created[0].companyId);
        }

        if (!companyId) {
          await loadCompanies();
          const found = companies.find(c => c.companyCode === formData.companyCode);
          companyId = found?.companyId ?? null;
        }

        if (companyId && selectedDepartments.length > 0) {
          for (const deptName of selectedDepartments) {
            try {
              const dept = departmentsList.find(d => String(d.name ?? "").trim() === String(deptName).trim());
              const deptId = dept?.departmentId ?? null;
              if (deptId != null) {
                await assignDepartmentToCompany({ companyId: companyId, departmentId: deptId });
              } else {
                // best-effort: skip if no id found
                console.warn("No department id found for:", deptName);
              }
            } catch (err) {
              console.error("Failed to assign department to company", deptName, err);
            }
          }
        }

        toast.success("Company created successfully");
      }

      setOpen(false);
      setSelectedCompany(null);
      setSelectedDepartments([]);
      await loadCompanies();
    } catch (err) {
      console.error(err);
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (c: Company) => {
    setTargetCompany(c);
    setConfirmTitle("Confirm Delete");
    setConfirmMessage("Do you want to delete this company?");
    setConfirmAction("DELETE");
    setConfirmOpen(true);
  };

  const confirmToggle = (c: Company) => {
    setTargetCompany(c);
    setConfirmTitle("Confirm Status Change");
    setConfirmMessage("Do you want to change company status?");
    setConfirmAction("TOGGLE");
    setConfirmOpen(true);
  };

  const performConfirm = async () => {
    if (!targetCompany || !confirmAction) return;
    setActionLoading(true);
    try {
      if (confirmAction === "DELETE") {
        await deleteCompany(targetCompany.companyId);
        toast.success("Deleted");
      } else if (confirmAction === "TOGGLE") {
        await toggleCompanyStatus(targetCompany.companyId, targetCompany.status);
        const msg = String(targetCompany.status || "").toUpperCase() === "ACTIVE" ? "Deactivated" : "Activated";
        toast.success(`Company ${msg}`);
      }
      setConfirmOpen(false);
      setTargetCompany(null);
      await loadCompanies();
    } catch (err) {
      console.error(err);
      toast.error("Operation failed");
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = companies.filter((c) =>
    (c.companyName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Companies Management" subtitle="Manage company entities">
      <div className="p-6 space-y-4">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Companies Management</h1>
            <p className="text-sm text-gray-500">Manage company records</p>
          </div>

          <div className="flex gap-2 items-center">
            <input
              className="border px-3 py-2 rounded"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {hasPermission("ORG_COMPANY_CREATE") && (
              <Button onClick={openAdd} className="flex items-center gap-2">
                <Plus size={16} /> Add Company
              </Button>
            )}
          </div>
        </div>

        {/* TABLE */}
        <Card className="rounded-2xl shadow-sm border p-4">
          <CardHeader className="px-0 pb-0">
            <CardTitle className="text-base">Company List</CardTitle>
          </CardHeader>

          <CardContent className="px-0 pt-4">
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-gray-600 text-xs uppercase">
                    <th className="p-3 w-[80px] text-left">ID</th>
                    <th className="p-3 w-[320px] text-left">Name</th>
                    <th className="p-3 w-[150px] text-left">Code</th>
                    <th className="p-3 w-[280px] text-left">Organization</th>
                    <th className="p-3 w-[120px] text-center">Status</th>
                    <th className="p-3 w-[160px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((c) => {
                    const org = organizations.find(o => o.organizationId === c.organizationId);
                    return (
                      <tr key={c.companyId} className="border-b hover:bg-gray-50 align-middle">
                        <td className="p-3 align-middle whitespace-nowrap">{c.companyId}</td>

                        <td className="p-3 align-middle max-w-[320px]">
                          <div className="truncate max-w-full whitespace-nowrap">{c.companyName}</div>
                        </td>

                        <td className="p-3 align-middle whitespace-nowrap">
                          <div className="text-sm text-muted-foreground">{c.companyCode}</div>
                        </td>

                        <td className="p-3 align-middle max-w-[280px]">
                          <div className="truncate max-w-full whitespace-nowrap">{org?.organizationName}</div>
                        </td>

                        <td className="p-3 align-middle text-center whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                            c.status === "ACTIVE"
                              ? "bg-green-100 text-green-600"
                              : "bg-gray-100 text-gray-500"
                          }`}>
                            {c.status}
                          </span>
                        </td>

                        <td className="p-3 align-middle text-center">
                          <div className="flex items-center justify-center gap-4">
                            {hasPermission("ORG_COMPANY_UPDATE") && (
                              <button
                                onClick={() => openEdit(c as Company)}
                                className="text-gray-600 hover:text-gray-900"
                                title="Edit"
                              >
                                <Pencil size={16} />
                              </button>
                            )}

                            {hasPermission("ORG_COMPANY_UPDATE") && (
                              <button
                                onClick={() => confirmToggle(c as Company)}
                                className="text-gray-600 hover:text-gray-900"
                                title="Toggle Status"
                              >
                                <RefreshCw size={16} />
                              </button>
                            )}

                            {hasPermission("ORG_COMPANY_DELETE") && (
                              <button
                                onClick={() => confirmDelete(c as Company)}
                                className="text-red-500 hover:text-red-700"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Company" : "Add Company"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <div className="text-xs mb-1">Company Name</div>
              <Input name="companyName" value={formData.companyName} onChange={handleChange} />
            </div>

            <div>
              <div className="text-xs mb-1">Company Code</div>
              <Input
                name="companyCode"
                value={formData.companyCode}
                onChange={handleChange}
                disabled={isEdit}
                className={isEdit ? "bg-gray-100" : ""}
              />
            </div>

            <div>
              <div className="text-xs mb-1">Organization</div>
              <select
                name="organizationId"
                value={formData.organizationId ?? ""}
                onChange={handleChange}
                className="w-full border rounded px-2 py-1"
              >
                <option value="">Select organization</option>
                {organizations.map((o) => (
                  <option key={o.organizationId} value={o.organizationId}>
                    {o.organizationName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs mb-1">Status</div>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full border rounded px-2 py-1">
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            {/* Departments Section (creation only) */}
            {!isEdit && (
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <div className="text-xs mb-1 font-medium">Departments</div>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={selectAllDepartments} className="text-sm text-blue-600 hover:underline">Select All</button>
                    <button type="button" onClick={deselectAllDepartments} className="text-sm text-gray-600 hover:underline">Deselect All</button>
                  </div>
                </div>

                <div className="mt-2 border rounded p-2 max-h-48 overflow-y-auto">
                  {departmentsList.length === 0 ? (
                    <div className="text-sm text-gray-500 p-2">No departments available</div>
                  ) : (
                    departmentsList.map((dept) => {
                      const deptLabel =
                        dept.name ||
                        dept.departmentName ||
                        dept.deptName ||
                        dept.title ||
                        "Unnamed Department";
                      const deptId = dept.departmentId ?? dept.id ?? deptId;
                      const checked = selectedDepartments.includes(deptLabel);
                      return (
                        <label key={deptId ?? deptLabel} className="flex items-center gap-3 px-2 py-1 hover:bg-gray-50 rounded">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDepartmentSelection(deptLabel)}
                            className="h-4 w-4"
                          />
                          <span className="text-sm">{deptLabel}</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => { setOpen(false); setSelectedDepartments([]); }}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm AlertDialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
            <AlertDialogDescription>{confirmMessage}</AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={performConfirm} disabled={actionLoading}>
              {actionLoading ? "Please wait..." : (confirmAction === "DELETE" ? "Delete" : "Yes")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}