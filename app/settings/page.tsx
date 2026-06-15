"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_RESUME, type ResumeContent } from "@/lib/constants";

export default function SettingsPage() {
  const { toast } = useToast();
  const [aiProvider, setAiProvider] = useState("openai");
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [hasOpenaiKey, setHasOpenaiKey] = useState(false);
  const [hasAnthropicKey, setHasAnthropicKey] = useState(false);
  const [resumeJson, setResumeJson] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingResume, setSavingResume] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        setAiProvider(data.aiProvider ?? "openai");
        setHasOpenaiKey(data.hasOpenaiKey);
        setHasAnthropicKey(data.hasAnthropicKey);
      });

    fetch("/api/resume")
      .then((r) => r.json())
      .then((data) => {
        setResumeJson(JSON.stringify(data.content ?? DEFAULT_RESUME, null, 2));
      });
  }, []);

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const body: Record<string, string> = { aiProvider };
      if (openaiKey) body.openaiKey = openaiKey;
      if (anthropicKey) body.anthropicKey = anthropicKey;

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error();
      const data = await res.json();
      setHasOpenaiKey(data.hasOpenaiKey);
      setHasAnthropicKey(data.hasAnthropicKey);
      setOpenaiKey("");
      setAnthropicKey("");
      toast({ title: "Settings saved" });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveResume = async () => {
    setSavingResume(true);
    try {
      const content = JSON.parse(resumeJson) as ResumeContent;
      const res = await fetch("/api/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Resume profile saved" });
    } catch {
      toast({
        title: "Invalid JSON",
        description: "Check your resume profile format.",
        variant: "destructive",
      });
    } finally {
      setSavingResume(false);
    }
  };

  const handleResetResume = () => {
    setResumeJson(JSON.stringify(DEFAULT_RESUME, null, 2));
    toast({ title: "Reset to default resume" });
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-slate-400 mt-1">Configure AI provider, API keys, and your master resume profile.</p>
      </div>

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle>AI Provider</CardTitle>
          <CardDescription>
            Choose OpenAI (gpt-4o) or Anthropic (claude-sonnet-4-6). Keys are stored in your database.
          </CardDescription>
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
              placeholder={hasOpenaiKey ? "••••••••••••••••" : "sk-..."}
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
              placeholder={hasAnthropicKey ? "••••••••••••••••" : "sk-ant-..."}
            />
          </div>

          <p className="text-xs text-slate-500">
            You can also set OPENAI_API_KEY and ANTHROPIC_API_KEY in your .env file.
          </p>

          <Button onClick={handleSaveSettings} disabled={savingSettings}>
            <Save className="h-4 w-4" />
            {savingSettings ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle>Resume Profile</CardTitle>
          <CardDescription>
            Your master resume context used for all AI generation. Edit as JSON.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={resumeJson}
            onChange={(e) => setResumeJson(e.target.value)}
            rows={20}
            className="font-mono text-xs"
          />
          <div className="flex gap-2">
            <Button onClick={handleSaveResume} disabled={savingResume}>
              <Save className="h-4 w-4" />
              {savingResume ? "Saving..." : "Save Resume"}
            </Button>
            <Button variant="outline" onClick={handleResetResume}>
              Reset to Default
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
