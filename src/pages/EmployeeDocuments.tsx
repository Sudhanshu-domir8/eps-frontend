"use client";

import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/StatusBadge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

// keep employee list from employeeService
import { getEmployeesByCompany } from "@/services/employeeService";
// document APIs from documentService (cleaned service)
import {
  getEmployeeDocuments,
  uploadEmployeeDocument,
  deactivateEmployeeDocument,
} from "@/services/documentService";

const EmployeeDocuments = () => {
  // 🔐 PAGE PROTECTION
  if (!hasPermission("HR_DOC_READ")) {
    return <Navigate to="/hr" />;
  }

  const { toast } = useToast();

  const [documents, setDocuments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  // ensure selectedEmployee is string and stores employeeId (not employeeCode)
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // dynamic companyId
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const companyId = user?.companyId || 1;

  /* ================= FETCH EMPLOYEES ================= */
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const data = await getEmployeesByCompany(companyId);
        setEmployees(data || []);
        if (data?.length > 0) {
          // set selected employee to employeeId (string)
          setSelectedEmployee(String(data[0]?.employeeId || ""));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchEmployees();
  }, [companyId]);

  /* ================= FETCH DOCUMENTS ================= */
  useEffect(() => {
    const fetchDocuments = async () => {
      if (!selectedEmployee) return;

      setLoading(true);
      try {
        // debug selected employee id
        console.log("Selected Employee ID:", selectedEmployee);
        // selectedEmployee must be employeeId (numeric string)
        const data = await getEmployeeDocuments(selectedEmployee);
        console.log("DOCUMENT DATA:", data);
        setDocuments(data || []);
      } catch (err: any) {
        console.error("Failed to load documents:", err);
        setDocuments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, [selectedEmployee]);

  /* ================= SEARCH ================= */
  const filteredDocs = (documents || []).filter((doc) =>
    (doc?.docName || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!selectedEmployee || !selectedFile) {
      toast({ title: "Missing fields", variant: "destructive" });
      return;
    }

    try {
      const formData = new FormData();
      // send employeeId, not employeeCode
      formData.append("employeeId", selectedEmployee);
      formData.append("file", selectedFile);

      await uploadEmployeeDocument(formData);

      toast({ title: "Uploaded successfully" });

      setIsUploadOpen(false);
      setSelectedFile(null);

      const data = await getEmployeeDocuments(selectedEmployee);
      setDocuments(data || []);
    } catch (err) {
      console.error(err);
      toast({ title: "Upload failed", variant: "destructive" });
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id: number) => {
    try {
      await deactivateEmployeeDocument(id);

      setDocuments((prev) =>
        (prev || []).filter((doc) => doc.documentId !== id)
      );

      toast({ title: "Document deleted" });
    } catch (err) {
      console.error(err);
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  return (
    <AppLayout title="Employee Documents">
      {/* FILTERS */}
      <div className="mb-4 flex gap-2 flex-wrap">
        <Select value={selectedEmployee} onValueChange={(v) => setSelectedEmployee(v)}>
          <SelectTrigger
            className="w-60 bg-white dark:bg-slate-800 border text-black dark:text-white"
          >
            <SelectValue placeholder="Select Employee" className="text-black dark:text-white" />
          </SelectTrigger>

          <SelectContent>
            {(employees || []).map((emp) => (
              // use employeeId (string) as value so API calls pass numeric id
              <SelectItem
                key={emp.employeeId}
                value={String(emp.employeeId || "")}
                className="text-black dark:text-white"
              >
                <span className="text-black dark:text-white">
                  {emp.firstName || ""} {emp.lastName || ""}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          placeholder="Search document..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-slate-800 border"
        />

        {/* UPLOAD */}
        {hasPermission("HR_DOC_UPLOAD") && (
          <Button onClick={() => setIsUploadOpen(true)} className="text-black dark:text-white">
            <Upload className="mr-1 h-4 w-4" />
            Upload
          </Button>
        )}
      </div>

      {/* TABLE */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-black dark:text-white font-semibold">Document</TableHead>
            <TableHead className="text-black dark:text-white font-semibold">Status</TableHead>
            <TableHead className="text-black dark:text-white font-semibold">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading && (
            <TableRow>
              <TableCell colSpan={3} className="text-black dark:text-white">Loading...</TableCell>
            </TableRow>
          )}

          {!loading && filteredDocs.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-black dark:text-white">No documents found</TableCell>
            </TableRow>
          )}

          {filteredDocs.map((doc) => (
            <TableRow key={doc.documentId}>
              <TableCell className="text-black dark:text-white">{doc.docName}</TableCell>

              <TableCell>
                <div className="inline-block">
                  <StatusBadge status={doc.status} />
                </div>
              </TableCell>

              <TableCell>
                {hasPermission("HR_DOC_DEACTIVATE") && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(doc.documentId)}
                    className="text-black dark:text-white"
                  >
                    Delete
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* UPLOAD MODAL */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-black dark:text-white">Upload Document</DialogTitle>
          </DialogHeader>

          <Input
            type="file"
            onChange={(e) =>
              setSelectedFile(e.target.files?.[0] || null)
            }
            className="text-black dark:text-white"
          />

          <DialogFooter>
            <Button onClick={handleUpload} className="text-black dark:text-white">Upload</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default EmployeeDocuments;