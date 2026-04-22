import React, { useEffect, useRef, useState } from "react";
import AppLayout from "@/components/AppLayout";
import {
  getLeaveTypes,
  getUsers,
  getLeaveBalance,
  getMyLeaves,
  applyLeave,
  LeaveTypeItem,
  UserItem,
  LeaveBalanceItem,
  MyLeaveRow,
} from "@/services/hrLeaveService";
import { toast } from "sonner";

// ─── Auth ─────────────────────────────────────────────────────────────────────

const getLoggedInUserId = (): number | null => {
  const KEYS = ["auth", "user", "currentUser", "authUser"];
  for (const key of KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const u = parsed?.user ?? parsed;
      const id =
        u?.userId ??
        u?.id ??
        u?.user_id ??
        u?.employeeId ??
        u?.employee_id;
      const n = Number(id);
      if (Number.isFinite(n) && n > 0) {
        console.debug(`[LeaveApply] userId from localStorage["${key}"]:`, n);
        return n;
      }
    } catch {
      // ignore parse errors
    }
  }
  console.warn("[LeaveApply] Could not resolve userId from localStorage");
  return null;
};

// ─── Utilities ────────────────────────────────────────────────────────────────

const computeTotalDays = (
  from: string,
  to: string,
  dayType: "FULL_DAY" | "HALF_DAY"
): number => {
  if (!from || !to) return 0;
  try {
    const s = new Date(from);
    const e = new Date(to);
    s.setHours(0, 0, 0, 0);
    e.setHours(0, 0, 0, 0);
    const diff = Math.round(
      (e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)
    );
    const days = diff >= 0 ? diff + 1 : 0;
    if (days === 0) return 0;
    return dayType === "HALF_DAY" ? 0.5 : days;
  } catch {
    return 0;
  }
};

const formatDate = (d?: string | null): string => {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString();
  } catch {
    return d;
  }
};

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  CANCELLED: "bg-slate-100 text-slate-600",
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => (
  <span
    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
      STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
    }`}
  >
    {status}
  </span>
);

// ─── CC Badge ─────────────────────────────────────────────────────────────────

const CcBadge: React.FC<{ email: string; onRemove: (e: string) => void }> = ({
  email,
  onRemove,
}) => (
  <span className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 rounded text-xs text-slate-700">
    {email}
    <button
      type="button"
      onClick={() => onRemove(email)}
      className="ml-1 text-slate-400 hover:text-slate-700 leading-none"
      aria-label={`Remove ${email}`}
    >
      ×
    </button>
  </span>
);

// ─── Form State ───────────────────────────────────────────────────────────────

interface LeaveForm {
  leaveTypeId: string;       // string so <option value> matches exactly
  dayType: "FULL_DAY" | "HALF_DAY";
  fromDate: string;
  toDate: string;
  reason: string;
  description: string;
  toEmail: string;
  ccEmails: string[];
  attachment: File | null;
}

const INITIAL_FORM: LeaveForm = {
  leaveTypeId: "",
  dayType: "FULL_DAY",
  fromDate: "",
  toDate: "",
  reason: "",
  description: "",
  toEmail: "",
  ccEmails: [],
  attachment: null,
};

// ─── Component ────────────────────────────────────────────────────────────────

const LeaveApply = (): JSX.Element => {
  // ── identity
  const [userId, setUserId] = useState<number | null>(null);

  // ── server data
  const [types, setTypes] = useState<LeaveTypeItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [balance, setBalance] = useState<LeaveBalanceItem[]>([]);
  const [myLeaves, setMyLeaves] = useState<MyLeaveRow[]>([]);

  // ── loading flags (independent)
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ── form
  const [form, setForm] = useState<LeaveForm>(INITIAL_FORM);
  const [ccInput, setCcInput] = useState("");

  // ── derived
  const totalDays = computeTotalDays(form.fromDate, form.toDate, form.dayType);

  // ── unmount guard & request sequence
  const mountedRef = useRef(true);
  const loadSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ─── Resolve userId once ─────────────────────────────────────────────────

  useEffect(() => {
    setUserId(getLoggedInUserId());
  }, []);

  // ─── Load leave types — no userId needed ────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoadingTypes(true);
      try {
        const t = await getLeaveTypes();
        if (cancelled) return;
        console.debug("[LeaveApply] types loaded:", t);
        setTypes(t);
      } catch {
        if (!cancelled) toast.error("Failed to load leave types");
      } finally {
        if (!cancelled) setLoadingTypes(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Load all user-specific data when userId is ready ───────────────────
  //
  // Each sub-request has its own try/catch so one failure never blocks another.

  useEffect(() => {
    if (!userId) return;

    const seq = ++loadSeqRef.current;

    const loadAll = async () => {
      // ── users (approver / CC dropdown)
      setLoadingUsers(true);
      try {
        const us = await getUsers();
        if (!mountedRef.current || seq !== loadSeqRef.current) return;
        console.debug("[LeaveApply] users loaded:", us);
        setUsers(us);
      } catch {
        console.warn("[LeaveApply] getUsers failed — approver list unavailable");
      } finally {
        if (mountedRef.current && seq === loadSeqRef.current)
          setLoadingUsers(false);
      }

      // ── balance (non-fatal: 403 already returns [] in service)
      try {
        const b = await getLeaveBalance(userId);
        if (!mountedRef.current || seq !== loadSeqRef.current) return;
        console.debug("[LeaveApply] balance loaded:", b);
        setBalance(b);
      } catch {
        // service already swallows errors; this is extra safety
        console.warn("[LeaveApply] getLeaveBalance error caught in component");
      }

      // ── my leave history (non-fatal: 403 already returns [] in service)
      setLoadingHistory(true);
      try {
        const rows = await getMyLeaves(userId);
        if (!mountedRef.current || seq !== loadSeqRef.current) return;
        console.debug("[LeaveApply] myLeaves loaded:", rows);
        setMyLeaves(rows);
      } catch {
        console.warn("[LeaveApply] getMyLeaves error caught in component");
      } finally {
        if (mountedRef.current && seq === loadSeqRef.current)
          setLoadingHistory(false);
      }
    };

    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ─── Refresh balance + history after submit ──────────────────────────────

  const refreshAfterSubmit = async () => {
    if (!userId) return;
    const seq = ++loadSeqRef.current;

    try {
      const b = await getLeaveBalance(userId);
      if (mountedRef.current && seq === loadSeqRef.current) setBalance(b);
    } catch {
      // silent
    }

    setLoadingHistory(true);
    try {
      const rows = await getMyLeaves(userId);
      if (mountedRef.current && seq === loadSeqRef.current) setMyLeaves(rows);
    } catch {
      // silent
    } finally {
      if (mountedRef.current && seq === loadSeqRef.current)
        setLoadingHistory(false);
    }
  };

  // ─── Form helpers ────────────────────────────────────────────────────────

  const setField = <K extends keyof LeaveForm>(key: K, value: LeaveForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const addCcEmail = (raw: string) => {
    const email = raw.trim();
    if (!email) return;
    setForm((prev) =>
      prev.ccEmails.includes(email)
        ? prev
        : { ...prev, ccEmails: [...prev.ccEmails, email] }
    );
  };

  const removeCcEmail = (email: string) =>
    setForm((prev) => ({
      ...prev,
      ccEmails: prev.ccEmails.filter((c) => c !== email),
    }));

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setCcInput("");
  };

  // ─── Submit ──────────────────────────────────────────────────────────────

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ── validation
    if (!userId) {
      toast.error("Session expired — please log in again");
      return;
    }
    if (!form.leaveTypeId) {
      toast.error("Please select a leave type");
      return;
    }
    if (!form.fromDate || !form.toDate) {
      toast.error("Please select From and To dates");
      return;
    }
    if (!form.reason.trim()) {
      toast.error("Reason is required");
      return;
    }

    console.debug("[LeaveApply] submitting — leaveTypeId:", form.leaveTypeId);

    // ── build FormData
    const fd = new FormData();
    fd.append("leaveTypeId",   form.leaveTypeId);
    fd.append("leaveType",     form.leaveTypeId);  // alias for some backends
    fd.append("dayType",       form.dayType);
    fd.append("fromDate",      form.fromDate);
    fd.append("startDate",     form.fromDate);     // alias
    fd.append("toDate",        form.toDate);
    fd.append("endDate",       form.toDate);       // alias
    fd.append("totalDays",     String(totalDays));
    fd.append("reason",        form.reason.trim());
    fd.append("description",   form.description || "");
    fd.append("toEmail",       form.toEmail || "");
    fd.append("approverEmail", form.toEmail || ""); // alias
    fd.append("ccEmails",      JSON.stringify(form.ccEmails));
    if (form.attachment) {
      fd.append("attachment", form.attachment, form.attachment.name);
    }

    setSubmitting(true);
    try {
      const res = await applyLeave(userId, fd);
      console.debug("[LeaveApply] apply success:", res);
      toast.success("Leave applied successfully");
      resetForm();
      await refreshAfterSubmit();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ??
        err?.response?.data?.error ??
        err?.message ??
        "Failed to apply leave";
      toast.error(msg);
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <AppLayout title="Leave Apply" subtitle="Apply for leave and view your requests">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ═══════════════════════  APPLY FORM  ═══════════════════════ */}
        <section className="bg-white border rounded p-4">
          <h3 className="text-sm font-semibold mb-3">Apply for Leave</h3>

          <form onSubmit={onSubmit} className="space-y-4">

            {/* Row 1 — Leave Type | Day Type | Attachment */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">

              {/* Leave Type */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.leaveTypeId}
                  onChange={(e) => {
                    console.debug(
                      "[LeaveApply] leaveTypeId selected:",
                      e.target.value
                    );
                    setField("leaveTypeId", e.target.value);
                  }}
                  className="w-full border rounded px-3 py-2"
                  disabled={loadingTypes}
                >
                  <option value="">
                    {loadingTypes ? "Loading..." : "Select leave type"}
                  </option>
                  {types.map((t) => (
                    <option
                      key={String(t.leaveTypeId)}
                      value={String(t.leaveTypeId)}
                    >
                      {t.leaveName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Day Type */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Day Type
                </label>
                <select
                  value={form.dayType}
                  onChange={(e) =>
                    setField(
                      "dayType",
                      e.target.value as "FULL_DAY" | "HALF_DAY"
                    )
                  }
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="FULL_DAY">Full Day</option>
                  <option value="HALF_DAY">Half Day</option>
                </select>
              </div>

              {/* Attachment */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Attachment
                </label>
                <input
                  type="file"
                  onChange={(ev) =>
                    setField("attachment", ev.target.files?.[0] ?? null)
                  }
                  className="w-full"
                />
                {form.attachment && (
                  <div className="text-xs text-slate-500 mt-1">
                    {form.attachment.name}
                  </div>
                )}
              </div>
            </div>

            {/* Row 2 — From Date | To Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  From Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.fromDate}
                  onChange={(e) => setField("fromDate", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  To Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.toDate}
                  onChange={(e) => setField("toDate", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            {/* Total Days — read-only derived */}
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Total Days
              </label>
              <div className="inline-block px-3 py-2 border rounded bg-slate-50 min-w-[80px] text-sm">
                {totalDays || "0"}
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Reason <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.reason}
                onChange={(e) => setField("reason", e.target.value)}
                className="w-full border rounded px-3 py-2"
                placeholder="Brief reason for leave"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                Description{" "}
                <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                className="w-full border rounded px-3 py-2 min-h-[80px]"
                placeholder="Additional details (optional)"
              />
            </div>

            {/* Approver + CC row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">

              {/* To (Approver) */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  To (Approver)
                </label>
                <input
                  list="approver-list"
                  value={form.toEmail}
                  onChange={(e) => setField("toEmail", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder={
                    loadingUsers ? "Loading users..." : "Search by name or email"
                  }
                  disabled={loadingUsers}
                />
                <datalist id="approver-list">
                  {users.map((u) => (
                    <option
                      key={String(u.userId)}
                      value={u.email}
                      label={`${u.fullName} <${u.email}>`}
                    />
                  ))}
                </datalist>
                <div className="text-xs text-slate-400 mt-1">
                  Select from list or type email directly
                </div>
              </div>

              {/* CC Emails */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  CC Emails
                </label>

                <div className="flex gap-2">
                  <input
                    list="cc-users-list"
                    type="text"
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        addCcEmail(ccInput);
                        setCcInput("");
                      } else if (
                        e.key === "Backspace" &&
                        ccInput === "" &&
                        form.ccEmails.length > 0
                      ) {
                        removeCcEmail(
                          form.ccEmails[form.ccEmails.length - 1]
                        );
                      }
                    }}
                    className="flex-1 border rounded px-3 py-2"
                    placeholder="Type or search email, press Enter"
                    disabled={loadingUsers}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addCcEmail(ccInput);
                      setCcInput("");
                    }}
                    className="px-3 py-2 border rounded text-sm hover:bg-slate-50"
                  >
                    Add
                  </button>
                </div>

                {/* Datalist powered by users list */}
                <datalist id="cc-users-list">
                  {users
                    .filter((u) => !form.ccEmails.includes(u.email))
                    .map((u) => (
                      <option
                        key={String(u.userId)}
                        value={u.email}
                        label={`${u.fullName} <${u.email}>`}
                      />
                    ))}
                </datalist>

                {/* CC badges */}
                {form.ccEmails.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.ccEmails.map((c) => (
                      <CcBadge key={c} email={c} onRemove={removeCcEmail} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border rounded hover:bg-slate-50"
                disabled={submitting}
              >
                Reset
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
                disabled={submitting || loadingTypes}
              >
                {submitting ? "Applying..." : "Submit"}
              </button>
            </div>
          </form>
        </section>

        {/* ═══════════════════  MY LEAVE REQUESTS  ═══════════════════ */}
        <section className="bg-white border rounded p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">My Leave Requests</h3>
            <button
              type="button"
              onClick={() => void refreshAfterSubmit()}
              className="px-3 py-1 border rounded text-sm hover:bg-slate-50 disabled:opacity-50"
              disabled={loadingHistory}
            >
              {loadingHistory ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* No session */}
          {!userId ? (
            <div className="p-6 text-center text-slate-500">
              Unable to detect user session. Please log in again.
            </div>
          ) : loadingHistory ? (
            <div className="p-6 text-center text-slate-500">
              Loading leave requests...
            </div>
          ) : myLeaves.length === 0 ? (
            <div className="p-6 text-center text-slate-500">
              No leave requests found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b">
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">From</th>
                    <th className="py-2 px-3">To</th>
                    <th className="py-2 px-3">Days</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Applied At</th>
                    <th className="py-2 px-3">Reason</th>
                    <th className="py-2 px-3">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {myLeaves.map((row, idx) => (
                    <tr
                      key={String(
                        row.leaveId ??
                          `${row.startDate}-${row.endDate}-${idx}`
                      )}
                      className="border-t hover:bg-slate-50"
                    >
                      <td className="py-3 px-3">{row.leaveTypeName || "—"}</td>
                      <td className="py-3 px-3">{formatDate(row.startDate)}</td>
                      <td className="py-3 px-3">{formatDate(row.endDate)}</td>
                      <td className="py-3 px-3">{row.totalDays ?? "—"}</td>
                      <td className="py-3 px-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="py-3 px-3">{formatDate(row.appliedAt)}</td>
                      <td className="py-3 px-3">{row.reason || "—"}</td>
                      <td className="py-3 px-3">{row.description || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </AppLayout>
  );
};

export default LeaveApply;