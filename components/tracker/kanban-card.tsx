"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MatchScoreBadge, StatusBadge } from "./status-badge";

export interface CompanyItem {
  id: string;
  name: string;
  role: string;
  stage: string | null;
  applyUrl: string;
  status: string;
  matchScore: number | null;
}

interface KanbanCardProps {
  company: CompanyItem;
  onDelete: (id: string) => void;
}

export function KanbanCard({ company, onDelete }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: company.id,
    data: { company, status: company.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-slate-700 bg-slate-800/80 p-3 shadow-sm cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm truncate">{company.name}</p>
          <p className="text-xs text-slate-400 truncate">{company.role}</p>
          {company.stage && (
            <p className="text-xs text-slate-500 mt-1 truncate">{company.stage}</p>
          )}
        </div>
        <MatchScoreBadge score={company.matchScore} />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <StatusBadge status={company.status} />
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
            <a href={company.applyUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
            <Link href={`/generate?companyId=${company.id}`}>
              <Sparkles className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-red-400 hover:text-red-300"
            onClick={() => onDelete(company.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
