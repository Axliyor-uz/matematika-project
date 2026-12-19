/** Placeholder while a teacher page reads its URL. */
export function TeacherSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="flex items-start gap-5">
        <div className="size-14 animate-pulse rounded-2xl bg-sunken" />
        <div className="flex-1 space-y-3 pt-1">
          <div className="h-8 w-1/3 animate-pulse rounded-lg bg-sunken" />
          <div className="h-4 w-2/3 animate-pulse rounded-lg bg-sunken" />
        </div>
      </div>
      <div className="h-72 animate-pulse rounded-[1.5rem] bg-sunken" />
    </div>
  );
}
