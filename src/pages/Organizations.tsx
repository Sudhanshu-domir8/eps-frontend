import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  getOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  activateOrganization,
  deactivateOrganization
} from "@/services/organizationService";

import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Plus, Search, Pencil, Trash2, RefreshCw } from "lucide-react";

// RBAC IMPORT
import { hasPermission } from "@/utils/permission";

// Dialog / AlertDialog (shadcn pattern)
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

// Country select imports (react-select + react-select-country-list)
import Select from "react-select";
import countryList from "react-select-country-list";

const Organizations = () => {
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [form, setForm] = useState<any>({
    organizationId: null,
    organizationName: "",
    brandName: "",
    organizationType: "GROUP",
    country: "",
    status: "ACTIVE"
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [actionType, setActionType] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  // prepare country options once
  const countryOptions = useMemo(() => countryList().getData(), []);

  /* ================= LOAD ================= */
  const loadOrganizations = async () => {
    try {
      const data = await getOrganizations();
      setOrganizations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load organizations");
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  /* ================= ACTIONS ================= */
  const openConfirm = (type: string, id: number) => {
    setSelectedId(id);
    setActionType(type);

    if (type === "DELETE") {
      setConfirmTitle("Confirm Delete");
      setConfirmMessage("Do you want to delete this organization?");
    } else if (type === "ACTIVATE" || type === "DEACTIVATE") {
      setConfirmTitle("Confirm Status Change");
      setConfirmMessage("Do you want to change organization status?");
    } else {
      setConfirmTitle("Confirm");
      setConfirmMessage("Are you sure?");
    }

    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedId) return;
    setLoadingAction(true);
    try {
      if (actionType === "DELETE") {
        await deleteOrganization(selectedId);
        toast.success("Deleted successfully");
      } else if (actionType === "ACTIVATE") {
        await activateOrganization(selectedId);
        toast.success("Activated");
      } else if (actionType === "DEACTIVATE") {
        await deactivateOrganization(selectedId);
        toast.success("Deactivated");
      }
      setConfirmOpen(false);
      await loadOrganizations();
    } catch (err) {
      console.error(err);
      toast.error("Operation failed");
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDeleteClick = (id: number) => openConfirm("DELETE", id);
  const handleActivateClick = (id: number) => openConfirm("ACTIVATE", id);
  const handleDeactivateClick = (id: number) => openConfirm("DEACTIVATE", id);

  /* ================= ADD / EDIT ================= */
  const openAddModal = () => {
    setIsEdit(false);
    setForm({
      organizationId: null,
      organizationName: "",
      brandName: "",
      organizationType: "GROUP",
      country: "",
      status: "ACTIVE"
    });
    setOpen(true);
  };

  const openEditModal = (org: any) => {
    setIsEdit(true);
    setForm({
      organizationId: org.organizationId ?? null,
      organizationName: org.organizationName ?? "",
      brandName: org.brandName ?? "",
      organizationType: org.organizationType ?? "GROUP",
      country: org.country ?? "",
      status: org.status ?? "ACTIVE"
    });
    setOpen(true);
  };

  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setLoadingSave(true);
    try {
      if (isEdit && form.organizationId) {
        await updateOrganization(form.organizationId, form);
        toast.success("Updated successfully");
      } else {
        await createOrganization(form);
        toast.success("Created successfully");
      }
      setOpen(false);
      await loadOrganizations();
    } catch (err) {
      console.error(err);
      toast.error("Save failed");
    } finally {
      setLoadingSave(false);
    }
  };

  /* ================= SEARCH ================= */
  const filtered = organizations.filter((o) =>
    (o.organizationName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="p-6 space-y-4">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Organizations Management</h1>
            <p className="text-sm text-gray-500">Manage all organizations in your system</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <Input
                className="pl-10 h-10 rounded-lg"
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {hasPermission("ORG_CREATE") && (
              <Button onClick={openAddModal} className="flex items-center gap-2 rounded-lg h-10">
                <Plus className="h-4 w-4" />
                Add Organization
              </Button>
            )}
          </div>
        </div>

        {/* Table */}
        <Card className="rounded-2xl shadow-sm border p-4">
          <CardHeader className="px-0 pb-0">
            <CardTitle className="text-base">Organization List</CardTitle>
          </CardHeader>

          <CardContent className="px-0 pt-4">
            <table className="w-full text-sm table-fixed">
              <thead>
                <tr className="text-gray-600 text-xs uppercase">
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Brand</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Country</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((org) => (
                  <tr key={org.organizationId} className="border-b hover:bg-gray-50">

                    <td className="p-3">{org.organizationId}</td>
                    <td className="p-3 font-medium">{org.organizationName}</td>
                    <td className="p-3">{org.brandName}</td>
                    <td className="p-3">{org.organizationType}</td>
                    <td className="p-3">{org.country}</td>

                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        org.status === "ACTIVE"
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {org.status}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex justify-center gap-1">

                        {hasPermission("ORG_UPDATE") && (
                          <button onClick={() => openEditModal(org)} className="p-2 hover:bg-gray-100 rounded">
                            <Pencil className="h-4 w-4 text-gray-600" />
                          </button>
                        )}

                        {hasPermission("ORG_UPDATE") && (
                          org.status === "ACTIVE" ? (
                            <button
                              onClick={() => handleDeactivateClick(org.organizationId)}
                              className="p-2 hover:bg-yellow-100 rounded"
                            >
                              <RefreshCw className="h-4 w-4 text-yellow-600" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleActivateClick(org.organizationId)}
                              className="p-2 hover:bg-green-100 rounded"
                            >
                              <RefreshCw className="h-4 w-4 text-green-600" />
                            </button>
                          )
                        )}

                        {hasPermission("ORG_DELETE") && (
                          <button
                            onClick={() => handleDeleteClick(org.organizationId)}
                            className="p-2 hover:bg-red-100 rounded"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Organization" : "Add Organization"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <div className="text-xs mb-1">Name</div>
              <Input name="organizationName" value={form.organizationName} onChange={handleChange} />
            </div>

            <div>
              <div className="text-xs mb-1">Brand</div>
              <Input name="brandName" value={form.brandName} onChange={handleChange} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-xs mb-1">Type</div>
                <select name="organizationType" value={form.organizationType} onChange={handleChange} className="w-full border rounded px-2 py-1">
                  <option value="GROUP">GROUP</option>
                  <option value="SINGLE">SINGLE</option>
                </select>
              </div>

              <div>
                <div className="text-xs mb-1">Country</div>
                <Select
                  options={countryOptions}
                  value={countryOptions.find((item) => item.value === form.country) || null}
                  onChange={(selected: any) =>
                    setForm((prev: any) => ({ ...prev, country: selected?.value || "" }))
                  }
                  placeholder="Select Country"
                  isSearchable
                  classNamePrefix="react-select"
                />
              </div>
            </div>

            <div>
              <div className="text-xs mb-1">Status</div>
              <select name="status" value={form.status} onChange={handleChange} className="w-full border rounded px-2 py-1">
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <DialogFooter>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={loadingSave}>
                {loadingSave ? "Saving..." : "Save"}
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
            <AlertDialogDescription>
              {confirmMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm} disabled={loadingAction}>
              {loadingAction ? "Please wait..." : (actionType === "DELETE" ? "Delete" : "Yes")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default Organizations;