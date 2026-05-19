import { Binding } from "../types";

interface Props {
  bindings: Binding[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export default function BindingList({ bindings, selectedId, onSelect, onAdd }: Props) {
  return (
    <aside className="flex w-56 flex-col border-r border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">Bindings</span>
        <button
          onClick={onAdd}
          className="rounded bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          + Add
        </button>
      </div>
      <ul className="flex-1 overflow-y-auto py-1">
        {bindings.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-gray-400">
            No bindings yet
          </li>
        )}
        {bindings.map((b) => (
          <li key={b.id}>
            <button
              onClick={() => onSelect(b.id)}
              className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                selectedId === b.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                    b.enabled ? "bg-green-400" : "bg-gray-300 dark:bg-gray-600"
                  }`}
                />
                <span className="truncate font-medium">{b.name || "Untitled"}</span>
              </div>
              {b.hotkey && (
                <div
                  className={`mt-0.5 pl-4 font-mono text-xs ${
                    selectedId === b.id ? "text-blue-200" : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {b.hotkey}
                </div>
              )}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
