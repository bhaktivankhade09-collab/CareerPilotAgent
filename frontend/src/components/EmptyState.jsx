export default function EmptyState({ icon, title, description, action, secondaryAction }) {
  return (
    <div className="flex-1 p-gutter-lg md:p-gutter-xl max-w-[900px] w-full mx-auto flex flex-col items-center justify-center text-center gap-gutter-lg">
      <div className="w-14 h-14 rounded-lg bg-surface-container border border-outline flex items-center justify-center text-primary">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-gutter-xs max-w-md">
        <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
        <p className="font-body text-body-md text-on-surface-variant">{description}</p>
      </div>
      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
