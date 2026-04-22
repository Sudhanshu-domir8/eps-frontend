import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  getRoles as apiGetRoles,
} from "@/services/roleService";
import {
  getPermissions as apiGetPermissions,
  getRolePermissions as apiGetRolePermissions,
  assignPermission as apiAssignPermission,
  removePermission as apiRemovePermission
} from "@/services/permissionService";

type Role = { roleId: number; roleName: string; roleKey?: string };
type Permission = { id: number; permissionName?: string; apiPattern: string; method: string; module?: string };

export default function RolePermissionManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [grouped, setGrouped] = useState<Record<string, Permission[]>>({});
  const [selectedRoleId, setSelectedRoleId] = useState<number | "">("");
  const [assignedSet, setAssignedSet] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadingRolePerm, setLoadingRolePerm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  /* ================= LOAD ================= */
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [r, p] = await Promise.all([apiGetRoles(), apiGetPermissions()]);
        setRoles(Array.isArray(r) ? r : r?.data || []);
        setPermissions(Array.isArray(p) ? p : p?.data || []);
      } catch (err: any) {
        toast.error("Failed to load roles or permissions");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ================= GROUP ================= */
  useEffect(() => {
    const groups: Record<string, Permission[]> = {};
    permissions.forEach((perm: any) => {
      const mod =
        perm.module ||
        (perm.apiPattern?.split("/")[1] || "misc");

      const key = mod.toUpperCase();

      if (!groups[key]) groups[key] = [];
      groups[key].push(perm);
    });
    setGrouped(groups);
  }, [permissions]);

  /* ================= ROLE PERMISSIONS ================= */
  useEffect(() => {
    if (!selectedRoleId) return;

    const loadRolePerms = async () => {
      setLoadingRolePerm(true);
      try {
        const res = await apiGetRolePermissions(Number(selectedRoleId));
        const list = Array.isArray(res) ? res : res?.data || [];
        setAssignedSet(new Set(list));
      } catch {
        toast.error("Failed to load role permissions");
      } finally {
        setLoadingRolePerm(false);
      }
    };

    loadRolePerms();
  }, [selectedRoleId]);

  /* ================= TOGGLE ================= */
  const togglePermission = async (perm: Permission) => {
    const roleId = Number(selectedRoleId);
    const id = Number(perm.id);
    const already = assignedSet.has(id);

    setAssignedSet((prev) => {
      const next = new Set(prev);
      already ? next.delete(id) : next.add(id);
      return next;
    });

    try {
      if (already) {
        await apiRemovePermission({ roleId, permissionId: id });
      } else {
        await apiAssignPermission({ roleId, permissionId: id });
      }
    } catch {
      toast.error("Operation failed");
    }
  };

  /* ================= SELECT ALL ================= */
  const handleSelectAll = async () => {
    if (!selectedRoleId) return toast.error("Select role first");

    const roleId = Number(selectedRoleId);
    setSubmitting(true);

    try {
      for (const p of permissions) {
        if (!assignedSet.has(p.id)) {
          await apiAssignPermission({ roleId, permissionId: p.id });
        }
      }
      setAssignedSet(new Set(permissions.map((p) => p.id)));
      toast.success("All permissions assigned");
    } catch {
      toast.error("Failed");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= REMOVE ALL ================= */
  const handleRemoveAll = async () => {
    if (!selectedRoleId) return toast.error("Select role first");

    const roleId = Number(selectedRoleId);
    setSubmitting(true);

    try {
      for (const p of permissions) {
        if (assignedSet.has(p.id)) {
          await apiRemovePermission({ roleId, permissionId: p.id });
        }
      }
      setAssignedSet(new Set());
      toast.success("All removed");
    } catch {
      toast.error("Failed");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= FILTER ================= */
  const filteredGroups = useMemo(() => {
    if (!search) return grouped;

    const q = search.toLowerCase();
    const out: any = {};

    Object.entries(grouped).forEach(([k, arr]) => {
      const f = arr.filter((p) =>
        (p.permissionName || "").toLowerCase().includes(q)
      );
      if (f.length) out[k] = f;
    });

    return out;
  }, [grouped, search]);

  return (
    <AppLayout title="Role Permission Management">

      <div className="p-6 space-y-4">

        {/* HEADER */}
        <div className="flex justify-between">

          <div className="flex gap-3">
            <select
              value={selectedRoleId}
              onChange={(e) =>
                setSelectedRoleId(e.target.value ? Number(e.target.value) : "")
              }
              className="border px-2 py-1"
            >
              <option value="">Select Role</option>
              {roles.map((r) => (
                <option key={r.roleId} value={r.roleId}>
                  {r.roleName}
                </option>
              ))}
            </select>

            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* 🔥 NEW BUTTONS */}
          <div className="flex gap-2">
            <Button onClick={handleSelectAll}>Select All</Button>
            <Button variant="destructive" onClick={handleRemoveAll}>
              Remove All
            </Button>
          </div>
        </div>

        {/* TABLE */}
        <div className="border p-4 bg-white">

          {Object.entries(filteredGroups).map(([module, perms]) => (
            <div key={module} className="mb-4">

              <h4 className="font-bold">{module}</h4>

              {perms.map((p) => (
                <div key={p.id} className="flex justify-between py-1">

                  <span>{p.permissionName}</span>

                  <input
                    type="checkbox"
                    checked={assignedSet.has(p.id)}
                    onChange={() => togglePermission(p)}
                  />
                </div>
              ))}
            </div>
          ))}

        </div>

      </div>
    </AppLayout>
  );
}