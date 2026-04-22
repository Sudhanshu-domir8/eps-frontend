import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "../../components/AppLayout";
import { toast } from "sonner";
import { getPermissions } from "../../services/permissionService";

type Permission = {
  id: number;
  permissionName?: string;
  apiPattern?: string;
  method?: string;
  module?: string;
};

export default function RolePermissionPage(): JSX.Element {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getPermissions();
        
        // 1. NORMALIZE DATA
        // Support multiple naming conventions from API and ensure unique IDs
        const rawList = Array.isArray(res) ? res : res?.data ?? [];
        
        const normalizedList: Permission[] = rawList
          .map((p: any) => {
            const actualId = p.id ?? p.permissionId ?? p.permission_id;
            return {
              ...p,
              id: actualId !== undefined && actualId !== null ? Number(actualId) : null,
            };
          })
          // 2. FILTER INVALID DATA
          // Ensure we don't process rows that will result in ID 0 or NaN conflicts
          .filter((p: Permission) => p.id !== null && !isNaN(p.id));

        console.log("RolePermissionPage normalized permissions:", normalizedList);
        setPermissions(normalizedList);
      } catch (err) {
        console.error("Failed to load permissions:", err);
        toast.error("Failed to load permissions");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Grouping logic
  const grouped = useMemo(() => {
    const g: Record<string, Permission[]> = {};
    permissions.forEach((p) => {
      // Logic to determine module name
      const mod = (p.module || p.apiPattern || "MISC").toString();
      let k = "MISC";
      
      if (p.module) {
        k = p.module.toUpperCase();
      } else if (p.apiPattern) {
        // Extracting second segment of URL as module
        const segments = p.apiPattern.split("/").filter(Boolean);
        k = (segments[1] || segments[0] || "MISC").toUpperCase();
      }
      
      g[k] = g[k] || [];
      g[k].push(p);
    });
    return g;
  }, [permissions]);

  // FIX: Selection logic
  const togglePermission = (id: number) => {
    setSelectedPermissions((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const selectAll = () => {
    const allIds = permissions.map((p) => p.id);
    setSelectedPermissions(allIds);
    toast.info(`Selected all ${allIds.length} permissions`);
  };

  const removeAll = () => {
    setSelectedPermissions([]);
    toast.info("Cleared all selections");
  };

  const preparePayload = () => {
    const payload = {
      roleId: -1, 
      permissionIds: selectedPermissions,
    };
    console.log("Final Payload:", payload);
    toast.success(`Ready to save ${selectedPermissions.length} permissions`);
  };

  return (
    <AppLayout title="Role Permission Management" subtitle="Preview and prepare permission assignment">
      <div className="p-6">
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading permissions...</div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <div className="flex gap-2">
                <button
                  onClick={selectAll}
                  className="px-4 py-2 text-sm font-medium rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                >
                  Select All
                </button>
                <button
                  onClick={removeAll}
                  className="px-4 py-2 text-sm font-medium rounded bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  Remove All
                </button>
              </div>
              
              <div className="text-sm font-medium text-gray-600">
                Selected: <span className="text-indigo-600">{selectedPermissions.length}</span> / {permissions.length}
              </div>
            </div>

            {Object.keys(grouped).length === 0 && (
                <div className="text-center py-10 border-2 border-dashed rounded-lg text-gray-400">
                    No permissions found to display.
                </div>
            )}

            {Object.keys(grouped).sort().map((module) => (
              <div key={module} className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-gray-200"></div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2">{module}</h4>
                    <div className="h-px flex-1 bg-gray-200"></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {grouped[module].map((p) => {
                    const isChecked = selectedPermissions.includes(p.id);
                    return (
                      <label 
                        key={`perm-${p.id}`} 
                        className={`flex items-start gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                            isChecked 
                            ? "border-indigo-500 bg-indigo-50/30 ring-1 ring-indigo-500" 
                            : "border-gray-200 bg-white hover:border-gray-300"
                        }`}
                      >
                        <div className="pt-1">
                            <input
                            type="checkbox"
                            className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            checked={isChecked}
                            onChange={() => togglePermission(p.id)}
                            />
                        </div>
                        <div className="min-w-0">
                          <div className={`font-semibold text-sm truncate ${isChecked ? "text-indigo-900" : "text-gray-700"}`}>
                            {p.permissionName || "Unnamed Permission"}
                          </div>
                          <div className="text-[10px] font-mono text-gray-400 truncate mt-0.5">
                            {p.method || 'GET'} • {p.apiPattern}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="sticky bottom-6 flex justify-end mt-8">
              <button
                onClick={preparePayload}
                disabled={selectedPermissions.length === 0}
                className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:bg-gray-300 disabled:shadow-none transition-all active:scale-95"
              >
                Prepare Save ({selectedPermissions.length})
              </button>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}