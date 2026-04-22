import { useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import StatusBadge from "@/components/StatusBadge";

import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  Network,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  getOrganizations,
  createOrganization,
  deleteOrganization,
} from "@/services/organizationService";

import { hasPermission } from "@/utils/permission";

interface Organization {
  organizationId: number;
  organizationName: string;
  brandName: string;
  type: string;
  country: string;
  status: "ACTIVE" | "INACTIVE";
}

const Index = () => {

  const canRead = hasPermission("ORG_READ");

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    organizationName: "",
    brandName: "",
    type: "",
    country: "",
  });

  const [modalErrors, setModalErrors] = useState({});
  const [modalLoading, setModalLoading] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (canRead) {
      fetchOrganizations();
    }
  }, [canRead]);

  const fetchOrganizations = async () => {
    try {
      const res = await getOrganizations();
      setOrganizations(res || []);
    } catch (err) {
      console.error("Error fetching organizations", err);
    }
  };

  const handleCreate = async () => {
    if (!hasPermission("ORG_CREATE")) return;

    try {
      setModalLoading(true);

      await createOrganization({
        organizationName: formData.organizationName,
        brandName: formData.brandName,
        organizationType: formData.type,
        country: formData.country,
      });

      setShowAddModal(false);

      setFormData({
        organizationName: "",
        brandName: "",
        type: "",
        country: "",
      });

      fetchOrganizations();
    } catch (err) {
      console.error("Create failed", err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!hasPermission("ORG_DELETE")) return;
    if (!deleteId) return;

    try {
      await deleteOrganization(deleteId);
      setDeleteId(null);
      fetchOrganizations();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // ✅ FIX: Move Navigate inside return
  if (!canRead) {
    return <Navigate to="/hr" replace />;
  }

  return (
    <AppLayout
      title="Organizations"
      subtitle="Manage your organizational structure"
    >

      <div className="mb-4 flex items-center justify-between gap-4">

        <div className="flex items-center gap-2 flex-1 max-w-sm">

          <div className="relative flex-1">

            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search organizations..."
              className="pl-9 h-9 bg-card border-border"
            />

          </div>

          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            Filter
          </Button>

        </div>

        {hasPermission("ORG_CREATE") && (
          <Button
            size="sm"
            className="h-9 gap-1.5"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Organization
          </Button>
        )}

      </div>

      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">

        <Table>

          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>

            {organizations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center p-6">
                  No organizations found
                </TableCell>
              </TableRow>
            ) : (
              organizations.map((org) => (
                <TableRow key={org.organizationId}>
                  <TableCell>{org.organizationId}</TableCell>
                  <TableCell>{org.organizationName}</TableCell>
                  <TableCell>{org.brandName}</TableCell>
                  <TableCell>{org.type}</TableCell>
                  <TableCell>{org.country}</TableCell>
                  <TableCell>
                    <StatusBadge status={org.status} />
                  </TableCell>

                  <TableCell className="text-right">

                    <DropdownMenu>

                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-48">

                        {hasPermission("ORG_UPDATE") && (
                          <DropdownMenuItem>
                            <Pencil className="h-4 w-4 mr-2" />
                            Update
                          </DropdownMenuItem>
                        )}

                        <DropdownMenuItem>
                          <Building2 className="h-4 w-4 mr-2" />
                          Companies
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                          <MapPin className="h-4 w-4 mr-2" />
                          Locations
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                          <Network className="h-4 w-4 mr-2" />
                          Departments
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {hasPermission("ORG_DELETE") && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(org.organizationId)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        )}

                      </DropdownMenuContent>

                    </DropdownMenu>

                  </TableCell>
                </TableRow>
              ))
            )}

          </TableBody>

        </Table>

      </div>

    </AppLayout>
  );
};

export default Index;