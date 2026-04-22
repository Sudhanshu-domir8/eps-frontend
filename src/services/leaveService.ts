import axios, { AxiosResponse } from "axios";

const API_BASE = "http://192.168.1.35:8083/api";

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const extractData = (res: AxiosResponse): any => {
  if (!res) return [];
  if (Array.isArray(res.data)) return res.data;
  if (res.data?.data !== undefined) return res.data.data;
  if (res.data?.result !== undefined) return res.data.result;
  if (res.data !== undefined) return res.data;
  return [];
};

export type LeaveItem = {
  leaveId: number;
  employeeId?: number;
  employeeCode?: string;
  employeeName?: string;
  leaveType?: string;
  type?: string;
  fromDate?: string;
  toDate?: string;
  totalDays?: number;
  reason?: string;
  status?: string;
  approvedBy?: string | number;
  actionDate?: string;
  [k: string]: any;
};

export type LeaveType = {
  id: number;
  name: string;
  [k: string]: any;
};

export type LeaveBalance = {
  balanceId?: number;
  userId?: number | string;
  leaveTypeId?: number | string;
  label?: string;
  leaveTypeName?: string;
  used?: number;
  usedDays?: number;
  total?: number;
  totalDays?: number;
  balance?: number;
  year?: number | string;
  [k: string]: any;
};

/* Leave APIs */

export const getLeavesByUser = async (userId: number | string): Promise<LeaveItem[]> => {
  try {
    const res = await instance.get(`/leave/user/${userId}`);
    return extractData(res);
  } catch (err) {
    console.error("getLeavesByUser error:", err);
    throw err;
  }
};

export const getLeaveTypes = async (): Promise<LeaveType[]> => {
  try {
    const res = await instance.get("/leave/types");
    return extractData(res);
  } catch (err) {
    console.error("getLeaveTypes error:", err);
    throw err;
  }
};

export const getLeaveBalance = async (userId: number | string): Promise<LeaveBalance[]> => {
  try {
    const res = await instance.get(`/leave/balance/${userId}`);
    const data = extractData(res);
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      if (Array.isArray((data as any).balances)) return (data as any).balances;
      const mapped: LeaveBalance[] = Object.keys(data).map((k) => {
        const v = (data as any)[k];
        if (typeof v === "object") {
          return {
            label: k,
            used: v.used ?? v.usedDays ?? 0,
            total: v.total ?? v.totalDays ?? 0,
            balance: (v.total ?? v.totalDays ?? 0) - (v.used ?? v.usedDays ?? 0),
            ...v,
          } as LeaveBalance;
        }
        return { label: k, balance: Number(v) || 0 } as LeaveBalance;
      });
      return mapped;
    }
    return [];
  } catch (err) {
    console.error("getLeaveBalance error:", err);
    throw err;
  }
};

export const getPendingLeaves = async (): Promise<LeaveItem[]> => {
  try {
    const res = await instance.get("/manager/leaves/pending");
    return extractData(res);
  } catch (err) {
    console.error("getPendingLeaves error:", err);
    throw err;
  }
};

export const managerApproveLeave = async (leaveId: number | string) => {
  try {
    const res = await instance.post(`/manager/leaves/${leaveId}/approve`);
    return res.data;
  } catch (err) {
    console.error("managerApproveLeave error:", err);
    throw err;
  }
};

export const managerRejectLeave = async (leaveId: number | string) => {
  try {
    const res = await instance.post(`/manager/leaves/${leaveId}/reject`);
    return res.data;
  } catch (err) {
    console.error("managerRejectLeave error:", err);
    throw err;
  }
};

/* Admin / users */

export const getAllUsers = async (): Promise<any[]> => {
  try {
    const res = await instance.get("/admin/users");
    return extractData(res);
  } catch (err) {
    console.error("getAllUsers error:", err);
    throw err;
  }
};

export const getUserById = async (userId: number | string): Promise<any> => {
  try {
    const res = await instance.get(`/admin/users/${userId}`);
    return extractData(res);
  } catch (err) {
    console.error("getUserById error:", err);
    throw err;
  }
};

export const getAllLeaves = async (): Promise<LeaveItem[]> => {
  try {
    const res = await instance.get("/manager/leaves/all");
    return extractData(res);
  } catch (err) {
    console.error("getAllLeaves error:", err);
    throw err;
  }
};

/* Leave balance CRUD */

export const createLeaveBalance = async (payload: {
  userId: number | string;
  leaveTypeId: number | string;
  totalDays: number;
  usedDays?: number;
  year?: number | string;
}) => {
  try {
    const res = await instance.post("/leave/balance", payload);
    return res.data;
  } catch (err) {
    console.error("createLeaveBalance error:", err);
    throw err;
  }
};

export const updateLeaveBalance = async (balanceId: number | string, payload: {
  totalDays?: number;
  usedDays?: number;
}) => {
  try {
    const res = await instance.put(`/leave/balance/${balanceId}`, payload);
    return res.data;
  } catch (err) {
    console.error("updateLeaveBalance error:", err);
    throw err;
  }
};

export const deleteLeaveBalance = async (balanceId: number | string) => {
  try {
    const res = await instance.delete(`/leave/balance/${balanceId}`);
    return res.data;
  } catch (err) {
    console.error("deleteLeaveBalance error:", err);
    throw err;
  }
};

export default {
  getLeavesByUser,
  getLeaveTypes,
  getLeaveBalance,
  getPendingLeaves,
  managerApproveLeave,
  managerRejectLeave,
  getAllUsers,
  getUserById,
  getAllLeaves,
  createLeaveBalance,
  updateLeaveBalance,
  deleteLeaveBalance,
};