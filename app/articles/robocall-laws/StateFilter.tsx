"use client";

/** Hides table rows that don't match. The full table is in the page for readers and search engines. */
export default function StateFilter() {
  return (
    <div className="art-filter">
      <label htmlFor="state-q">Find your state</label>
      <input
        id="state-q"
        type="search"
        placeholder="Type a state name"
        onChange={(e) => {
          const q = e.target.value.trim().toLowerCase();
          document.querySelectorAll<HTMLElement>("[data-state]").forEach((row) => {
            row.hidden = !row.dataset.state!.startsWith(q);
          });
        }}
      />
    </div>
  );
}
