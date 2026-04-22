import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Calendar,
  User,
  FileText,
  AlertTriangle,
  Inbox,
  ChevronRight,
} from "lucide-react";
import managerService, { LeaveDto } from "@/services/managerLeaveService";
import AppLayout from "@/components/AppLayout";

/* ===== Types & Helpers (Unchanged) ===== */
interface ConfirmDialog {
  open: boolean;
  leaveId: number | null;
  action: "approve" | "reject" | null;
  employeeName: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

const PERMISSIONS = {
  MANAGER_LEAVE_PENDING: "MANAGER_LEAVE_PENDING",
  MANAGER_LEAVE_APPROVE: "MANAGER_LEAVE_APPROVE",
  MANAGER_LEAVE_REJECT: "MANAGER_LEAVE_REJECT",
} as const;

function getUserPermissions(): string[] {
  try {
    const raw = localStorage.getItem("userPermissions");
    return raw ? JSON.parse(raw) : Object.values(PERMISSIONS);
  } catch {
    return Object.values(PERMISSIONS);
  }
}

function hasPermission(permission: string): boolean {
  const perms = getUserPermissions();
  return perms.includes(permission);
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(dateStr);
  }
}

function isToday(dateStr?: string): boolean {
  try {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const t = new Date();
    return (
      d.getDate() === t.getDate() &&
      d.getMonth() === t.getMonth() &&
      d.getFullYear() === t.getFullYear()
    );
  } catch {
    return false;
  }
}

const LEAVE_TYPE_COLORS: Record<string, string> = {
  CASUAL: "bg-sky-100 text-sky-700",
  SICK: "bg-rose-100 text-rose-700",
  EARNED: "bg-emerald-100 text-emerald-700",
  MATERNITY: "bg-purple-100 text-purple-700",
  PATERNITY: "bg-indigo-100 text-indigo-700",
  UNPAID: "bg-amber-100 text-amber-700",
};

function leaveTypeBadge(type: string): string {
  return LEAVE_TYPE_COLORS[type?.toUpperCase()] ?? "bg-slate-100 text-slate-700";
}

/* ===== Sub-Components (Unchanged) ===== */
function ToastContainer({ toasts, onRemove }: { toasts: Toast[]; onRemove: (id: number) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-slide-in ${
            t.type === "success" ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
          }`}
        >
          {t.type === "success" ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{t.message}</span>
          <button onClick={() => onRemove(t.id)} className="ml-2 opacity-70 hover:opacity-100 transition-opacity">×</button>
        </div>
      ))}
    </div>
  );
}

function ConfirmModal({ dialog, onConfirm, onCancel, loading }: { dialog: ConfirmDialog; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  if (!dialog.open) return null;
  const isApprove = dialog.action === "approve";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-scale-in">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${isApprove ? "bg-emerald-100" : "bg-rose-100"}`}>
          {isApprove ? <CheckCircle className="w-7 h-7 text-emerald-600" /> : <XCircle className="w-7 h-7 text-rose-600" />}
        </div>
        <h3 className="text-lg font-bold text-center text-slate-800 mb-1">{isApprove ? "Approve Leave Request?" : "Reject Leave Request?"}</h3>
        <p className="text-sm text-slate-500 text-center mb-6">
          You are about to <span className={`font-semibold ${isApprove ? "text-emerald-600" : "text-rose-600"}`}>{dialog.action}</span> the leave request for <span className="font-semibold text-slate-700">{dialog.employeeName}</span>.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className={`flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-medium flex items-center justify-center gap-2 ${isApprove ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}>
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : (isApprove ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />)}
            {loading ? "Processing..." : isApprove ? "Approve" : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, colorClass, bgClass }: { label: string; value: number; icon: React.ElementType; colorClass: string; bgClass: string }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bgClass}`}><Icon className={`w-6 h-6 ${colorClass}`} /></div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs font-medium text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

function MobileLeaveCard({ leave, canApprove, canReject, actionLoading, onAction }: any) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center shrink-0"><User className="w-4 h-4 text-indigo-600" /></div>
          <div className="min-w-0"><p className="font-semibold text-slate-800 text-sm truncate">{leave.employeeName}</p><p className="text-xs text-slate-400">#{leave.leaveId}</p></div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${leaveTypeBadge(leave.leaveType)}`}>{leave.leaveType}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-400 mb-0.5">From</p><p className="font-medium text-slate-700">{formatDate(leave.fromDate)}</p></div>
        <div className="bg-slate-50 rounded-lg p-2"><p className="text-slate-400 mb-0.5">To</p><p className="font-medium text-slate-700">{formatDate(leave.toDate)}</p></div>
      </div>
      <div className="flex gap-2 pt-1">
        {canApprove && (
          <button onClick={() => onAction(Number(leave.leaveId), "approve", leave.employeeName)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl">Approve</button>
        )}
        {canReject && (
          <button onClick={() => onAction(Number(leave.leaveId), "reject", leave.employeeName)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-600 text-white text-xs font-semibold rounded-xl">Reject</button>
        )}
      </div>
    </div>
  );
}

/* ===== Main Component with Layout Fixes ===== */
const LeaveApproval: React.FC = () => {
  const [leaves, setLeaves] = useState<LeaveDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({ open: false, leaveId: null, action: null, employeeName: "" });

  const canView = hasPermission(PERMISSIONS.MANAGER_LEAVE_PENDING);
  const canApprove = hasPermission(PERMISSIONS.MANAGER_LEAVE_APPROVE);
  const canReject = hasPermission(PERMISSIONS.MANAGER_LEAVE_REJECT);
  const [todayCounts, setTodayCounts] = useState({ approved: 0, rejected: 0 });

  const stats = useMemo(() => ({
    totalPending: leaves.length,
    approvedToday: todayCounts.approved,
    rejectedToday: todayCounts.rejected,
  }), [leaves.length, todayCounts]);

  const addToast = useCallback((message: string, type: "success" | "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const resolveCurrentUser = useCallback(() => {
    try {
      const authRaw = localStorage.getItem("auth");
      if (authRaw) {
        const a = JSON.parse(authRaw);
        return a?.user ?? a;
      }
      const userRaw = localStorage.getItem("user");
      if (userRaw) return JSON.parse(userRaw);
      return null;
    } catch {
      return null;
    }
  }, []);

  const currentUser = useMemo(() => resolveCurrentUser(), [resolveCurrentUser]);

  // Read logged-in user id robustly
  const managerId = useMemo(() => {
    const idVal =
      currentUser?.userId ??
      currentUser?.id ??
      currentUser?.user_id ??
      currentUser?.user?.id ??
      currentUser?.user?.userId;
    const n = Number(idVal);
    return Number.isFinite(n) ? n : NaN;
  }, [currentUser]);

  const loadLeaves = useCallback(async () => {
    if (!canView) { setLeaves([]); setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const pending = await managerService.getPendingLeaves();
      setLeaves(Array.isArray(pending) ? pending : []);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to load leave requests.";
      setError(msg);
      addToast(msg, "error");
    } finally { setLoading(false); }
  }, [canView, addToast]);

  useEffect(() => { loadLeaves(); }, [loadLeaves]);

  const handleAction = useCallback((leaveId: number, action: "approve" | "reject", employeeName: string) => {
    setConfirmDialog({ open: true, leaveId, action, employeeName });
  }, []);

  const handleConfirm = useCallback(async () => {
    const { leaveId, action } = confirmDialog;
    if (!leaveId || !action) return;

    if (!Number.isFinite(managerId)) {
      const msg = "Manager ID missing. Please login again.";
      addToast(msg, "error");
      setConfirmDialog({ open: false, leaveId: null, action: null, employeeName: "" });
      console.error(msg);
      return;
    }

    // Log required values before API call
    console.log("leaveId =", leaveId);
    console.log("managerId =", managerId);

    setActionLoading(leaveId);
    try {
      if (action === "approve") {
        await managerService.managerApproveLeave(leaveId, managerId);
      } else {
        await managerService.managerRejectLeave(leaveId, managerId);
      }

      addToast(`Leave ${action}d successfully.`, "success");
      await loadLeaves();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || `Failed to ${action} leave.`;
      addToast(msg, "error");
      console.error("action error", err);
    } finally {
      setActionLoading(null);
      setConfirmDialog({ open: false, leaveId: null, action: null, employeeName: "" });
    }
  }, [confirmDialog, managerId, addToast, loadLeaves]);

  if (!canView) return <AppLayout title="Access Denied"><div className="p-6">Access Denied</div></AppLayout>;

  return (
    <AppLayout title="Leave Approval">
      <div className="flex-1 min-w-0 flex flex-col h-full bg-slate-50/50">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <ToastContainer toasts={toasts} onRemove={removeToast} />
          <ConfirmModal dialog={confirmDialog} onConfirm={handleConfirm} onCancel={() => setConfirmDialog({ ...confirmDialog, open: false })} loading={actionLoading !== null} />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Leave Approval</h1>
              <p className="text-sm text-slate-500">Manage employee leave requests efficiently.</p>
            </div>
            <button onClick={loadLeaves} className="flex items-center gap-2 px-4 py-2 bg-white border rounded-xl hover:bg-slate-50 transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Total Pending" value={stats.totalPending} icon={Clock} colorClass="text-amber-600" bgClass="bg-amber-100" />
            <StatCard label="Approved Today" value={stats.approvedToday} icon={CheckCircle} colorClass="text-emerald-600" bgClass="bg-emerald-100" />
            <StatCard label="Rejected Today" value={stats.rejectedToday} icon={XCircle} colorClass="text-rose-600" bgClass="bg-rose-100" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800">Pending Requests</h2>
            </div>

            <div className="w-full overflow-x-auto custom-scrollbar">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/50">
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Employee</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Duration</th>
                    <th className="px-6 py-4">Reason</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="p-10 text-center text-slate-400">Loading requests...</td></tr>
                  ) : leaves.length === 0 ? (
                    <tr><td colSpan={6} className="p-10 text-center"><Inbox className="mx-auto h-10 w-10 text-slate-300 mb-2"/><p>No pending requests</p></td></tr>
                  ) : (
                    leaves.map((leave) => (
                      <tr key={leave.leaveId} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                              {String(leave.employeeName || "").charAt(0)}
                            </div>
                            <span className="text-sm font-medium text-slate-700">{leave.employeeName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${leaveTypeBadge(leave.leaveType)}`}>
                            {leave.leaveType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {formatDate(leave.fromDate)} - {formatDate(leave.toDate)}
                          <div className="text-[10px] text-slate-400">{leave.totalDays} Days</div>
                        </td>
                        <td className="px-6 py-4 max-w-[200px] truncate text-sm text-slate-500" title={leave.reason}>
                          {leave.reason || "—"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="flex items-center gap-1.5 text-amber-600 text-xs font-semibold">
                            <Clock className="w-3 h-3"/> {leave.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleAction(Number(leave.leaveId), "approve", leave.employeeName)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><CheckCircle className="w-5 h-5"/></button>
                            <button onClick={() => handleAction(Number(leave.leaveId), "reject", leave.employeeName)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"><XCircle className="w-5 h-5"/></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        /* Custom Scrollbar for the table zone */
        .custom-scrollbar::-webkit-scrollbar {
          height: 8px;
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
          border: 2px solid #f8fafc;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        @keyframes slide-in { from { opacity: 0; transform: translateX(10px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-slide-in { animation: slide-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.15s ease-out; }
      `}</style>
    </AppLayout>
  );
};

export default LeaveApproval;