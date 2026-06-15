"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { KitOutputTabs } from "./kit-output-tabs";
import type { GeneratedKit } from "@/lib/constants";

interface KitGeneratorFormProps {
  initialCompanyId?: string;
  initialName?: string;
  initialRole?: string;
  initialJd?: string;
  initialBlurb?: string;
  initialKit?: GeneratedKit | null;
  companies?: { id: string; name: string; role: string }[];
}

export function KitGeneratorForm({
  initialCompanyId,
  initialName = "",
  initialRole = "",
  initialJd = "",
  initialBlurb = "",
  initialKit = null,
  companies = [],
}: KitGeneratorFormProps) {
  const { toast } = useToast();
  const [companyId, setCompanyId] = useState(initialCompanyId ?? "");
  const [companyName, setCompanyName] = useState(initialName);
  const [role, setRole] = useState(initialRole);
  const [jd, setJd] = useState(initialJd);
  const [companyBlurb, setCompanyBlurb] = useState(initialBlurb);
  const [kit, setKit] = useState<GeneratedKit | null>(initialKit);
  const [loading, setLoading] = useState(false);

  const handleCompanySelect = (id: string) => {
    setCompanyId(id);
    const company = companies.find((c) => c.id === id);
    if (company) {
      setCompanyName(company.name);
      setRole(company.role);
    }
  };

  const handleGenerate = async () => {
    if (!companyName || !role || !jd.trim()) {
      toast({
        title: "Missing fields",
        description: "Company name, role, and job description are required.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: companyId || undefined,
          companyName,
          role,
          jd,
          companyBlurb,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");

      setKit(data.kit);
      toast({ title: "Kit generated!", description: "Application materials saved to database." });
    } catch (err) {
      toast({
        title: "Generation failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle>Generate Application Kit</CardTitle>
          <CardDescription>
            Paste the job description and AI will tailor resume bullets, cold email, cover letter, and more.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {companies.length > 0 && (
            <div className="space-y-2">
              <Label>Select from tracker (optional)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={companyId}
                onChange={(e) => handleCompanySelect(e.target.value)}
              >
                <option value="">— New company —</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.role}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Flagright"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Software Engineer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="blurb">Company Blurb (optional)</Label>
            <Textarea
              id="blurb"
              value={companyBlurb}
              onChange={(e) => setCompanyBlurb(e.target.value)}
              placeholder="Brief description of what the company does..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jd">Job Description</Label>
            <Textarea
              id="jd"
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={8}
            />
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Kit
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {kit && <KitOutputTabs kit={kit} />}
    </div>
  );
}
