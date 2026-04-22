import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Edit2, Trash2, Shield } from "lucide-react";
import { toast } from "@/components/ui/sonner";

import {
  getRoles,
  getRole
} from "../services/roleService";

interface Role {
  id: string;
  name: string;
  description: string;
}

const RoleManagement = () => {

  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState("");

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");

  const [deleteRoleId, setDeleteRoleId] = useState<string | null>(null);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {

      const data = await getRoles();

      const mappedRoles = data.map((r: any) => ({
        id: String(r.roleId),
        name: r.roleName,
        description: r.description
      }));

      setRoles(mappedRoles);

    } catch (err) {
      toast.error("Failed to fetch roles");
    }
  };

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleName("");
    setRoleDesc("");
    setRoleDialogOpen(true);
  };

  const openEditRole = (role: Role) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDesc(role.description);
    setRoleDialogOpen(true);
  };

  const handleSaveRole = async () => {

    if (!roleName.trim()) {
      toast.error("Role name is required");
      return;
    }

    const payload = {
      roleName: roleName,
      description: roleDesc,
      roleType: "CUSTOM",
      status: "ACTIVE"
    };

    try {

      if (editingRole) {

        await updateRole(editingRole.id, payload);
        toast.success("Role updated successfully");

      } else {

        await createRole(payload);
        toast.success("Role created successfully");

      }

      fetchRoles();
      setRoleDialogOpen(false);

    } catch (err) {

      toast.error("Operation failed");

    }
  };

  const handleDeleteRole = (role: Role) => {

    if (role.name === "SUPER_ADMIN") {
      toast.error("Cannot delete Super Admin");
      return;
    }

    setDeleteRoleId(role.id);

  };

  const confirmDeleteRole = async () => {

    if (!deleteRoleId) return;

    try {

      await deleteRole(deleteRoleId);

      toast.success("Role deleted successfully");

      setDeleteRoleId(null);

      fetchRoles();

    } catch (err) {

      toast.error("Delete failed");

    }

  };

  const filteredRoles = roles.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout title="Role Management" subtitle="Manage system roles">

      <div className="space-y-6">

        {/* Header */}

        <div className="flex items-center justify-between">

          <div className="relative w-72">

            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search roles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />

          </div>

          <Button onClick={openCreateRole} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Role
          </Button>

        </div>

        {/* Table */}

        <Card>

          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>
              Manage all system roles
            </CardDescription>
          </CardHeader>

          <CardContent>

            <Table>

              <TableHeader>

                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>

              </TableHeader>

              <TableBody>

                {filteredRoles.map((role) => (

                  <TableRow key={role.id}>

                    <TableCell>

                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {role.name}
                        </span>
                      </div>

                    </TableCell>

                    <TableCell>{role.description}</TableCell>

                    <TableCell className="text-right space-x-2">

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditRole(role)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteRole(role)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>

                    </TableCell>

                  </TableRow>

                ))}

              </TableBody>

            </Table>

          </CardContent>

        </Card>

        {/* Delete Modal */}

        {deleteRoleId && (

          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">

            <div className="bg-white rounded-lg p-6 w-[350px]">

              <h2 className="text-lg font-semibold mb-3">
                Delete Role
              </h2>

              <p className="text-sm text-gray-600 mb-5">
                Are you sure you want to delete this role?
              </p>

              <div className="flex justify-end gap-3">

                <Button
                  variant="outline"
                  onClick={() => setDeleteRoleId(null)}
                >
                  Cancel
                </Button>

                <Button
                  className="bg-red-600 hover:bg-red-700"
                  onClick={confirmDeleteRole}
                >
                  Delete
                </Button>

              </div>

            </div>

          </div>

        )}

        {/* Create / Edit Dialog */}

        <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>

          <DialogContent>

            <DialogHeader>

              <DialogTitle>
                {editingRole ? "Edit Role" : "Create Role"}
              </DialogTitle>

              <DialogDescription>
                Define role details
              </DialogDescription>

            </DialogHeader>

            <div className="space-y-4 py-2">

              <div className="space-y-2">

                <Label>Role Name</Label>

                <Input
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                />

              </div>

              <div className="space-y-2">

                <Label>Description</Label>

                <Input
                  value={roleDesc}
                  onChange={(e) => setRoleDesc(e.target.value)}
                />

              </div>

            </div>

            <DialogFooter>

              <Button
                variant="outline"
                onClick={() => setRoleDialogOpen(false)}
              >
                Cancel
              </Button>

              <Button onClick={handleSaveRole}>
                {editingRole ? "Update Role" : "Create Role"}
              </Button>

            </DialogFooter>

          </DialogContent>

        </Dialog>

      </div>

    </AppLayout>
  );
};

export default RoleManagement;