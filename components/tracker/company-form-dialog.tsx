"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import type { CompanyItem } from "./kanban-card";

interface CompanyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  company?: CompanyItem | null;
  onSaved: () => void;
}

export function CompanyFormDialog({ open, onOpenChange, company, onSaved }: CompanyFormDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(company?.name ?? "");
  const [role, setRole] = useState(company?.role ?? "");
  const [stage, setStage] = useState(company?.stage ?? "");
  const [applyUrl, setApplyUrl] = useState(company?.applyUrl ?? "");
  const [status, setStatus] = useState(company?.status ?? "to_apply");
  const [notes, setNotes] = useState("");

  const isEdit = Boolean(company);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setName(company?.name ?? "");
      setRole(company?.role ?? "");
      setStage(company?.stage ?? "");
      setApplyUrl(company?.applyUrl ?? "");
      setStatus(company?.status ?? "to_apply");
    }
    onOpenChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role || !applyUrl) {
      toast({ title: "Missing fields", description: "Name, role, and apply URL are required.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const url = isEdit ? `/api/companies/${company!.id}` : "/api/companies";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, stage: stage || null, applyUrl, status, notes: notes || null }),
      });

      if (!res.ok) throw new Error("Save failed");
      toast({ title: isEdit ? "Company updated" : "Company added" });
      onSaved();
      onOpenChange(false);
    } catch {
      toast({ title: "Error", description: "Could not save company.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Company" : "Add Company"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update company details in your tracker." : "Add a new startup to your application tracker."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Company Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stage">Stage / Focus</Label>
            <Input id="stage" value={stage} onChange={(e) => setStage(e.target.value)} placeholder="AI AML compliance" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="applyUrl">Apply URL</Label>
            <Input id="applyUrl" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {APPLICATION_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Saving..." : isEdit ? "Update" : "Add Company"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
