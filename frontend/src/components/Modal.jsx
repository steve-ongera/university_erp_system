import { useEffect, useRef, useState } from "react";

const SIZES = { sm: "400px", md: "560px", lg: "720px", xl: "960px" };

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  isLoading = false,
  // The footer only appears when you pass onConfirm
  showFooter = Boolean(onConfirm),
}) {
  const modalRef = useRef(null);
  const dragRef = useRef(null); // set only while dragging
  const pressedOverlay = useRef(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      // Open in the centre again next time
      setPosition({ x: 0, y: 0 });
      dragRef.current = null;
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const startDrag = (e) => {
    // Left button or touch only, and never from the close button
    if (e.button !== 0 || e.target.closest("button")) return;

    const rect = modalRef.current.getBoundingClientRect();
    // Screen pixels per CSS pixel (0.8 when the app is zoomed to 80%)
    const scale = rect.width / modalRef.current.offsetWidth || 1;
    dragRef.current = {
      scale,
      startX: e.clientX,
      startY: e.clientY,
      origin: position,
      // Limits that keep the whole modal on screen
      minX: position.x - rect.left / scale,
      maxX: position.x + (window.innerWidth - rect.right) / scale,
      minY: position.y - rect.top / scale,
      maxY: position.y + (window.innerHeight - rect.bottom) / scale,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDrag = (e) => {
    const drag = dragRef.current;
    if (!drag) return;

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    setPosition({
      x: clamp(drag.origin.x + (e.clientX - drag.startX) / drag.scale, drag.minX, drag.maxX),
      y: clamp(drag.origin.y + (e.clientY - drag.startY) / drag.scale, drag.minY, drag.maxY),
    });
  };

  const stopDrag = () => {
    dragRef.current = null;
  };

  return (
    <div
      className="mu-modal-overlay"
      // Close only if the click both started and ended on the backdrop
      onMouseDown={(e) => (pressedOverlay.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (pressedOverlay.current && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="mu-modal"
        role="dialog"
        aria-modal="true"
        style={{
          maxWidth: SIZES[size] || SIZES.md,
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      >
        <div
          className="mu-modal-header"
          style={{ cursor: "move", touchAction: "none", userSelect: "none" }}
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
        >
          <h3>{title}</h3>
          <button type="button" className="mu-modal-close" onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="mu-modal-body">{children}</div>

        {showFooter && (
          <div className="mu-modal-footer">
            <button type="button" className="mu-btn mu-btn-secondary" onClick={onClose}>
              {cancelText}
            </button>
            <button
              type="button"
              className="mu-btn mu-btn-primary"
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <i className="bi bi-arrow-repeat mu-animate-spin" />
                  Processing...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}