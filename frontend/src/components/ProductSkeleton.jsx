export default function ProductSkeleton({ count = 1 }) {
  const items = Array.from({ length: count });

  if (count === 1) {
    return (
      <div className="card-premium animate-pulse p-3 sm:p-5 flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-sm">
        <div className="bg-gray-200 dark:bg-slate-800 rounded-xl h-48 w-full" />
        <div className="h-3 bg-gray-200 dark:bg-slate-800 rounded w-1/4 mt-3" />
        <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-3/4 mt-2" />
        <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-1/2 mt-2" />
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-full mt-4" />
      </div>
    );
  }

  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          className="card-premium animate-pulse p-3 sm:p-5 flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl sm:rounded-3xl shadow-sm"
        >
          <div className="bg-gray-200 dark:bg-slate-800 rounded-xl h-48 w-full" />
          <div className="h-3 bg-gray-200 dark:bg-slate-800 rounded w-1/4 mt-3" />
          <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-3/4 mt-2" />
          <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded w-1/2 mt-2" />
          <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-full mt-4" />
        </div>
      ))}
    </>
  );
}
