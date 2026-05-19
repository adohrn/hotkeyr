import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Binding } from "./types";
import BindingList from "./components/BindingList";
import BindingEditor from "./components/BindingEditor";
import "./App.css";

function newBinding(): Binding {
  return {
    id: crypto.randomUUID(),
    name: "",
    hotkey: "",
    enabled: true,
    action: { type: "shell", windows: "", mac: "", common: "" },
  };
}

export default function App() {
  const [bindings, setBindings] = useState<Binding[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<Binding[]>("get_bindings")
      .then(setBindings)
      .catch((e) => setError(String(e)));
  }, []);

  const persist = async (updated: Binding[]) => {
    try {
      await invoke("save_bindings", { bindings: updated });
      setBindings(updated);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  };

  const handleAdd = () => {
    const b = newBinding();
    const updated = [...bindings, b];
    persist(updated);
    setSelectedId(b.id);
  };

  const handleSave = (updated: Binding) => {
    persist(bindings.map((b) => (b.id === updated.id ? updated : b)));
  };

  const handleDelete = (id: string) => {
    const updated = bindings.filter((b) => b.id !== id);
    persist(updated);
    setSelectedId(updated.length > 0 ? updated[updated.length - 1].id : null);
  };

  const selected = bindings.find((b) => b.id === selectedId) ?? null;

  return (
    <div className="flex h-screen flex-col bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* Titlebar */}
      <header className="flex items-center border-b border-gray-200 px-5 py-3 dark:border-gray-700">
        <h1 className="text-base font-bold tracking-tight">hotkeyr</h1>
      </header>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 px-5 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <BindingList
          bindings={bindings}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onAdd={handleAdd}
        />

        {selected ? (
          <BindingEditor
            key={selected.id}
            binding={selected}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
            {bindings.length === 0
              ? 'Click "+ Add" to create your first hotkey binding'
              : "Select a binding to edit it"}
          </div>
        )}
      </div>
    </div>
  );
}
