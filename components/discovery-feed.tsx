"use client";

import { ExternalLink, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { DISCOVERY_STARTUPS } from "@/lib/constants";

interface DiscoveryFeedProps {
  trackedNames: string[];
  onAdded: () => void;
}

export function DiscoveryFeed({ trackedNames, onAdded }: DiscoveryFeedProps) {
  const { toast } = useToast();

  const handleMarkInterested = async (startup: (typeof DISCOVERY_STARTUPS)[0]) => {
    if (trackedNames.includes(startup.name)) {
      toast({ title: "Already tracked", description: `${startup.name} is in your applications.` });
      return;
    }

    try {
      const res = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: startup.name,
          role: startup.role,
          stage: startup.stage,
          applyUrl: startup.applyUrl,
          status: "to_apply",
        }),
      });

      if (!res.ok) throw new Error("Failed to add company");
      toast({ title: "Added to tracker", description: `${startup.name} marked as interested.` });
      onAdded();
    } catch {
      toast({ title: "Error", description: "Could not add company.", variant: "destructive" });
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {DISCOVERY_STARTUPS.map((startup) => {
        const isTracked = trackedNames.includes(startup.name);
        return (
          <Card key={startup.name} className="border-slate-700 bg-slate-800/50">
            <CardHeader className="pb-2">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {startup.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-base">{startup.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {startup.ycBatch && (
                      <span className="text-violet-400 mr-2">{startup.ycBatch}</span>
                    )}
                    {startup.location}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-300">{startup.description}</p>
              <p className="text-xs text-slate-400">
                Role fit: <span className="text-slate-300">{startup.role}</span>
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild className="flex-1">
                  <a href={startup.applyUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Apply
                  </a>
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={isTracked}
                  onClick={() => handleMarkInterested(startup)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {isTracked ? "Tracked" : "Mark Interested"}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
