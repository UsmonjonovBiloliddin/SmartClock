interface Props {
  filter: "all" | "active" | "completed" | "failed" | "paused";
  setFilter: (v: "all" | "active" | "completed" | "failed" | "paused") => void;
}

export function TrialFilters({ filter, setFilter }: Props) {
  return (
    <select
      value={filter}
      onChange={(e) => setFilter(e.target.value as Props["filter"])}
      className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2"
    >
      <option className="dark:bg-gray-800 cursor-pointer" value="all">Hammasi</option>
      <option className="dark:bg-gray-800 cursor-pointer" value="completed">Bajarilgan</option>
      <option className="dark:bg-gray-800 cursor-pointer" value="failed">Bajarilmagan</option>
      <option className="dark:bg-gray-800 cursor-pointer" value="active">Faol</option>
      <option className="dark:bg-gray-800 cursor-pointer" value="paused">To‘xtatilgan</option>
    </select>
  );
}
