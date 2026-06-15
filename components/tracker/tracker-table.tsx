"use client";

import { ExternalLink, Pencil, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { MatchScoreBadge, StatusBadge } from "./status-badge";
import type { CompanyItem } from "./kanban-card";

interface TrackerTableProps {
  companies: CompanyItem[];
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onEdit: (company: CompanyItem) => void;
}

export function TrackerTable({ companies, onStatusChange, onDelete, onEdit }: TrackerTableProps) {
  if (companies.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        No companies yet. Add one manually or browse the discovery feed.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700 bg-slate-800/50">
            <th className="px-4 py-3 text-left font-medium text-slate-300">Company</th>
            <th className="px-4 py-3 text-left font-medium text-slate-300 hidden sm:table-cell">Role</th>
            <th className="px-4 py-3 text-left font-medium text-slate-300 hidden md:table-cell">Stage</th>
            <th className="px-4 py-3 text-left font-medium text-slate-300">Status</th>
            <th className="px-4 py-3 text-left font-medium text-slate-300">Match</th>
            <th className="px-4 py-3 text-right font-medium text-slate-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id} className="border-b border-slate-800 hover:bg-slate-800/30">
              <td className="px-4 py-3">
                <div>
                  <p className="font-medium">{company.name}</p>
                  <p className="text-xs text-slate-400 sm:hidden">{company.role}</p>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-300 hidden sm:table-cell">{company.role}</td>
              <td className="px-4 py-3 text-slate-400 hidden md:table-cell">{company.stage ?? "—"}</td>
              <td className="px-4 py-3">
                <Select value={company.status} onValueChange={(v) => onStatusChange(company.id, v)}>
                  <SelectTrigger className="w-[130px] h-8 border-slate-600">
                    <SelectValue>
                      <StatusBadge status={company.status} />
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {APPLICATION_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </td>
              <td className="px-4 py-3">
                <MatchScoreBadge score={company.matchScore} />
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                    <a href={company.applyUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                    <Link href={`/generate?companyId=${company.id}`}>
                      <Sparkles className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(company)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-400 hover:text-red-300"
                    onClick={() => onDelete(company.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
