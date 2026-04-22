import API from "@/services/api";

export interface RawLeave {
  [k: string]: any;
}

export interface LeaveDto {
  leaveId: number | string;
  employeeName: string;
  leaveType: string;
  fromDate?: string;
  toDate?: string;
  totalDays: number;
  reason?: string;
  status: string;
  appliedDate?: string;
  raw?: RawLeave;
}

const safeData = (res: any) => res?.data ?? res;

/**
 * Normalize backend leave item into LeaveDto
 */
function normalizeLeave(item: RawLeave): LeaveDto {
  const leaveId = item?.leaveId ?? item?.id ?? item?.leave_id ?? item?.requestId ?? item?.request_id;
  const employeeName =
    item?.employeeName ??
    item?.fullName ??
    item?.userName ??
    item?.employee?.fullName ??
    item?.employee?.name ??
    item?.applicantName ??
    String(item?.userId ?? item?.user_id ?? "");

  const leaveType =
    item?.leaveType ??
    item?.leaveTypeName ??
    item?.type ??
    item?.typeName ??
    "";
  const fromDate = item?.fromDate ?? item?.startDate ?? item?.start_at ?? item?.from;
  const toDate = item?.toDate ?? item?.endDate ?? item?.end_at ?? item?.to;
  const appliedDate = item?.appliedDate ?? item?.appliedAt ?? item?.createdAt ?? item?.created_at;
  const totalDays = Number(item?.totalDays ?? item?.days ?? item?.duration ?? 0);
  const reason = item?.reason ?? item?.remarks ?? item?.note ?? "";

  return {
    leaveId,
    employeeName,
    leaveType,
    fromDate,
    toDate,
    totalDays,
    reason,
    status: String(item?.status ?? "PENDING"),
    appliedDate,
    raw: item,
  };
}

export const getPendingLeaves = async (): Promise<LeaveDto[]> => {
  try {
    const res = await API.get("/api/manager/leaves/pending");
    const d = safeData(res);
    const list = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : Array.isArray(d?.content) ? d.content : [];
    return list.map(normalizeLeave);
  } catch (err) {
    console.error("getPendingLeaves error", err);
    throw err;
  }
};

/**
 * Approve leave. Backend expects managerId as query param.
 */
export const managerApproveLeave = async (leaveId: number | string, managerId: number | string) => {
  if (managerId === undefined || managerId === null || String(managerId) === "NaN" || String(managerId) === "") {
    throw new Error("managerId is required for approve action");
  }
  try {
    const url = `/api/manager/leaves/${leaveId}/approve?managerId=${encodeURIComponent(String(managerId))}`;
    const res = await API.post(url);
    return safeData(res);
  } catch (err) {
    console.error("managerApproveLeave error", err);
    throw err;
  }
};

/**
 * Reject leave. Backend expects managerId as query param.
 */
export const managerRejectLeave = async (leaveId: number | string, managerId: number | string) => {
  if (managerId === undefined || managerId === null || String(managerId) === "NaN" || String(managerId) === "") {
    throw new Error("managerId is required for reject action");
  }
  try {
    const url = `/api/manager/leaves/${leaveId}/reject?managerId=${encodeURIComponent(String(managerId))}`;
    const res = await API.post(url);
    return safeData(res);
  } catch (err) {
    console.error("managerRejectLeave error", err);
    throw err;
  }
};

export const getAllLeaves = async (): Promise<LeaveDto[]> => {
  try {
    const res = await API.get("/api/manager/leaves/all");
    const d = safeData(res);
    const list = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : Array.isArray(d?.content) ? d.content : [];
    return list.map(normalizeLeave);
  } catch (err) {
    console.error("getAllLeaves error", err);
    throw err;
  }
};

export default {
  getPendingLeaves,
  managerApproveLeave,
  managerRejectLeave,
  getAllLeaves,
};