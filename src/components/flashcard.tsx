"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  front: string;
  back: string;
  /** When provided, shows Again / Hard / Good / Easy after flip */
  onRate?: (quality: 0 | 1 | 2 | 3) => void;
  showControls?: boolean;
};

export function Flashcard({ front, back, onRate, showControls = true }: Props) {
  const [flipped, setFlipped] = useState(false);

  function flip() {
    setFlipped((f) => !f);
  }

  function rate(q: 0 | 1 | 2 | 3) {
    onRate?.(q);
    setFlipped(false);
  }

  return (
    <div className="space-y-3">
      <div className="flashcard-scene h-44">
        <div
          className={cn("flashcard", flipped && "flipped")}
          onClick={flip}
          role="button"
          tabIndex={0}
          aria-label={flipped ? "Show front" : "Show back"}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
        >
          <div className="flashcard-face flashcard-front border bg-card text-card-foreground shadow-sm">
            <p className="text-sm font-medium leading-snug px-2">{front}</p>
          </div>
          <div className="flashcard-face flashcard-back border bg-indigo-600 text-white shadow-sm">
            <p className="text-sm leading-snug px-2">{back}</p>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground text-center">
        click / space / enter to flip
      </p>

      {showControls && flipped && onRate && (
        <div className="grid grid-cols-4 gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-red-500 border-red-500/40 hover:bg-red-500/10"
            onClick={() => rate(0)}
          >
            Again
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-amber-500 border-amber-500/40 hover:bg-amber-500/10"
            onClick={() => rate(1)}
          >
            Hard
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-emerald-500 border-emerald-500/40 hover:bg-emerald-500/10"
            onClick={() => rate(2)}
          >
            Good
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-indigo-400 border-indigo-500/40 hover:bg-indigo-500/10"
            onClick={() => rate(3)}
          >
            Easy
          </Button>
        </div>
      )}
    </div>
  );
}
