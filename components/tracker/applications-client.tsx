"use client";

import { useEffect, useState, useCallback } from "react";
import { LayoutGrid, List, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KanbanBoard } from "@/components/tracker/kanban-board";
import { TrackerTable } from "@/components/tracker/tracker-table";
import { CompanyDialog } from "@/components/tracker/company-dialog";
import { BulkImportDialog } from "@/components/tracker/bulk-import-dialog";
import type { CompanyItem } from "@/components/tracker/kanban-card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function ApplicationsClient() {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyItem | null>(null);

  const fetchCompanies = useCallback(async () => {
    try {
      const res = await fetch("/api/companies");
      if (!res.ok) throw new Error("Failed to fetch");
      setCompanies(await res.json());
    } catch {
      toast({ title: "Error", description: "Could not load applications.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleStatusChange = async (id: string, status: string) => {
    setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    try {
      await fetch(`/api/companies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch {
      fetchCompanies();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this application?")) return;
    await fetch(`/api/companies/${id}`, { method: "DELETE" });
    setCompanies((prev) => prev.filter((c) => c.id !== id));
    toast({ title: "Deleted" });
  };

  if (loading) {
    return <div className="text-slate-400 py-12 text-center">Loading applications...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Applications</h1>
          <p className="text-slate-400 mt-1">{companies.length} companies in your pipeline</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-slate-700 p-1">
            <Button
              variant="ghost"
              size="sm"
              className={cn(view === "table" && "bg-slate-700")}
              onClick={() => setView("table")}
            >
              <List className="h-4 w-4" />
              Table
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(view === "kanban" && "bg-slate-700")}
              onClick={() => setView("kanban")}
            >
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </Button>
          </div>
          <Button variant="outline" size="sm" onClick={() => setBulkOpen(true)}>
            <Upload className="h-4 w-4" />
            Import
          </Button>
          <Button size="sm" onClick={() => { setEditingCompany(null); setDialogOpen(true); }}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

      {view === "table" ? (
        <TrackerTable
          companies={companies}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          onEdit={(c) => { setEditingCompany(c); setDialogOpen(true); }}
        />
      ) : (
        <KanbanBoard
          companies={companies}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      )}

      <CompanyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        company={editingCompany}
        onSaved={fetchCompanies}
      />
      <BulkImportDialog open={bulkOpen} onOpenChange={setBulkOpen} onImported={fetchCompanies} />
    </div>
  );
}
