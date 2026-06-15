"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

interface CompanyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  company: CompanyItem | null;
  onSaved: () => void;
}

export function CompanyDialog({ open, onOpenChange, company, onSaved }: CompanyDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    role: "",
    stage: "",
    applyUrl: "",
    status: "to_apply",
  });

  const resetForm = () => {
    if (company) {
      setForm({
        name: company.name,
        role: company.role,
        stage: company.stage ?? "",
        applyUrl: company.applyUrl,
        status: company.status,
      });
    } else {
      setForm({ name: "", role: "", stage: "", applyUrl: "", status: "to_apply" });
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (next) resetForm();
    onOpenChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        role: form.role,
        stage: form.stage || null,
        applyUrl: form.applyUrl,
        status: form.status,
      };

      const res = company
        ? await fetch(`/api/companies/${company.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/companies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (!res.ok) throw new Error("Save failed");
      toast({ title: company ? "Updated" : "Added", description: `${form.name} saved.` });
      onOpenChange(false);
      onSaved();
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
          <DialogTitle>{company ? "Edit Company" : "Add Company"}</DialogTitle>
          <DialogDescription>Add a startup to your application tracker.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Company Name</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stage">Stage / Focus</Label>
            <Input
              id="stage"
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              placeholder="AI AML compliance"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="applyUrl">Apply URL</Label>
            <Input
              id="applyUrl"
              required
              type="url"
              value={form.applyUrl}
              onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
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
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {company ? "Save Changes" : "Add Company"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
