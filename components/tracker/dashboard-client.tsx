"use client";

import { useEffect, useState, useCallback } from "react";
import { LayoutGrid, List, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DiscoveryFeed } from "@/components/discovery-feed";
import { KanbanBoard } from "@/components/tracker/kanban-board";
import { TrackerTable } from "@/components/tracker/tracker-table";
import { CompanyDialog } from "@/components/tracker/company-dialog";
import { BulkImportDialog } from "@/components/tracker/bulk-import-dialog";
import type { CompanyItem } from "@/components/tracker/kanban-card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function DashboardClient() {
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
      const data = await res.json();
      setCompanies(data);
    } catch {
      toast({ title: "Error", description: "Could not load companies.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetch("/api/seed", { method: "POST" })
      .then(() => fetchCompanies())
      .catch(() => fetchCompanies());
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
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this company from tracker?")) return;
    try {
      await fetch(`/api/companies/${id}`, { method: "DELETE" });
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast({ title: "Deleted", description: "Company removed from tracker." });
    } catch {
      toast({ title: "Error", description: "Failed to delete.", variant: "destructive" });
    }
  };

  const handleEdit = (company: CompanyItem) => {
    setEditingCompany(company);
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingCompany(null);
    setDialogOpen(true);
  };

  const stats = {
    total: companies.length,
    applied: companies.filter((c) => c.status !== "to_apply").length,
    interviews: companies.filter((c) => c.status === "interview").length,
    offers: companies.filter((c) => c.status === "offer").length,
  };

  if (loading) {
    return <div className="text-slate-400 py-12 text-center">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-slate-400 mt-1">Discover startups and track your application pipeline</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Targets", value: stats.total },
          { label: "Applied", value: stats.applied },
          { label: "Interviews", value: stats.interviews },
          { label: "Offers", value: stats.offers },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-4">Startup Discovery</h2>
        <DiscoveryFeed
          trackedNames={companies.map((c) => c.name)}
          onAdded={fetchCompanies}
        />
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">Quick Tracker</h2>
          <div className="flex flex-wrap gap-2">
            <div className="flex rounded-lg border border-slate-700 p-1">
              <Button
                variant="ghost"
                size="sm"
                className={cn(view === "table" && "bg-slate-700")}
                onClick={() => setView("table")}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn(view === "kanban" && "bg-slate-700")}
                onClick={() => setView("kanban")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" size="sm" onClick={() => setBulkOpen(true)}>
              <Upload className="h-4 w-4" />
              Import
            </Button>
            <Button size="sm" onClick={handleAdd}>
              <Plus className="h-4 w-4" />
              Add Company
            </Button>
          </div>
        </div>

        {view === "table" ? (
          <TrackerTable
            companies={companies}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ) : (
          <KanbanBoard
            companies={companies}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}
      </section>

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
