export default function Modal({ open, onClose, titleId, maxWidth = 'max-w-md', borderClass = 'border-outline', children }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg no-print">
      <div className="fixed inset-0 bg-surface/80" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full ${maxWidth} bg-surface-container border ${borderClass} rounded-lg p-gutter-xl flex flex-col gap-gutter-md z-10`}
      >
        {children}
      </div>
    </div>
  );
}
