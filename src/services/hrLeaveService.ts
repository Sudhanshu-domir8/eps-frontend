import API from "@/services/api";

export type RawLeaveType = any;
export type RawUser = any;

export type LeaveTypeItem = {
  leaveTypeId: string | number;
  leaveName: string;
  raw?: any;
};

export type UserItem = {
  userId: string | number;
  fullName: string;
  email?: string;
  raw?: any;
};

const extractPayload = (res: any): any => {
  // Accept axios response or raw payload
  if (res === undefined || res === null) return null;
  // axios response shape
  if (res?.data !== undefined) return res.data;
  return res;
};

const toArray = (payload: any): any[] => {
  if (!payload && payload !== 0) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.result)) return payload.result;
  // nested wrapper
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  return [];
};

export const getLeaveTypes = async (): Promise<LeaveTypeItem[]> => {
  try {
    const res = await API.get("/api/leave/employee/types");
    const payload = extractPayload(res);
    const list = toArray(payload);
    console.debug("getLeaveTypes payload:", payload);
    return list.map((it: any, idx: number) => {
      if (typeof it === "string") {
        return { leaveTypeId: it, leaveName: it.replace(/_/g, " "), raw: it };
      }
      const id = it.leaveTypeId ?? it.id ?? it.typeId ?? it.leave_type_id ?? idx;
      const name =
        it.leaveName ??
        it.leaveTypeName ??
        it.name ??
        it.typeName ??
        it.leave_type_name ??
        String(id);
      return { leaveTypeId: id, leaveName: String(name), raw: it };
    });
  } catch (err) {
    console.error("getLeaveTypes error:", err);
    throw err;
  }
};

export const getUsers = async (): Promise<UserItem[]> => {
  try {
    const res = await API.get("/api/leave/employee/users");
    const payload = extractPayload(res);
    const list = toArray(payload);
    console.debug("getUsers payload:", payload);
    return list.map((u: any, idx: number) => {
      const id = u.userId ?? u.id ?? u.user_id ?? u.employeeId ?? u.employee_id ?? idx;
      const name =
        u.fullName ??
        u.name ??
        `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() ??
        u.employeeName ??
        String(id);
      const email = u.email ?? u.userEmail ?? u.user_email ?? undefined;
      return { userId: id, fullName: name, email, raw: u };
    });
  } catch (err) {
    console.error("getUsers error:", err);
    throw err;
  }
};

export const getLeaveBalance = async (userId: string | number) => {
  try {
    const res = await API.get(`/api/leave/employee/balance/${userId}`);
    const payload = extractPayload(res);
    const list = toArray(payload);
    console.debug(`getLeaveBalance(${userId}) payload:`, payload);
    return list.map((b: any, idx: number) => ({
      leaveTypeId: b.leaveTypeId ?? b.id ?? b.typeId ?? b.leave_type_id ?? idx,
      balance: Number(b.balance ?? b.remaining ?? b.available ?? b.remaining_days ?? 0),
      raw: b,
    }));
  } catch (err) {
    console.error("getLeaveBalance error:", err);
    throw err;
  }
};

export const getMyLeaves = async (userId: string | number) => {
  try {
    const res = await API.get(`/api/leave/employee/my/${userId}`);
    const payload = extractPayload(res);
    const list = toArray(payload);
    console.debug(`getMyLeaves(${userId}) payload:`, payload);

    return list.map((m: any, idx: number) => {
      const raw = m;
      const leaveId = m.leaveId ?? m.id ?? m.leave_id ?? m.requestId ?? idx;
      const leaveTypeName =
        m.leaveTypeName ?? m.leaveType ?? m.typeName ?? m.type ?? m.leave_type_name ?? "";
      const startDate =
        m.startDate ?? m.start_date ?? m.fromDate ?? m.from_date ?? m.from ?? null;
      const endDate = m.endDate ?? m.end_date ?? m.toDate ?? m.to_date ?? m.to ?? null;
      const totalDays = Number(m.totalDays ?? m.total_days ?? m.days ?? m.duration ?? 0);
      const appliedAt =
        m.appliedAt ?? m.applied_at ?? m.createdAt ?? m.created_at ?? m.requestedAt ?? null;
      const status = (m.status ?? m.state ?? "PENDING")?.toString()?.toUpperCase() ?? "PENDING";
      const reason = m.reason ?? m.remarks ?? m.note ?? "";

      return {
        leaveId,
        leaveTypeName,
        startDate,
        endDate,
        totalDays,
        appliedAt,
        status,
        reason,
        raw,
      };
    });
  } catch (err) {
    console.error("getMyLeaves error:", err);
    throw err;
  }
};

export const applyLeave = async (userId: string | number, formData: FormData) => {
  try {
    const res = await API.post(`/api/leave/employee/apply?userId=${userId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const payload = extractPayload(res);
    console.debug(`applyLeave(${userId}) payload:`, payload);
    return payload;
  } catch (err) {
    console.error("applyLeave error:", err);
    throw err;
  }
};

export default {
  getLeaveTypes,
  getUsers,
  getLeaveBalance,
  getMyLeaves,
  applyLeave,
};