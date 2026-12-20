"use client";

import { useEffect, useState } from "react";
import { Flashcard } from "@/components/flashcard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDueCards,
  reviewCard,
  srsStats,
  upsertCards,
  type CardState,
} from "@/lib/srs";
import { Layers, RefreshCw } from "lucide-react";

type Props = {
  seedCards?: { front: string; back: string }[];
};

export function SrsDeck({ seedCards }: Props) {
  const [due, setDue] = useState<CardState[]>([]);
  const [stats, setStats] = useState({ total: 0, due: 0, learned: 0 });
  const [index, setIndex] = useState(0);

  function reload() {
    if (seedCards?.length) upsertCards(seedCards);
    setDue(getDueCards(30));
    setStats(srsStats());
    setIndex(0);
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedCards]);

  function handleRate(quality: 0 | 1 | 2 | 3) {
    const card = due[index];
    if (!card) return;
    reviewCard(card.id, quality);
    if (index < due.length - 1) {
      setIndex((i) => i + 1);
    } else {
      // finished this batch
      setDue(getDueCards(30));
      setStats(srsStats());
      setIndex(0);
    }
  }

  const current = due[index];

  return (
    <Card className="glass">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Layers className="h-5 w-5 text-indigo-400" />
            Spaced Repetition
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={reload} className="gap-1">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {stats.due} due · {stats.learned} learned · {stats.total} total cards
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {!current ? (
          <div className="text-center py-8 text-sm text-muted-foreground space-y-3">
            <p>No cards due right now. Generate a Revision Pack or come back later.</p>
            {seedCards && seedCards.length > 0 && (
              <Button size="sm" onClick={reload}>
                Load {seedCards.length} cards from this pack
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Card {index + 1} / {due.length}
            </p>
            <Flashcard
              front={current.front}
              back={current.back}
              onRate={handleRate}
              showControls
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
