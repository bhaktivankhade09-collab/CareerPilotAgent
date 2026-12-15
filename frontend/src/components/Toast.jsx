import { useEffect } from 'react';

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onClose, 2600);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-gutter-lg right-gutter-lg z-50 px-gutter-md py-3 rounded bg-surface-container-high border border-primary text-on-surface font-body text-body-sm no-print"
    >
      {message}
    </div>
  );
}
