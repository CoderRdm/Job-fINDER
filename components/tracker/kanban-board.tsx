"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useMemo, useState, type ReactNode } from "react";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { KanbanCard, type CompanyItem } from "./kanban-card";

interface KanbanBoardProps {
  companies: CompanyItem[];
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

function KanbanColumn({
  status,
  label,
  count,
  children,
}: {
  status: string;
  label: string;
  count: number;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex-shrink-0 w-72 rounded-lg bg-slate-800/50 border transition-colors ${
        isOver ? "border-violet-500/50 bg-slate-800/80" : "border-slate-700"
      }`}
    >
      <div className="p-3 border-b border-slate-700 flex items-center justify-between">
        <h3 className="font-medium text-sm">{label}</h3>
        <span className="text-xs text-slate-400">{count}</span>
      </div>
      {children}
    </div>
  );
}

export function KanbanBoard({ companies, onStatusChange, onDelete }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const columns = useMemo(() => {
    return APPLICATION_STATUSES.map((status) => ({
      ...status,
      items: companies.filter((c) => c.status === status.value),
    }));
  }, [companies]);

  const activeCompany = companies.find((c) => c.id === activeId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const companyId = active.id as string;
    const overId = over.id as string;

    const statusColumn = APPLICATION_STATUSES.find((s) => s.value === overId);
    if (statusColumn) {
      onStatusChange(companyId, statusColumn.value);
      return;
    }

    const overCompany = companies.find((c) => c.id === overId);
    if (overCompany) {
      onStatusChange(companyId, overCompany.status);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.value}
            status={column.value}
            label={column.label}
            count={column.items.length}
          >
            <SortableContext
              items={column.items.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
              id={column.value}
            >
              <div className="p-2 space-y-2 min-h-[200px]">
                {column.items.map((company) => (
                  <KanbanCard key={company.id} company={company} onDelete={onDelete} />
                ))}
              </div>
            </SortableContext>
          </KanbanColumn>
        ))}
      </div>
      <DragOverlay>
        {activeCompany ? (
          <div className="rounded-lg border border-slate-600 bg-slate-800 p-3 shadow-lg opacity-90 w-72">
            <p className="font-medium text-sm">{activeCompany.name}</p>
            <p className="text-xs text-slate-400">{activeCompany.role}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
