"use client";

import { useCallback, useEffect, useState } from "react";
import { LayoutGrid, List, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrackerTable } from "@/components/tracker/tracker-table";
import { KanbanBoard } from "@/components/tracker/kanban-board";
import { CompanyFormDialog } from "@/components/tracker/company-form-dialog";
import { DiscoveryFeed } from "@/components/discovery-feed";
import { useToast } from "@/hooks/use-toast";
import type { CompanyItem } from "@/components/tracker/kanban-card";

interface TrackerViewProps {
  showDiscovery?: boolean;
  title?: string;
  description?: string;
}

export function TrackerView({
  showDiscovery = true,
  title = "Dashboard",
  description = "Track your startup job applications and generate tailored AI kits.",
}: TrackerViewProps) {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyItem | null>(null);

  const fetchCompanies = useCallback(async () => {
    try {
      const res = await fetch("/api/companies");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCompanies(data);
    } catch {
      await fetch("/api/seed", { method: "POST" });
      const res = await fetch("/api/companies");
      const data = await res.json();
      setCompanies(data);
    } finally {
      setLoading(false);
    }
  }, []);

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
      toast({ title: "Status updated" });
    } catch {
      fetchCompanies();
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this company from tracker?")) return;
    try {
      await fetch(`/api/companies/${id}`, { method: "DELETE" });
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      toast({ title: "Company removed" });
    } catch {
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  const handleEdit = (company: CompanyItem) => {
    setEditingCompany(company);
    setFormOpen(true);
  };

  const handleBulkImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,.csv";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        let companies: Array<{ name: string; role: string; stage?: string; applyUrl: string; status?: string }>;

        if (file.name.endsWith(".csv")) {
          const lines = text.trim().split("\n");
          const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
          companies = lines.slice(1).map((line) => {
            const values = line.split(",").map((v) => v.trim());
            const obj: Record<string, string> = {};
            headers.forEach((h, i) => {
              obj[h] = values[i] ?? "";
            });
            return {
              name: obj.name ?? obj.company ?? "",
              role: obj.role ?? "",
              stage: obj.stage ?? undefined,
              applyUrl: obj.applyurl ?? obj.apply_url ?? obj.url ?? "",
              status: obj.status ?? "to_apply",
            };
          });
        } else {
          const parsed = JSON.parse(text);
          companies = Array.isArray(parsed) ? parsed : parsed.companies ?? [];
        }

        const res = await fetch("/api/companies/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ companies }),
        });

        if (!res.ok) throw new Error();
        const { count } = await res.json();
        toast({ title: "Import complete", description: `Added ${count} companies.` });
        fetchCompanies();
      } catch {
        toast({ title: "Import failed", description: "Check file format (JSON array or CSV).", variant: "destructive" });
      }
    };
    input.click();
  };

  const stats = {
    total: companies.length,
    applied: companies.filter((c) => c.status !== "to_apply").length,
    interviews: companies.filter((c) => c.status === "interview").length,
    offers: companies.filter((c) => c.status === "offer").length,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-slate-400 mt-1">{description}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total },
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button
            variant={view === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("table")}
          >
            <List className="h-4 w-4" />
            Table
          </Button>
          <Button
            variant={view === "kanban" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="h-4 w-4" />
            Kanban
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBulkImport}>
            <Upload className="h-4 w-4" />
            Import
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingCompany(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Company
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading applications...</div>
      ) : view === "table" ? (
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

      {showDiscovery && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Startup Discovery</h2>
          <DiscoveryFeed
            trackedNames={companies.map((c) => c.name)}
            onAdded={fetchCompanies}
          />
        </div>
      )}

      <CompanyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        company={editingCompany}
        onSaved={fetchCompanies}
      />
    </div>
  );
}
