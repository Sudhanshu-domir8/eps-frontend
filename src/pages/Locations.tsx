import { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";

import { getOrganizations } from "@/services/organizationService";
import { getCompaniesByOrg } from "@/services/companyService";
import {
  getLocationsByCompany,
  createLocation,
  updateLocation,
  deleteLocation
} from "@/services/locationService";

import { Plus, Search, Pencil, Trash2, MapPin, X } from "lucide-react";
import { toast } from "sonner";

import { Country, State } from "country-state-city";

interface Location {
  locationId: number;
  locationName: string;
  locationType?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string; // ISO code
  timezone?: string;
  companyId?: number;
  createdAt?: string;
  status?: string;
  // optional backend field
  locationCode?: string;
}

export default function Locations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // modals & UI
  const [openForm, setOpenForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLocation, setDetailsLocation] = useState<Location | null>(null);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [search, setSearch] = useState("");

  const [modalLoading, setModalLoading] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  // country/state lists
  const [countriesList, setCountriesList] = useState<any[]>([]);
  const [statesList, setStatesList] = useState<any[]>([]);

  // form state
  const [formData, setFormData] = useState({
    locationName: "",
    locationType: "",
    address: "",
    city: "",
    state: "",
    country: "",
    timezone: "",
    companyId: 0,
    status: "ACTIVE"
  });

  // UI-only location code (not sent to backend)
  const [locationCodeInput, setLocationCodeInput] = useState<string>("");

  /* ========== init ========== */
  useEffect(() => {
    init();
    const allCountries = Country.getAllCountries() || [];
    setCountriesList(allCountries);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const init = async () => {
    try {
      setLoading(true);
      const orgs = await getOrganizations();
      setOrganizations(orgs || []);

      // fetch companies per organization
      const companyResponses = await Promise.all(
        (orgs || []).map((org: any) => getCompaniesByOrg(org.organizationId))
      );

      // normalize: some service return .data, some return array
      const allCompanies = companyResponses.flatMap((res: any) => {
        if (!res) return [];
        if (Array.isArray(res)) return res;
        if (Array.isArray(res.data)) return res.data;
        return [];
      });

      setCompanies(allCompanies);

      // fetch locations for each company
      const locationResponses = await Promise.all(
        (allCompanies || []).map((c: any) => getLocationsByCompany(c.companyId))
      );

      const allLocations = locationResponses.flatMap((res: any) => {
        if (!res) return [];
        if (Array.isArray(res)) return res;
        if (Array.isArray(res.data)) return res.data;
        return [];
      });

      setLocations(allLocations);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  /* ========== modal UX ========== */
  useEffect(() => {
    if (!openForm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForm(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [openForm]);

  /* ========== Add ========== */
  const openAdd = () => {
    setIsEdit(false);
    setSelectedId(null);
    setFormData({
      locationName: "",
      locationType: "",
      address: "",
      city: "",
      state: "",
      country: "",
      timezone: "",
      companyId: companies[0]?.companyId ?? 0,
      status: "ACTIVE"
    });
    setLocationCodeInput("");
    setStatesList([]);
    setOpenForm(true);
  };

  /* ========== Edit ========== */
  const handleEdit = (loc: Location) => {
    // determine country iso and load states
    const allCountries = countriesList.length ? countriesList : Country.getAllCountries() || [];
    const countryObj = allCountries.find((c: any) => c.isoCode === loc.country || c.name === loc.country);
    const countryIso = countryObj?.isoCode || loc.country || "";

    const sts = countryIso ? State.getStatesOfCountry(countryIso) || [] : [];
    setStatesList(sts);

    // map state iso if needed
    const stateObj = sts.find((s: any) => s.isoCode === loc.state || s.name === loc.state);
    const stateIso = stateObj?.isoCode || loc.state || "";

    setIsEdit(true);
    setSelectedId(loc.locationId);
    setFormData({
      locationName: loc.locationName || "",
      locationType: loc.locationType || "",
      address: loc.address || "",
      city: loc.city || "",
      state: stateIso,
      country: countryIso,
      timezone: loc.timezone || "",
      companyId: loc.companyId || 0,
      status: loc.status || "ACTIVE"
    });

    setLocationCodeInput((loc as any).locationCode || "");
    setOpenForm(true);
  };

  /* ========== Details modal ========== */
  const openDetails = (loc: Location) => {
    setDetailsLocation(loc);
    setDetailsOpen(true);
  };

  /* ========== Save (create/update) ========== */
  const handleSave = async () => {
    if (
      !formData.locationName?.trim() ||
      !formData.locationType ||
      !formData.city?.trim() ||
      !formData.country ||
      !formData.companyId
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (isEdit && !selectedId) {
      toast.error("Invalid location ID");
      return;
    }

    setModalLoading(true);
    try {
      const payload: any = {
        locationName: formData.locationName,
        locationType: formData.locationType,
        address: formData.address || "",
        city: formData.city,
        state: formData.state || "",
        country: formData.country,
        timezone: formData.timezone || "",
        companyId: Number(formData.companyId)
      };

      // include status if present (backend may ignore)
      if (formData.status) payload.status = formData.status;

      if (isEdit) {
        await updateLocation(selectedId!, payload);
        toast.success("Updated successfully");
      } else {
        await createLocation(payload);
        toast.success("Created successfully");
      }

      setOpenForm(false);
      await init();
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || "Save failed";
      toast.error(msg);
    } finally {
      setModalLoading(false);
    }
  };

  /* ========== Delete ========== */
  const confirmDelete = async (id?: number) => {
    const idToDelete = id ?? deleteId;
    if (!idToDelete) return;
    try {
      await deleteLocation(idToDelete);
      toast.success("Deleted successfully");
      setDeleteId(null);
      await init();
    } catch (err: any) {
      console.error(err);
      const msg = err?.response?.data?.message || "Delete failed";
      toast.error(msg);
    }
  };

  /* ========== Search filter ========== */
  const filtered = locations.filter((loc) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const company = companies.find((c) => c.companyId === loc.companyId);
    const org = organizations.find((o) => o.organizationId === company?.organizationId);
    return (
      String(loc.locationId).includes(q) ||
      (loc.locationName || "").toLowerCase().includes(q) ||
      (loc.city || "").toLowerCase().includes(q) ||
      (company?.companyName || "").toLowerCase().includes(q) ||
      (org?.organizationName || "").toLowerCase().includes(q)
    );
  });

  /* ========== Render ========== */
  return (
    <AppLayout title="Locations Management" subtitle="Manage all company locations">
      <div className="p-6 space-y-4">
        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Locations Management</h1>
            <p className="text-sm text-gray-500 mt-1">Manage all company locations</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="search"
                placeholder="Search locations, city, company..."
                className="pl-10 pr-3 h-10 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition w-72"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 text-white px-4 h-10 hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm">Add Location</span>
            </button>
          </div>
        </div>

        {/* table */}
        <div className="bg-white rounded-2xl shadow-sm border p-4">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-600 uppercase tracking-wider">
                    <th className="px-4 py-3 w-[80px]">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Organization</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3 w-[140px] text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <MapPin className="h-6 w-6 text-gray-300" />
                          <div className="text-sm">No locations found</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((loc) => {
                      const company = companies.find((c) => c.companyId === loc.companyId);
                      const org = organizations.find((o) => o.organizationId === company?.organizationId);
                      return (
                        <tr key={loc.locationId} className="border-t last:border-b-0 hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{loc.locationId}</td>

                          <td className="px-4 py-3">
                            <button
                              onClick={() => openDetails(loc)}
                              className="text-left text-sm font-medium text-blue-600 hover:underline truncate max-w-[320px] block whitespace-nowrap"
                              title="View details"
                            >
                              {loc.locationName}
                            </button>
                          </td>

                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{company?.companyName || "-"}</td>

                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{org?.organizationName || "-"}</td>

                          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{loc.city || "-"}</td>

                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-4">
                              <button
                                onClick={() => handleEdit(loc)}
                                title="Edit"
                                className="text-gray-600 hover:text-gray-900"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => setDeleteId(loc.locationId)}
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
          )}
        </div>

        {/* Add / Edit Modal */}
        {openForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpenForm(false);
            }}
            aria-modal="true"
            role="dialog"
          >
            <div
              ref={modalRef}
              className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white shadow-xl transform transition-all duration-200 ease-out flex flex-col max-h-[90vh] overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{isEdit ? "Update Location" : "Add Location"}</h3>
                  <p className="mt-1 text-sm text-gray-500">Create or update a location for a company</p>
                </div>

                <button
                  type="button"
                  className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
                  aria-label="Close"
                  onClick={() => setOpenForm(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-4 px-6 py-4">
                <div className="space-y-6">
                  {/* Basic */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-800">Basic Info</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Location Name</label>
                        <input
                          type="text"
                          value={formData.locationName}
                          onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Location Code</label>
                        <input
                          type="text"
                          value={locationCodeInput}
                          onChange={(e) => setLocationCodeInput(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Type</label>
                        <select
                          value={formData.locationType}
                          onChange={(e) => setFormData({ ...formData, locationType: e.target.value })}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        >
                          <option value="">Select Type</option>
                          <option value="OFFICE">Office</option>
                          <option value="WAREHOUSE">Warehouse</option>
                          <option value="REMOTE">Remote</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-800">Address Details</h4>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Address</label>
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">State</label>
                        <select
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          disabled={!formData.country}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-60"
                        >
                          <option value="">Select State</option>
                          {statesList.map((s: any) => (
                            <option key={s.isoCode || s.state_code || s.code} value={s.isoCode || s.state_code || s.code}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Country</label>
                        <select
                          value={formData.country}
                          onChange={(e) => {
                            const newCountryIso = e.target.value;
                            setFormData({ ...formData, country: newCountryIso, state: "" });
                            if (newCountryIso) {
                              const sts = State.getStatesOfCountry(newCountryIso) || [];
                              setStatesList(sts);
                            } else {
                              setStatesList([]);
                            }
                          }}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        >
                          <option value="">Select Country</option>
                          {countriesList.map((c: any) => (
                            <option key={c.isoCode} value={c.isoCode}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Timezone</label>
                        <input
                          type="text"
                          value={formData.timezone}
                          onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Company */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-800">Company Details</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Company</label>
                      <select
                        value={formData.companyId}
                        onChange={(e) => setFormData({ ...formData, companyId: Number(e.target.value) })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        <option value={0}>Select Company</option>
                        {companies.map((c) => (
                          <option key={c.companyId} value={c.companyId}>
                            {c.companyName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* footer */}
              <div className="sticky bottom-0 border-t bg-white px-6 py-4 flex justify-end gap-3">
                <button
                  className="h-10 px-4 rounded-md border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => setOpenForm(false)}
                  disabled={modalLoading}
                >
                  Cancel
                </button>

                <button
                  onClick={async () => {
                    if (
                      !formData.locationName?.trim() ||
                      !formData.locationType ||
                      !formData.city?.trim() ||
                      !formData.country ||
                      !formData.companyId
                    ) {
                      toast.error("Please fill all required fields");
                      return;
                    }
                    setModalLoading(true);
                    try {
                      await handleSave();
                    } finally {
                      setModalLoading(false);
                    }
                  }}
                  disabled={modalLoading}
                  className={`inline-flex h-10 items-center rounded-md px-4 text-sm text-white ${
                    modalLoading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {modalLoading ? "Saving..." : isEdit ? "Update" : "Create"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {detailsOpen && detailsLocation && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDetailsOpen(false);
            }}
            aria-modal="true"
            role="dialog"
          >
            <div
              className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="p-6 flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{detailsLocation.locationName}</h3>
                  <p className="text-sm text-gray-500">Location details</p>
                </div>
                <button
                  onClick={() => setDetailsOpen(false)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-6 pb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">Address</div>
                    <div className="text-sm text-gray-700">{detailsLocation.address || "-"}</div>

                    <div className="text-xs text-gray-500 mt-3">City</div>
                    <div className="text-sm text-gray-700">{detailsLocation.city || "-"}</div>

                    <div className="text-xs text-gray-500 mt-3">State</div>
                    <div className="text-sm text-gray-700">{detailsLocation.state || "-"}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">Country</div>
                    <div className="text-sm text-gray-700">
                      {countriesList.find((c) => c.isoCode === detailsLocation.country)?.name || detailsLocation.country || "-"}
                    </div>

                    <div className="text-xs text-gray-500 mt-3">Timezone</div>
                    <div className="text-sm text-gray-700">{detailsLocation.timezone || "-"}</div>

                    <div className="text-xs text-gray-500 mt-3">Type</div>
                    <div className="text-sm text-gray-700">{detailsLocation.locationType || "-"}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">Company</div>
                    <div className="text-sm text-gray-700">
                      {companies.find((c) => c.companyId === detailsLocation.companyId)?.companyName || "-"}
                    </div>

                    <div className="text-xs text-gray-500 mt-3">Organization</div>
                    <div className="text-sm text-gray-700">
                      {organizations.find((o) => o.organizationId === companies.find((c) => c.companyId === detailsLocation.companyId)?.organizationId)?.organizationName || "-"}
                    </div>

                    <div className="text-xs text-gray-500 mt-3">Status</div>
                    <div className="text-sm text-gray-700">{detailsLocation.status || "-"}</div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">Location Code</div>
                    <div className="text-sm text-gray-700">{detailsLocation.locationCode || "-"}</div>

                    <div className="text-xs text-gray-500 mt-3">Created At</div>
                    <div className="text-sm text-gray-700">{detailsLocation.createdAt ? new Date(detailsLocation.createdAt).toLocaleString() : "-"}</div>
                  </div>
                </div>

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

        {/* Delete confirm */}
        {deleteId !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDeleteId(null);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white shadow-lg p-6" onMouseDown={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-semibold text-gray-900">Delete Location</h3>
              <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete this location? This action cannot be undone.</p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  className="h-10 px-4 rounded-md border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
                <button
                  className="h-10 px-4 rounded-md bg-red-600 text-white text-sm hover:bg-red-700"
                  onClick={() => confirmDelete()}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}