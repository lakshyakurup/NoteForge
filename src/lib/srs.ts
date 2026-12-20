/**
 * Lightweight Spaced Repetition System (SRS) for NoteForge flashcards.
 * Uses a simplified SM-2 inspired algorithm stored in localStorage.
 */

export type CardState = {
  id: string; // hash of front+back
  front: string;
  back: string;
  ease: number; // 1.3 – 2.5+
  interval: number; // days
  repetitions: number;
  nextReview: string; // ISO date
  lastResult?: "again" | "hard" | "good" | "easy";
};

const STORAGE_KEY = "noteforge_srs";

function hashCard(front: string, back: string): string {
  return btoa(unescape(encodeURIComponent(front + "|" + back))).slice(0, 24);
}

export function getAllCards(): CardState[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCards(cards: CardState[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

export function upsertCards(flashcards: { front: string; back: string }[]) {
  const existing = getAllCards();
  const map = new Map(existing.map((c) => [c.id, c]));

  for (const fc of flashcards) {
    const id = hashCard(fc.front, fc.back);
    if (!map.has(id)) {
      map.set(id, {
        id,
        front: fc.front,
        back: fc.back,
        ease: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: new Date().toISOString(),
      });
    }
  }

  const updated = Array.from(map.values());
  saveCards(updated);
  return updated;
}

export function getDueCards(limit = 20): CardState[] {
  const now = Date.now();
  return getAllCards()
    .filter((c) => new Date(c.nextReview).getTime() <= now)
    .sort((a, b) => new Date(a.nextReview).getTime() - new Date(b.nextReview).getTime())
    .slice(0, limit);
}

/**
 * Quality: 0=again, 1=hard, 2=good, 3=easy
 */
export function reviewCard(id: string, quality: 0 | 1 | 2 | 3): CardState | null {
  const cards = getAllCards();
  const idx = cards.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const card = { ...cards[idx] };
  const resultMap = ["again", "hard", "good", "easy"] as const;
  card.lastResult = resultMap[quality];

  if (quality === 0) {
    card.repetitions = 0;
    card.interval = 0;
    card.ease = Math.max(1.3, card.ease - 0.2);
  } else {
    if (card.repetitions === 0) {
      card.interval = 1;
    } else if (card.repetitions === 1) {
      card.interval = quality === 1 ? 2 : 3;
    } else {
      card.interval = Math.round(card.interval * card.ease);
    }
    card.repetitions += 1;
    if (quality === 1) card.ease = Math.max(1.3, card.ease - 0.15);
    if (quality === 3) card.ease = Math.min(3.0, card.ease + 0.15);
  }

  const next = new Date();
  next.setDate(next.getDate() + Math.max(0, card.interval));
  card.nextReview = next.toISOString();

  cards[idx] = card;
  saveCards(cards);
  return card;
}

export function srsStats() {
  const cards = getAllCards();
  const due = getDueCards(9999).length;
  return {
    total: cards.length,
    due,
    learned: cards.filter((c) => c.repetitions >= 2).length,
  };
}
