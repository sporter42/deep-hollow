import { useEffect, useRef, type RefObject } from 'react';

export interface ModalDialog {
  readonly ref: RefObject<HTMLDialogElement | null>;
  /** Opens the dialog as a modal if it is not already open. */
  readonly show: () => void;
}

/** Keeps a native `<dialog>` open as a modal exactly while `isOpen` is true. */
export function useModalDialog(isOpen: boolean, onShown?: (dialog: HTMLDialogElement) => void): ModalDialog {
  const ref = useRef<HTMLDialogElement>(null);

  const show = () => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    onShown?.(dialog);
  };

  useEffect(() => {
    if (isOpen) show();
    else if (ref.current?.open) ref.current.close();
  });

  return { ref, show };
}
