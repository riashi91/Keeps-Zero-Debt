import { useEffect, useRef, useState } from 'react';

/**
 * Prevents accidental single-click backdrop dismissal on desktop (e.g. clicking slightly outside
 * the modal edge or dragging text out of an input).
 * First backdrop click shows a gentle hint & pulses the close button; a second click within 2s,
 * clicking the X button, or pressing Escape closes the modal cleanly.
 */
export function useSafeModal(isOpen: boolean, onClose: () => void) {
  const [showBackdropHint, setShowBackdropHint] = useState(false);
  const mouseDownOnBackdropRef = useRef(false);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setShowBackdropHint(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (hintTimerRef.current) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, [isOpen, onClose]);

  const handleBackdropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    mouseDownOnBackdropRef.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || !mouseDownOnBackdropRef.current) {
      mouseDownOnBackdropRef.current = false;
      return;
    }
    mouseDownOnBackdropRef.current = false;

    if (showBackdropHint) {
      setShowBackdropHint(false);
      onClose();
      return;
    }

    setShowBackdropHint(true);
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setShowBackdropHint(false);
    }, 2000);
  };

  return {
    showBackdropHint,
    handleBackdropMouseDown,
    handleBackdropClick,
  };
}
