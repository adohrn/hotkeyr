import { useState, useEffect } from "react";
import { Binding, Action } from "../types";
import HotkeyCapture from "./HotkeyCapture";

interface Props {
  binding: Binding;
  onSave: (updated: Binding) => void;
  onDelete: (id: string) => void;
}

export default function BindingEditor({ binding, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState<Binding>(binding);

  useEffect(() => {
    setDraft(binding);
  }, [binding.id]);

  const setAction = (action: Action) => setDraft((d) => ({ ...d, action }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <form onSubmit={handleSave} className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
      <div className="flex items-start justify-between">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Edit Binding</h2>
        <button
          type="button"
          onClick={() => onDelete(binding.id)}
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>

      {/* Name */}
      <Field label="Name">
        <input
          type="text"
          value={draft.name}
          onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          placeholder="e.g. Open Terminal"
          className="input"
        />
      </Field>

      {/* Hotkey */}
      <Field label="Hotkey">
        <HotkeyCapture
          value={draft.hotkey}
          onChange={(h) => setDraft((d) => ({ ...d, hotkey: h }))}
        />
      </Field>

      {/* Enabled */}
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={draft.enabled}
          onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
          className="h-4 w-4 rounded border-gray-300 accent-blue-600"
        />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Enabled</span>
      </label>

      {/* Action type */}
      <Field label="Action type">
        <select
          value={draft.action.type}
          onChange={(e) => {
            const t = e.target.value as Action["type"];
            if (t === "shell") setAction({ type: "shell", windows: "", mac: "", common: "" });
            else if (t === "url") setAction({ type: "url", url: "" });
            else setAction({ type: "toggleWindow", pattern: "", useRegex: false });
          }}
          className="input"
        >
          <option value="shell">Shell command</option>
          <option value="url">Open URL</option>
          <option value="toggleWindow">Toggle window</option>
        </select>
      </Field>

      {/* Shell action fields */}
      {draft.action.type === "shell" && (
        <div className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Per-OS overrides take priority over Common. Leave blank to skip that platform.
          </p>
          <Field label="Common">
            <input
              type="text"
              value={draft.action.common ?? ""}
              onChange={(e) =>
                setAction({ ...draft.action, type: "shell", common: e.target.value } as Action)
              }
              placeholder="e.g. echo hello"
              className="input font-mono"
            />
          </Field>
          <Field label="Windows">
            <input
              type="text"
              value={draft.action.windows ?? ""}
              onChange={(e) =>
                setAction({ ...draft.action, type: "shell", windows: e.target.value } as Action)
              }
              placeholder="e.g. start notepad"
              className="input font-mono"
            />
          </Field>
          <Field label="macOS">
            <input
              type="text"
              value={draft.action.mac ?? ""}
              onChange={(e) =>
                setAction({ ...draft.action, type: "shell", mac: e.target.value } as Action)
              }
              placeholder="e.g. open -a TextEdit"
              className="input font-mono"
            />
          </Field>
        </div>
      )}

      {/* Toggle window action fields */}
      {draft.action.type === "toggleWindow" && (
        <div className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <Field label="Program name">
            <input
              type="text"
              value={draft.action.pattern}
              onChange={(e) =>
                setAction({
                  type: "toggleWindow",
                  pattern: e.target.value,
                  useRegex: draft.action.type === "toggleWindow" ? draft.action.useRegex : false,
                })
              }
              placeholder="e.g. notepad"
              className="input font-mono"
            />
          </Field>
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={draft.action.useRegex}
              onChange={(e) =>
                setAction({
                  type: "toggleWindow",
                  pattern: draft.action.type === "toggleWindow" ? draft.action.pattern : "",
                  useRegex: e.target.checked,
                })
              }
              className="h-4 w-4 rounded border-gray-300 accent-blue-600"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Use regex</span>
          </label>
        </div>
      )}

      {/* URL action field */}
      {draft.action.type === "url" && (
        <Field label="URL">
          <input
            type="url"
            value={draft.action.url}
            onChange={(e) => setAction({ type: "url", url: e.target.value })}
            placeholder="https://example.com"
            className="input"
          />
        </Field>
      )}

      <div className="mt-auto">
        <button
          type="submit"
          className="rounded bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Save
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</label>
      {children}
    </div>
  );
}
