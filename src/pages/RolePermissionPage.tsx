import React, { useEffect, useState } from "react";
import API from "@/services/api";

export default function RolePermissionPage() {
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

  // Load roles
  useEffect(() => {
    const loadRoles = async () => {
      const res = await API.get("/api/admin/roles");
      setRoles(res.data || []);
    };
    loadRoles();
  }, []);

  // Load permissions
  useEffect(() => {
    const loadPermissions = async () => {
      const res = await API.get("/api/admin/permissions");
      setPermissions(res.data || []);
    };
    loadPermissions();
  }, []);

  // Load selected role permissions
  useEffect(() => {
    if (!selectedRole) return;

    const loadRolePermissions = async () => {
      const res = await API.get(`/api/admin/roles/${selectedRole}/permissions`);
      const ids = res.data?.map((p: any) => p.permissionId) || [];
      setSelectedPermissions(ids);
    };

    loadRolePermissions();
  }, [selectedRole]);

  const togglePermission = (id: number) => {
    setSelectedPermissions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    await API.post(`/api/admin/roles/${selectedRole}/permissions`, {
      permissionIds: selectedPermissions,
    });
    alert("Permissions updated successfully");
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Role Permission Management</h1>

      {/* Role Dropdown */}
      <select
        value={selectedRole}
        onChange={(e) => setSelectedRole(e.target.value)}
        className="border p-2 rounded"
      >
        <option value="">Select Role</option>
        {roles.map((r) => (
          <option key={r.role_id} value={r.role_id}>
            {r.role_name}
          </option>
        ))}
      </select>

      {/* Permissions Grid */}
      <div className="grid grid-cols-3 gap-4">
        {permissions.map((perm) => (
          <label
            key={perm.permission_id}
            className="flex items-center gap-2 border p-2 rounded"
          >
            <input
              type="checkbox"
              checked={selectedPermissions.includes(perm.permission_id)}
              onChange={() => togglePermission(perm.permission_id)}
            />
            {perm.permission_name}
          </label>
        ))}
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Save Permissions
      </button>
    </div>
  );
}
