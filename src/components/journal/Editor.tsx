"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Pencil, Check, Loader2 } from "lucide-react";
import { Textarea, Input } from "@/components/ui/Input";
import { MoodPicker } from "./MoodPicker";
import type { JournalFields } from "@/lib/data/journal";
import { renderMarkdown, wordCount } from "@/lib/utils/markdown";
import { cn } from "@/lib/utils/cn";

const EMPTY: JournalFields = {
  focus_question: "",
  journal_body: "",
  mood: null,
  gratitude: "",
  reflection: "",
};

export function Editor({
  dateKey,
  initial,
  onSave,
}: {
  dateKey: string;
  initial: JournalFields | null;
  onSave: (fields: JournalFields) => Promise<void>;
}) {
  const [fields, setFields] = useState<JournalFields>(initial ?? EMPTY);
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const skipNext = useRef(true);

  // Reset when switching day / loading a fresh entry.
  useEffect(() => {
    setFields(initial ?? EMPTY);
    skipNext.current = true;
    setStatus("idle");
  }, [dateKey, initial]);

  // Debounced auto-save (2s).
  useEffect(() => {
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      await onSave(fields);
      setStatus("saved");
    }, 2000);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields]);

  const set = <K extends keyof JournalFields>(key: K, val: JournalFields[K]) =>
    setFields((f) => ({ ...f, [key]: val }));

  return (
    <div className="flex flex-col gap-5">
      {/* Focus question */}
      <div>
        <label className="text-sm font-medium block mb-1.5">
          Apa 1 hal terpenting hari ini?
        </label>
        <Input
          value={fields.focus_question}
          onChange={(e) => set("focus_question", e.target.value)}
          placeholder="Prioritas utamamu…"
        />
      </div>

      {/* Mood */}
      <div>
        <label className="text-sm font-medium block mb-1.5">Mood</label>
        <MoodPicker value={fields.mood} onChange={(m) => set("mood", m)} />
      </div>

      {/* Body */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium">Jurnal</label>
          <div className="flex items-center gap-3">
            <span className="text-xs muted num">{wordCount(fields.journal_body)} kata</span>
            <button
              type="button"
              onClick={() => setPreview((p) => !p)}
              className="flex items-center gap-1 text-xs muted hover:text-slate-200"
            >
              {preview ? <Pencil size={13} /> : <Eye size={13} />}
              {preview ? "Edit" : "Preview"}
            </button>
          </div>
        </div>
        {preview ? (
          <div
            className="surface-inset min-h-[200px] p-3 prose-journal text-sm"
            dangerouslySetInnerHTML={{
              __html:
                renderMarkdown(fields.journal_body) ||
                '<p class="muted">Tidak ada isi.</p>',
            }}
          />
        ) : (
          <Textarea
            value={fields.journal_body}
            onChange={(e) => set("journal_body", e.target.value)}
            placeholder="Tulis bebas… Markdown didukung (# heading, **tebal**, - list)."
            rows={9}
          />
        )}
      </div>

      {/* Gratitude + reflection */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1.5">
            1 hal yang disyukuri
          </label>
          <Textarea
            value={fields.gratitude}
            onChange={(e) => set("gratitude", e.target.value)}
            rows={3}
          />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1.5">
            Apa yang bisa ditingkatkan besok?
          </label>
          <Textarea
            value={fields.reflection}
            onChange={(e) => set("reflection", e.target.value)}
            rows={3}
          />
        </div>
      </div>

      {/* Save status */}
      <div
        className={cn(
          "flex items-center gap-1.5 text-xs",
          status === "saved" ? "text-success" : "muted"
        )}
      >
        {status === "saving" && (
          <>
            <Loader2 size={13} className="animate-spin" /> Menyimpan…
          </>
        )}
        {status === "saved" && (
          <>
            <Check size={13} /> Tersimpan
          </>
        )}
        {status === "idle" && <span>Auto-save aktif</span>}
      </div>
    </div>
  );
}
