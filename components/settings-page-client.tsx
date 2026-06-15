"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_RESUME, type ResumeContent } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";

export function SettingsPageClient() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiProvider, setAiProvider] = useState("openai");
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [hasOpenaiKey, setHasOpenaiKey] = useState(false);
  const [hasAnthropicKey, setHasAnthropicKey] = useState(false);
  const [resumeJson, setResumeJson] = useState("");
  const [resumeMode, setResumeMode] = useState<"form" | "json">("form");
  const [resume, setResume] = useState<ResumeContent>(DEFAULT_RESUME);

  useEffect(() => {
    Promise.all([fetch("/api/settings"), fetch("/api/resume")])
      .then(async ([settingsRes, resumeRes]) => {
        const settings = await settingsRes.json();
        const profile = await resumeRes.json();
        setAiProvider(settings.aiProvider ?? "openai");
        setHasOpenaiKey(settings.hasOpenaiKey);
        setHasAnthropicKey(settings.hasAnthropicKey);
        const content = profile.content as ResumeContent;
        setResume(content);
        setResumeJson(JSON.stringify(content, null, 2));
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const payload: Record<string, string> = { aiProvider };
      if (openaiKey) payload.openaiKey = openaiKey;
      if (anthropicKey) payload.anthropicKey = anthropicKey;

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      const data = await res.json();
      setHasOpenaiKey(data.hasOpenaiKey);
      setHasAnthropicKey(data.hasAnthropicKey);
      setOpenaiKey("");
      setAnthropicKey("");
      toast({ title: "Settings saved" });
    } catch {
      toast({ title: "Error", description: "Could not save settings.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveResume = async () => {
    setSaving(true);
    try {
      let content: ResumeContent;
      if (resumeMode === "json") {
        content = JSON.parse(resumeJson) as ResumeContent;
      } else {
        content = resume;
      }

      const res = await fetch("/api/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Save failed");
      setResume(content);
      setResumeJson(JSON.stringify(content, null, 2));
      toast({ title: "Resume saved", description: "Profile updated for AI generation." });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Invalid resume format",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-slate-400 py-12 text-center">Loading settings...</div>;
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-slate-400 mt-1">Configure API keys and your master resume profile</p>
      </div>

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle>AI Provider</CardTitle>
          <CardDescription>Choose OpenAI (gpt-4o) or Anthropic (claude-sonnet-4-6)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select value={aiProvider} onValueChange={setAiProvider}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI (gpt-4o)</SelectItem>
                <SelectItem value="anthropic">Anthropic (claude-sonnet-4-6)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="openaiKey">
              OpenAI API Key {hasOpenaiKey && <span className="text-emerald-400 text-xs">(configured)</span>}
            </Label>
            <Input
              id="openaiKey"
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder={hasOpenaiKey ? "••••••••••••" : "sk-..."}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="anthropicKey">
              Anthropic API Key {hasAnthropicKey && <span className="text-emerald-400 text-xs">(configured)</span>}
            </Label>
            <Input
              id="anthropicKey"
              type="password"
              value={anthropicKey}
              onChange={(e) => setAnthropicKey(e.target.value)}
              placeholder={hasAnthropicKey ? "••••••••••••" : "sk-ant-..."}
            />
          </div>
          <p className="text-xs text-slate-500">
            Keys are stored in the database. You can also set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env
          </p>
          <Button onClick={handleSaveSettings} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save API Settings
          </Button>
        </CardContent>
      </Card>

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle>Resume Profile</CardTitle>
          <CardDescription>Your master resume used for all AI generation calls</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={resumeMode === "form" ? "default" : "outline"}
              size="sm"
              onClick={() => setResumeMode("form")}
            >
              Form
            </Button>
            <Button
              variant={resumeMode === "json" ? "default" : "outline"}
              size="sm"
              onClick={() => setResumeMode("json")}
            >
              JSON
            </Button>
          </div>

          {resumeMode === "form" ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={resume.name}
                    onChange={(e) => setResume({ ...resume, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>College</Label>
                  <Input
                    value={resume.college}
                    onChange={(e) => setResume({ ...resume, college: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>CGPA</Label>
                <Input
                  value={resume.cgpa}
                  onChange={(e) => setResume({ ...resume, cgpa: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Experience Title</Label>
                <Input
                  value={resume.experience.title}
                  onChange={(e) =>
                    setResume({
                      ...resume,
                      experience: { ...resume.experience, title: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Experience Bullets (one per line)</Label>
                <Textarea
                  value={resume.experience.bullets.join("\n")}
                  onChange={(e) =>
                    setResume({
                      ...resume,
                      experience: {
                        ...resume.experience,
                        bullets: e.target.value.split("\n").filter(Boolean),
                      },
                    })
                  }
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Skills (comma-separated)</Label>
                <Input
                  value={resume.skills.join(", ")}
                  onChange={(e) =>
                    setResume({
                      ...resume,
                      skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Achievements (one per line)</Label>
                <Textarea
                  value={resume.achievements.join("\n")}
                  onChange={(e) =>
                    setResume({
                      ...resume,
                      achievements: e.target.value.split("\n").filter(Boolean),
                    })
                  }
                  rows={3}
                />
              </div>
            </div>
          ) : (
            <Textarea
              value={resumeJson}
              onChange={(e) => setResumeJson(e.target.value)}
              rows={16}
              className="font-mono text-xs"
            />
          )}

          <Button onClick={handleSaveResume} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Resume
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
