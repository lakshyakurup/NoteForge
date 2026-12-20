"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, Loader2 } from "lucide-react";

type Props = {
  onTextExtracted: (text: string, filename: string) => void;
};

const MAX_PDF_PAGES = 40;
const MAX_CHARS = 60_000;

export function FileUpload({ onTextExtracted }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [filename, setFilename] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setInfo(null);
    setLoading(true);
    setFilename(file.name);

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();

      if (ext === "txt" || ext === "md" || ext === "markdown") {
        let text = await file.text();
        if (text.length > MAX_CHARS) {
          text = text.slice(0, MAX_CHARS);
          setInfo(`Trimmed to first ${MAX_CHARS.toLocaleString()} characters (whole file was larger).`);
        }
        if (!text.trim()) throw new Error("File is empty.");
        onTextExtracted(text.trim(), file.name);
      } else if (ext === "pdf") {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;

        const pagesToRead = Math.min(pdf.numPages, MAX_PDF_PAGES);
        let fullText = "";

        for (let i = 1; i <= pagesToRead; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          // Preserve reading order better: group by approximate Y position
          const items = content.items
            .filter((item: any) => "str" in item && item.str)
            .map((item: any) => ({
              str: item.str as string,
              y: item.transform ? item.transform[5] : 0,
              x: item.transform ? item.transform[4] : 0,
            }));

          // Sort top-to-bottom, then left-to-right
          items.sort((a, b) => {
            const dy = b.y - a.y;
            if (Math.abs(dy) > 4) return dy;
            return a.x - b.x;
          });

          let pageText = "";
          let lastY: number | null = null;
          for (const it of items) {
            if (lastY !== null && Math.abs(lastY - it.y) > 6) {
              pageText += "\n";
            } else if (pageText && !pageText.endsWith(" ") && !pageText.endsWith("\n")) {
              pageText += " ";
            }
            pageText += it.str;
            lastY = it.y;
          }

          fullText += pageText.trim() + "\n\n";

          if (fullText.length >= MAX_CHARS) break;
        }

        fullText = fullText.trim();

        if (!fullText) {
          throw new Error(
            "Could not extract text from this PDF. It may be scanned/image-only — try a text-based PDF or paste notes."
          );
        }

        if (pdf.numPages > MAX_PDF_PAGES || fullText.length >= MAX_CHARS) {
          fullText = fullText.slice(0, MAX_CHARS);
          setInfo(
            `Textbook detected (${pdf.numPages} pages). Loaded first ~${pagesToRead} pages / ${MAX_CHARS.toLocaleString()} chars. Paste a specific chapter for better results.`
          );
        }

        onTextExtracted(fullText, file.name);
      } else {
        throw new Error("Supported formats: .txt, .md, .pdf");
      }
    } catch (err: any) {
      setError(err.message || "Failed to read file");
      setFilename(null);
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function clear() {
    setFilename(null);
    setError(null);
    setInfo(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.md,.markdown,.pdf"
          className="hidden"
          onChange={onChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {loading ? "Reading PDF…" : "Upload file"}
        </Button>
        <span className="text-xs text-muted-foreground">.txt · .md · .pdf</span>
        {filename && (
          <div className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-md">
            <FileText className="h-3 w-3" />
            <span className="max-w-[160px] truncate">{filename}</span>
            <button type="button" onClick={clear} className="ml-1 hover:text-destructive">
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      {info && <p className="text-xs text-amber-400/90">{info}</p>}
    </div>
  );
}
