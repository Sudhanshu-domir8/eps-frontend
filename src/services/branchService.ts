import API from "./api";

const BASE = "/api/admin/branches";

/* =========================
   GET ALL BRANCHES
========================= */
export const getBranches = async () => {
  const res = await API.get(BASE);
  return res.data?.data ?? res.data ?? [];
};

/* =========================
   GET BRANCHES BY COMPANY
   GET /api/admin/branches/company/{companyId}
========================= */
export const getBranchesByCompany = async (companyId: number | string) => {
  const res = await API.get(`${BASE}/company/${companyId}`);
  return res.data?.data ?? res.data ?? [];
};

/* =========================
   GET BRANCHES BY LOCATION
   GET /api/admin/branches/location/{locationId}
========================= */
export const getBranchesByLocation = async (locationId: number | string) => {
  const res = await API.get(`${BASE}/location/${locationId}`);
  return res.data?.data ?? res.data ?? [];
};

/* =========================
   GET BRANCH BY ID
   GET /api/admin/branches/{id}
========================= */
export const getBranchById = async (id: number | string) => {
  const res = await API.get(`${BASE}/${id}`);
  return res.data?.data ?? res.data ?? null;
};

/* =========================
   CREATE BRANCH
========================= */
export const createBranch = async (payload: any) => {
  const res = await API.post(BASE, payload);
  return res.data ?? res.data?.data ?? res;
};

/* =========================
   UPDATE BRANCH
========================= */
export const updateBranch = async (id: number | string, payload: any) => {
  const res = await API.put(`${BASE}/${id}`, payload);
  return res.data ?? res.data?.data ?? res;
};

/* =========================
   DELETE BRANCH
   DELETE /api/admin/branches/{id}
========================= */
export const deleteBranch = async (id: number | string) => {
  const res = await API.delete(`${BASE}/${id}`);
  return res.data ?? res.data?.data ?? res;
};

/* =========================
   ACTIVATE / DEACTIVATE
========================= */
export const activateBranch = async (id: number | string) => {
  const res = await API.put(`${BASE}/${id}/activate`);
  return res.data ?? res.data?.data ?? res;
};

export const deactivateBranch = async (id: number | string) => {
  const res = await API.put(`${BASE}/${id}/deactivate`);
  return res.data ?? res.data?.data ?? res;
};

/* =========================
   TOGGLE BRANCH STATUS (helper)
   If branch.status === 'ACTIVE' => deactivate
   else => activate
========================= */
export const toggleBranchStatus = async (branch: { branchId: number | string; status?: string }) => {
  if (!branch || !branch.branchId) throw new Error("Invalid branch");
  const id = branch.branchId;
  if (String(branch.status).toUpperCase() === "ACTIVE") {
    return await deactivateBranch(id);
  } else {
    return await activateBranch(id);
  }
};

export default {
  getBranches,
  getBranchesByCompany,
  getBranchesByLocation,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
  activateBranch,
  deactivateBranch,
  toggleBranchStatus,
};