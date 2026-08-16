import { Search, LoaderCircle } from "lucide-react";

export default function SearchBar({
  value,
  setValue,
  results,
  loading,
  onSubmit,
  onSelect,
}) {
  return (
    <div className="search-wrap">
      <form className="search" onSubmit={onSubmit}>
        <Search size={20} />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search city..."
          aria-label="Search city"
        />
        {loading && <LoaderCircle className="spin" size={20} />}
      </form>

      {results.length > 0 && (
        <div className="search-results">
          {results.map((item, index) => (
            <button
              key={`${item.latitude}-${item.longitude}-${index}`}
              className="result"
              onClick={() => onSelect(item)}
            >
              <strong>{item.name}</strong>
              <span>
                {[item.admin1, item.country].filter(Boolean).join(", ")}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
