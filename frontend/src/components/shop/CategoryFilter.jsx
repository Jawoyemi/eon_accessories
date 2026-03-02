const CategoryFilter = ({ categories = [], selected, onSelect }) => (
  <div className="flex flex-wrap gap-2 mb-5">
    {categories.map(cat => (
      <button
        key={cat}
        className={`btn-wine-outline px-3 ${selected === cat ? 'bg-wine-700 text-white' : ''}`}
        // Ensure onSelect is called only if it exists and is a function
        onClick={() => typeof onSelect === "function" && onSelect(cat)}
      >
        {cat}
      </button>
    ))}
  </div>
);

export default CategoryFilter;

