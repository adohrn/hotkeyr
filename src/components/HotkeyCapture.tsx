import { useEffect, useRef, useState } from "react";

interface Props {
  value: string;
  onChange: (shortcut: string) => void;
}

const MODIFIER_KEYS = new Set(["Control", "Meta", "Alt", "Shift"]);

function codeToKey(code: string): string | null {
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (/^F\d+$/.test(code)) return code;
  const map: Record<string, string> = {
    Space: "Space",
    Enter: "Return",
    Backspace: "Backspace",
    Tab: "Tab",
    Delete: "Delete",
    Insert: "Insert",
    Home: "Home",
    End: "End",
    PageUp: "PageUp",
    PageDown: "PageDown",
    ArrowUp: "Up",
    ArrowDown: "Down",
    ArrowLeft: "Left",
    ArrowRight: "Right",
    Minus: "Minus",
    Equal: "Equal",
    BracketLeft: "BracketLeft",
    BracketRight: "BracketRight",
    Semicolon: "Semicolon",
    Quote: "Quote",
    Comma: "Comma",
    Period: "Period",
    Slash: "Slash",
    Backslash: "Backslash",
  };
  return map[code] ?? null;
}

export default function HotkeyCapture({ value, onChange }: Props) {
  const [capturing, setCapturing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!capturing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (MODIFIER_KEYS.has(e.key)) return;

      if (e.key === "Escape") {
        setCapturing(false);
        return;
      }

      const mods: string[] = [];
      if (e.ctrlKey) mods.push("Control");
      if (e.metaKey) mods.push("Super");
      if (e.altKey) mods.push("Alt");
      if (e.shiftKey) mods.push("Shift");

      const key = codeToKey(e.code);
      if (!key) return;

      onChange([...mods, key].join("+"));
      setCapturing(false);
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [capturing, onChange]);

  useEffect(() => {
    if (capturing) ref.current?.focus();
  }, [capturing]);

  return (
    <div className="flex items-center gap-2">
      <div
        ref={ref}
        tabIndex={-1}
        className={`flex-1 rounded border px-3 py-1.5 font-mono text-sm outline-none ${
          capturing
            ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            : "border-gray-300 bg-gray-50 text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        }`}
      >
        {capturing ? "Press your shortcut… (Esc to cancel)" : value || "—"}
      </div>
      <button
        type="button"
        onClick={() => setCapturing((c) => !c)}
        className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
      >
        {capturing ? "Cancel" : "Capture"}
      </button>
      {value && !capturing && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 dark:border-gray-600 dark:hover:bg-red-950"
        >
          Clear
        </button>
      )}
    </div>
  );
}
