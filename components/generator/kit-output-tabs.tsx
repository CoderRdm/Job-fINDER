"use client";

import { useState } from "react";
import { Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copyToClipboard } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { MatchScoreBadge } from "@/components/tracker/status-badge";
import type { GeneratedKit } from "@/lib/constants";

interface KitOutputTabsProps {
  kit: GeneratedKit;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleCopy = async () => {
    setLoading(true);
    const ok = await copyToClipboard(text);
    setLoading(false);
    toast({
      title: ok ? "Copied!" : "Copy failed",
      description: ok ? `${label} copied to clipboard` : "Please copy manually",
      variant: ok ? "default" : "destructive",
    });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy} disabled={loading}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
      Copy
    </Button>
  );
}

export function KitOutputTabs({ kit }: KitOutputTabsProps) {
  const bulletsText = kit.resume_bullets.map((b) => `• ${b}`).join("\n");
  const emailText = `Subject: ${kit.cold_email.subject}\n\n${kit.cold_email.body}`;

  return (
    <div className="space-y-4">
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-3">
            Match Score
            <MatchScoreBadge score={kit.match_score.score} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-300">{kit.match_score.reasoning}</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="bullets" className="w-full">
        <TabsList>
          <TabsTrigger value="bullets">Resume Bullets</TabsTrigger>
          <TabsTrigger value="email">Cold Email</TabsTrigger>
          <TabsTrigger value="why">Why Us</TabsTrigger>
          <TabsTrigger value="cover">Cover Letter</TabsTrigger>
        </TabsList>

        <TabsContent value="bullets" className="space-y-3">
          <div className="flex justify-end">
            <CopyButton text={bulletsText} label="Resume bullets" />
          </div>
          <ul className="space-y-2 text-sm text-slate-300">
            {kit.resume_bullets.map((bullet, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-slate-500">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="email" className="space-y-3">
          <div className="flex justify-end">
            <CopyButton text={emailText} label="Cold email" />
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-4 text-sm space-y-3">
            <p>
              <span className="text-slate-400">Subject: </span>
              {kit.cold_email.subject}
            </p>
            <p className="whitespace-pre-wrap text-slate-300">{kit.cold_email.body}</p>
          </div>
        </TabsContent>

        <TabsContent value="why" className="space-y-3">
          <div className="flex justify-end">
            <CopyButton text={kit.why_us} label="Why us" />
          </div>
          <p className="text-sm text-slate-300 whitespace-pre-wrap">{kit.why_us}</p>
        </TabsContent>

        <TabsContent value="cover" className="space-y-3">
          <div className="flex justify-end">
            <CopyButton text={kit.cover_letter} label="Cover letter" />
          </div>
          <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{kit.cover_letter}</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
