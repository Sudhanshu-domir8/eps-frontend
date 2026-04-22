import { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  getLegalUnits,
  getLegalUnitById,
  createLegalUnit,
  updateLegalUnit,
  deleteLegalUnit,
  activateLegalUnit,
  deactivateLegalUnit
} from "@/services/legalUnitService";

import { getOrganizations } from "@/services/organizationService";
import { getCompaniesByOrg } from "@/services/companyService";

import { Plus, Trash2, Power, Pencil, Search, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";

interface LegalUnit {
  legalUnitId: number | string;
  legalUnitName: string;
  registrationType?: string;
  gstVatNo?: string;
  panCin?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  email?: string;
  phone?: string;
  financialYearStart?: string;
  companyId?: number | string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

const LegalUnits = () => {
  const [legalUnits, setLegalUnits] = useState<LegalUnit[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState<"DELETE" | "TOGGLE" | "">("");
  const [selectedUnit, setSelectedUnit] = useState<LegalUnit | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [form, setForm] = useState<any>({
    legalUnitName: "",
    registrationType: "",
    gstVatNo: "",
    panCin: "",
    country: "",
    state: "",
    city: "",
    address: "",
    email: "",
    phone: "",
    financialYearStart: "",
    companyId: "",
    status: "ACTIVE"
  });

  const [isEdit, setIsEdit] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsUnit, setDetailsUnit] = useState<LegalUnit | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const confirmRef = useRef<HTMLDivElement | null>(null);
  const addRef = useRef<HTMLDivElement | null>(null);

  /* ========== Data Loaders ========== */
  const loadOrganizationsAndCompanies = async () => {
    try {
      const orgs = await getOrganizations();
      setOrganizations(orgs || []);

      const responses = await Promise.all(
        (orgs || []).map((org: any) => getCompaniesByOrg(org.organizationId))
      );

      const allCompanies = responses.flatMap((r: any) => (Array.isArray(r) ? r : r?.data || []));
      setCompanies(allCompanies || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load organizations/companies");
    }
  };

  const loadLegalUnits = async () => {
    try {
      const res = await getLegalUnits();
      const units = Array.isArray(res) ? res : res?.data || res || [];
      setLegalUnits(units || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load legal units");
    }
  };

  useEffect(() => {
    const init = async () => {
      await loadOrganizationsAndCompanies();
      await loadLegalUnits();
    };
    init();
  }, []);

  /* ========== Helpers ========== */
  const findCompanyById = (id: number | string | undefined) =>
    companies.find((c) => String(c.companyId) === String(id));

  const findOrganizationForCompany = (companyId: number | string | undefined) => {
    const comp = findCompanyById(companyId);
    return organizations.find((o) => o.organizationId === comp?.organizationId);
  };

  const filtered = legalUnits.filter((u) =>
    (u.legalUnitName || "").toLowerCase().includes(search.toLowerCase())
  );

  /* ========== Add / Edit Modal Handlers ========== */
  const openAddModal = () => {
    setIsEdit(false);
    setEditingId(null);
    setForm({
      legalUnitName: "",
      registrationType: "",
      gstVatNo: "",
      panCin: "",
      country: "",
      state: "",
      city: "",
      address: "",
      email: "",
      phone: "",
      financialYearStart: "",
      companyId: companies[0]?.companyId ?? "",
      status: "ACTIVE"
    });
    setOpenModal(true);
  };

  const openEditModal = (unit: LegalUnit) => {
    setIsEdit(true);
    setEditingId(unit.legalUnitId);
    setForm({
      legalUnitName: unit.legalUnitName || "",
      registrationType: unit.registrationType || "",
      gstVatNo: unit.gstVatNo || "",
      panCin: unit.panCin || "",
      country: unit.country || "",
      state: unit.state || "",
      city: unit.city || "",
      address: unit.address || "",
      email: unit.email || "",
      phone: unit.phone || "",
      financialYearStart: unit.financialYearStart || "",
      companyId: unit.companyId || "",
      status: unit.status || "ACTIVE"
    });
    setOpenModal(true);
  };

  const handleSave = async () => {
    if (!form.legalUnitName?.trim() || !form.companyId) {
      toast.error("Please provide legal unit name and company");
      return;
    }

    setModalLoading(true);
    try {
      const payload = {
        legalUnitName: form.legalUnitName,
        registrationType: form.registrationType,
        gstVatNo: form.gstVatNo,
        panCin: form.panCin,
        country: form.country,
        state: form.state,
        city: form.city,
        address: form.address,
        email: form.email,
        phone: form.phone,
        financialYearStart: form.financialYearStart,
        companyId: Number(form.companyId)
      };

      if (isEdit && editingId) {
        await updateLegalUnit(editingId, payload);
        const original = legalUnits.find((lu) => String(lu.legalUnitId) === String(editingId));
        if (original && original.status !== form.status) {
          if (String(form.status).toUpperCase() === "ACTIVE") {
            await activateLegalUnit(editingId);
          } else {
            await deactivateLegalUnit(editingId);
          }
        }
        toast.success("Updated legal unit");
      } else {
        await createLegalUnit({ ...payload, status: form.status });
        toast.success("Created legal unit");
      }

      setOpenModal(false);
      await loadLegalUnits();
    } catch (err) {
      console.error(err);
      toast.error("Save failed");
    } finally {
      setModalLoading(false);
    }
  };

  /* ========== Activate / Deactivate / Delete with confirmation ========== */
  const handleToggleClick = (unit: LegalUnit) => {
    setSelectedUnit(unit);
    setActionType("TOGGLE");
    setConfirmOpen(true);
  };

  const handleDeleteClick = (unit: LegalUnit) => {
    setSelectedUnit(unit);
    setActionType("DELETE");
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedUnit || !actionType) return;
    setConfirmLoading(true);
    try {
      if (actionType === "DELETE") {
        await deleteLegalUnit(selectedUnit.legalUnitId);
        toast.success("Deleted legal unit");
      } else if (actionType === "TOGGLE") {
        const id = selectedUnit.legalUnitId;
        if (String(selectedUnit.status).toUpperCase() === "ACTIVE") {
          await deactivateLegalUnit(id);
          toast.success("Deactivated legal unit");
        } else {
          await activateLegalUnit(id);
          toast.success("Activated legal unit");
        }
      }
      setConfirmOpen(false);
      setSelectedUnit(null);
      setActionType("");
      await loadLegalUnits();
    } catch (err) {
      console.error(err);
      toast.error("Operation failed");
    } finally {
      setConfirmLoading(false);
    }
  };

  /* ========== Details modal: fetch single unit ========== */
  const openDetails = async (id: number | string) => {
    setDetailsLoading(true);
    setDetailsUnit(null);
    setDetailsOpen(true);
    try {
      const data = await getLegalUnitById(id);
      console.log("Legal Unit Details:", data);
      setDetailsUnit(data || null);
    } catch (err) {
      console.error("Failed to load legal unit details", err);
      toast.error("Failed to load details");
      setDetailsOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  /* ========== Modal ESC / background handling ========== */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (confirmOpen) {
          setConfirmOpen(false);
          setSelectedUnit(null);
          setActionType("");
        }
        if (openModal) setOpenModal(false);
        if (detailsOpen) setDetailsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmOpen, openModal, detailsOpen]);

  /* ========== Render ========== */
  return (
    <AppLayout title="Legal Units" subtitle="Manage legal entities">
      <div className="p-6 space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Legal Units</h1>
            <p className="text-sm text-gray-500">Manage legal entities for companies</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <Input
                className="pl-10 h-10 rounded-lg w-72"
                placeholder="Search legal unit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Button onClick={openAddModal} className="flex items-center gap-2 rounded-lg h-10">
              <Plus className="h-4 w-4" />
              Add Legal Unit
            </Button>
          </div>
        </div>

        {/* Table */}
        <Card className="rounded-2xl shadow-sm border p-4">
          <CardHeader className="px-0 pb-0">
            <CardTitle className="text-base">Legal Unit List</CardTitle>
          </CardHeader>

          <CardContent className="px-0 pt-4">
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-600 uppercase">
                    <th className="p-3 w-[320px]">Name</th>
                    <th className="p-3 w-[220px]">Company</th>
                    <th className="p-3 w-[140px]">GST / VAT</th>
                    <th className="p-3 w-[140px]">PAN / CIN</th>
                    <th className="p-3 w-[120px]">Country</th>
                    <th className="p-3 w-[120px] text-center">Status</th>
                    <th className="p-3 w-[140px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <Plus className="h-6 w-6 text-gray-300" />
                          <div className="text-sm">No legal units found</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((unit) => {
                      const company = findCompanyById(unit.companyId);
                      return (
                        <tr key={unit.legalUnitId} className="border-b hover:bg-gray-50 transition-colors align-middle">
                          <td className="p-3 align-middle max-w-[320px]">
                            <button
                              onClick={() => openDetails(unit.legalUnitId)}
                              className="text-left text-sm font-medium text-blue-600 hover:underline truncate max-w-full block whitespace-nowrap"
                              title="View details"
                            >
                              {unit.legalUnitName}
                            </button>
                          </td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{company?.companyName || "-"}</td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{unit.gstVatNo || "-"}</td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{unit.panCin || "-"}</td>

                          <td className="p-3 align-middle whitespace-nowrap text-gray-700">{unit.country || "-"}</td>

                          <td className="p-3 align-middle text-center">
                            <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                              String(unit.status).toUpperCase() === "ACTIVE"
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-500"
                            }`}>
                              {unit.status || "INACTIVE"}
                            </span>
                          </td>

                          <td className="p-3 align-middle text-center">
                            <div className="flex items-center justify-center gap-4">
                              <button
                                onClick={() => openEditModal(unit)}
                                title="Edit"
                                className="text-gray-600 hover:text-gray-900"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => handleToggleClick(unit)}
                                title={String(unit.status).toUpperCase() === "ACTIVE" ? "Deactivate" : "Activate"}
                                className={`text-gray-600 hover:text-gray-900`}
                              >
                                <Power size={16} />
                              </button>

                              <button
                                onClick={() => handleDeleteClick(unit)}
                                title="Delete"
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={16} />
                              </button>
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
        {openModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpenModal(false);
            }}
            aria-modal="true"
            role="dialog"
          >
            <div
              ref={addRef}
              className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{isEdit ? "Edit Legal Unit" : "Add Legal Unit"}</h3>
                  <p className="mt-1 text-sm text-gray-500">{isEdit ? "Update legal unit details" : "Create a new legal unit"}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-6 pb-6">
                <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Legal Unit Name</label>
                      <input
                        type="text"
                        value={form.legalUnitName}
                        onChange={(e) => setForm({ ...form, legalUnitName: e.target.value })}
                        placeholder="Acme Legal Pvt Ltd"
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Company</label>
                      <select
                        value={form.companyId}
                        onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
                      <label className="block text-sm font-medium text-gray-700">GST / VAT No</label>
                      <input
                        type="text"
                        value={form.gstVatNo}
                        onChange={(e) => setForm({ ...form, gstVatNo: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">PAN / CIN</label>
                      <input
                        type="text"
                        value={form.panCin}
                        onChange={(e) => setForm({ ...form, panCin: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Country</label>
                      <input
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">State</label>
                      <input
                        type="text"
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">City</label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Address</label>
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <input
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Financial Year Start</label>
                      <input
                        type="date"
                        value={form.financialYearStart}
                        onChange={(e) => setForm({ ...form, financialYearStart: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t px-6 py-4 bg-white flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenModal(false)}
                    className="h-10 px-4 rounded-md bg-gray-100 text-sm text-gray-700 hover:bg-gray-200 transition"
                    disabled={modalLoading}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className={`inline-flex h-10 items-center rounded-md px-4 text-sm text-white transition ${
                      modalLoading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                    }`}
                    disabled={modalLoading}
                  >
                    {modalLoading ? (isEdit ? "Updating..." : "Creating...") : isEdit ? "Update" : "Create"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {confirmOpen && selectedUnit && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setConfirmOpen(false);
                setSelectedUnit(null);
                setActionType("");
              }
            }}
            aria-modal="true"
            role="dialog"
          >
            <div
              ref={confirmRef}
              className="w-full max-w-md rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900">Confirm Action</h3>

                <p className="mt-3 text-sm text-gray-600">
                  {actionType === "DELETE" && `Are you sure you want to delete "${selectedUnit.legalUnitName}"? This action cannot be undone.`}
                  {actionType === "TOGGLE" && `Are you sure you want to change the status of "${selectedUnit.legalUnitName}"?`}
                </p>
              </div>

              <div className="border-t px-6 py-4 bg-white flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmOpen(false);
                    setSelectedUnit(null);
                    setActionType("");
                  }}
                  className="h-10 px-4 rounded-md bg-gray-100 text-sm text-gray-700 hover:bg-gray-200 transition"
                  disabled={confirmLoading}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className={`h-10 px-4 rounded-md text-sm text-white transition ${
                    confirmLoading
                      ? "opacity-70 cursor-not-allowed bg-gray-400"
                      : actionType === "DELETE"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                  disabled={confirmLoading}
                >
                  {confirmLoading ? "Processing..." : actionType === "DELETE" ? "Delete" : "Yes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {detailsOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDetailsOpen(false);
            }}
          >
            <div
              className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{detailsLoading ? "Loading..." : detailsUnit?.legalUnitName || "Details"}</h3>
                  <p className="mt-1 text-sm text-gray-500">Legal unit details</p>
                </div>
                <button
                  onClick={() => setDetailsOpen(false)}
                  className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-6 pb-6">
                {detailsLoading ? (
                  <div className="p-6 text-center text-gray-500">Loading details...</div>
                ) : detailsUnit ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">Name</div>
                      <div className="text-sm text-gray-800">{detailsUnit.legalUnitName || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">GST / VAT</div>
                      <div className="text-sm text-gray-800">{detailsUnit.gstVatNo || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">PAN / CIN</div>
                      <div className="text-sm text-gray-800">{detailsUnit.panCin || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Registration Type</div>
                      <div className="text-sm text-gray-800">{detailsUnit.registrationType || "-"}</div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">Company</div>
                      <div className="text-sm text-gray-800">{detailsUnit.companyName || findCompanyById(detailsUnit.companyId)?.companyName || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Organization</div>
                      <div className="text-sm text-gray-800">{detailsUnit.organizationName || findOrganizationForCompany(detailsUnit.companyId)?.organizationName || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Country</div>
                      <div className="text-sm text-gray-800">{detailsUnit.country || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">State</div>
                      <div className="text-sm text-gray-800">{detailsUnit.state || "-"}</div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">City</div>
                      <div className="text-sm text-gray-800">{detailsUnit.city || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Address</div>
                      <div className="text-sm text-gray-800">{detailsUnit.address || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Email</div>
                      <div className="text-sm text-gray-800">{detailsUnit.email || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Phone</div>
                      <div className="text-sm text-gray-800">{detailsUnit.phone || "-"}</div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">Status</div>
                      <div className="text-sm text-gray-800">{detailsUnit.status || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Financial Year Start</div>
                      <div className="text-sm text-gray-800">{detailsUnit.financialYearStart || "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Created At</div>
                      <div className="text-sm text-gray-800">{detailsUnit.createdAt ? new Date(detailsUnit.createdAt).toLocaleString() : "-"}</div>

                      <div className="text-xs text-gray-500 mt-3">Updated At</div>
                      <div className="text-sm text-gray-800">{detailsUnit.updatedAt ? new Date(detailsUnit.updatedAt).toLocaleString() : "-"}</div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-gray-500">No details available</div>
                )}

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    className="h-10 px-4 rounded-md border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setDetailsOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default LegalUnits;