"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface BulkImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void;
}

const JSON_EXAMPLE = `[
  {
    "name": "Flagright",
    "role": "Software Engineer",
    "stage": "AI AML compliance",
    "applyUrl": "https://www.workatastartup.com/companies/flagright",
    "status": "to_apply"
  }
]`;

const CSV_EXAMPLE = `name,role,stage,applyUrl,status
Flagright,Software Engineer,AI AML compliance,https://www.workatastartup.com/companies/flagright,to_apply`;

function parseCSV(text: string) {
  const lines = text.trim().split("\n");
  if (lines.length < 2) throw new Error("CSV must have header and at least one row");
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = values[i] ?? "";
    });
    return obj;
  });
}

export function BulkImportDialog({ open, onOpenChange, onImported }: BulkImportDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [csvText, setCsvText] = useState("");

  const handleImport = async (companies: Array<Record<string, string>>) => {
    setLoading(true);
    try {
      const normalized = companies.map((c) => ({
        name: c.name,
        role: c.role,
        stage: c.stage,
        applyUrl: c.applyUrl,
        status: c.status || "to_apply",
      }));

      const res = await fetch("/api/companies/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companies: normalized }),
      });

      if (!res.ok) throw new Error("Import failed");
      const data = await res.json();
      toast({ title: "Imported", description: `${data.count} companies added.` });
      onOpenChange(false);
      onImported();
    } catch (err) {
      toast({
        title: "Import failed",
        description: err instanceof Error ? err.message : "Invalid format",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJsonImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) throw new Error("JSON must be an array");
      handleImport(parsed);
    } catch (err) {
      toast({
        title: "Invalid JSON",
        description: err instanceof Error ? err.message : "Parse error",
        variant: "destructive",
      });
    }
  };

  const handleCsvImport = () => {
    try {
      const parsed = parseCSV(csvText);
      handleImport(parsed);
    } catch (err) {
      toast({
        title: "Invalid CSV",
        description: err instanceof Error ? err.message : "Parse error",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Bulk Import</DialogTitle>
          <DialogDescription>Import companies from JSON or CSV format.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="json">
          <TabsList>
            <TabsTrigger value="json">JSON</TabsTrigger>
            <TabsTrigger value="csv">CSV</TabsTrigger>
          </TabsList>
          <TabsContent value="json" className="space-y-3">
            <div className="space-y-2">
              <Label>Paste JSON array</Label>
              <Textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder={JSON_EXAMPLE}
                rows={8}
                className="font-mono text-xs"
              />
            </div>
            <Button onClick={handleJsonImport} disabled={loading || !jsonText.trim()}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Import JSON
            </Button>
          </TabsContent>
          <TabsContent value="csv" className="space-y-3">
            <div className="space-y-2">
              <Label>Paste CSV (name,role,stage,applyUrl,status)</Label>
              <Textarea
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={CSV_EXAMPLE}
                rows={8}
                className="font-mono text-xs"
              />
            </div>
            <Button onClick={handleCsvImport} disabled={loading || !csvText.trim()}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Import CSV
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
