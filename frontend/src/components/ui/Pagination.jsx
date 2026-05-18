export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="flex items-center justify-end gap-3">
      <button
        className="rounded-md border border-app-border px-3 py-1 text-sm disabled:opacity-50"
        disabled={prevDisabled}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-sm text-app-muted">Page {page} of {totalPages}</span>
      <button
        className="rounded-md border border-app-border px-3 py-1 text-sm disabled:opacity-50"
        disabled={nextDisabled}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
