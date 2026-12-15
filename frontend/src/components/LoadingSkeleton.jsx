export default function LoadingSkeleton({ lines = 3 }) {
  return (
    <div className="bg-surface-container border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
      <div className="h-5 w-48 rounded bg-surface-container-high animate-pulse" />
      <div className="flex gap-2">
        <div className="h-8 w-20 rounded bg-surface-container-high animate-pulse" />
        <div className="h-8 w-24 rounded bg-surface-container-high animate-pulse" />
        <div className="h-8 w-28 rounded bg-surface-container-high animate-pulse" />
      </div>
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className="h-12 w-full rounded bg-surface-container-high animate-pulse" />
      ))}
    </div>
  );
}
