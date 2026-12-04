function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-(--code-bg) ${className}`} />;
}

function ChecklistSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h1>MCU WATCH LIST</h1>
        <Block className="mt-2 h-5 w-5 shrink-0" />
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="flex justify-between">
          <Block className="h-4 w-40" />
          <Block className="h-4 w-10" />
        </div>
        <Block className="h-2 w-full rounded-full" />
        <Block className="h-3 w-56" />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-(--border) p-4">
        <Block className="h-3 w-32" />
        <div className="flex flex-wrap gap-4 sm:gap-6">
          {[0, 1].map((key) => (
            <div key={key} className="flex items-center gap-3">
              <Block className="h-16 w-11 shrink-0" />
              <div className="flex flex-col gap-2">
                <Block className="h-3 w-24" />
                <Block className="h-4 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Block className="h-7 w-28 rounded-full" />
        <Block className="h-7 w-20 rounded-full" />
        <Block className="h-7 w-16 rounded-full" />
      </div>

      <ul className="flex flex-col">
        {Array.from({ length: 6 }, (_, index) => (
          <li
            key={index}
            className="flex items-center gap-3 border-b border-(--border) py-3"
          >
            <Block className="h-16 w-11 shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Block className="h-4 w-3/4" />
              <Block className="h-3 w-1/2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ChecklistSkeleton;
