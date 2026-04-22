"use client";

import { useState } from "react";
import { Navigate } from "react-router-dom"; // 🔥 ADD
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

import { CalendarDays, Plus, Pencil, Trash2, PartyPopper, Palmtree, Flag } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

interface Holiday {
  id: string;
  name: string;
  date: string;
  day: string;
  type: "National" | "Regional" | "Company" | "Optional";
  description: string;
  status: "ACTIVE" | "INACTIVE";
}

const getDayOfWeek = (dateStr: string) => {
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return days[new Date(dateStr).getDay()];
};

const holidayTypes = ["National", "Regional", "Company", "Optional"] as const;

const HolidayCalendar = () => {

  // 🔐 PAGE PROTECTION
  if (!hasPermission("HOLIDAY_READ")) {
    return <Navigate to="/hr" />;
  }

  const { toast } = useToast();

  const [holidays, setHolidays] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [formName, setFormName] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formType, setFormType] = useState<string>("");
  const [formDescription, setFormDescription] = useState("");

  const openAdd = () => {
    setEditId(null);
    setFormName("");
    setFormDate("");
    setFormType("");
    setFormDescription("");
    setIsDialogOpen(true);
  };

  const openEdit = (h: any) => {
    setEditId(h.id);
    setFormName(h.name);
    setFormDate(h.date);
    setFormType(h.type);
    setFormDescription(h.description);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formName || !formDate || !formType) {
      toast({ title: "Missing fields", variant: "destructive" });
      return;
    }

    if (editId) {
      setHolidays(holidays.map((h) =>
        h.id === editId
          ? { ...h, name: formName, date: formDate, day: getDayOfWeek(formDate), type: formType, description: formDescription }
          : h
      ));
    } else {
      setHolidays([
        ...holidays,
        {
          id: Date.now().toString(),
          name: formName,
          date: formDate,
          day: getDayOfWeek(formDate),
          type: formType,
          description: formDescription,
          status: "ACTIVE"
        }
      ]);
    }

    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setHolidays(holidays.filter((h) => h.id !== id));
  };

  return (
    <AppLayout title="Holiday Calendar">

      {/* HEADER */}
      <div className="flex justify-between mb-4">

        {/* 🔥 CREATE */}
        {hasPermission("HOLIDAY_CREATE") && (
          <Button onClick={openAdd}>
            <Plus size={14}/> Add Holiday
          </Button>
        )}

      </div>

      {/* TABLE */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {holidays.map((h) => (
            <TableRow key={h.id}>
              <TableCell>{h.date}</TableCell>
              <TableCell>{h.name}</TableCell>
              <TableCell>{h.type}</TableCell>

              <TableCell className="flex gap-2">

                {/* 🔥 UPDATE */}
                {hasPermission("HOLIDAY_UPDATE") && (
                  <Button size="icon" onClick={() => openEdit(h)}>
                    <Pencil size={14}/>
                  </Button>
                )}

                {/* 🔥 DELETE */}
                {hasPermission("HOLIDAY_DELETE") && (
                  <Button size="icon" onClick={() => handleDelete(h.id)}>
                    <Trash2 size={14}/>
                  </Button>
                )}

              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Holiday" : "Add Holiday"}</DialogTitle>
          </DialogHeader>

          <Input placeholder="Name" value={formName} onChange={(e)=>setFormName(e.target.value)} />
          <Input type="date" value={formDate} onChange={(e)=>setFormDate(e.target.value)} />

          <Select value={formType} onValueChange={setFormType}>
            <SelectTrigger><SelectValue placeholder="Type"/></SelectTrigger>
            <SelectContent>
              {holidayTypes.map(t=>(
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Textarea value={formDescription} onChange={(e)=>setFormDescription(e.target.value)} />

          <DialogFooter>
            <Button onClick={handleSave}>
              {editId ? "Update" : "Add"}
            </Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>

    </AppLayout>
  );
};

export default HolidayCalendar;