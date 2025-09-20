import { createContext, useContext, useId, useMemo, useRef } from "react";
import { handleFocusTrap } from "../utils/focusUtils";
import {
  useBodyScrollLockOnMount,
  useEscToClose,
  useRestoreFocusOnUnmount,
  useMoveToTitleFocus,
  useDialogBackdropClick,
  useDialogFoucusTrap,
} from "../utils/modalUtils";

type FormDialogContextType = {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  titleId: string;
  descId: string;
  onClose: (result: unknown) => void;
};

const FormDialogContext = createContext<FormDialogContextType | null>(null);

export function useFormDialogContext(): FormDialogContextType {
  const ctx = useContext(FormDialogContext);
  if (!ctx)
    throw new Error("FormDialog components must be used within <FormDialog />");
  return ctx;
}

type RootProps<T = unknown> = {
  children: React.ReactNode;
  className?: string;
  onClose: (result: T | null) => void;
  trapFocus?: boolean;
  closeOnEsc?: boolean;
  closeOnBackdrop?: boolean;
};

function Root<T = unknown>({
  children,
  className = "modal",
  onClose,
  trapFocus = true,
  closeOnEsc = true,
  closeOnBackdrop = true,
}: RootProps<T>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const descId = useId();

  useRestoreFocusOnUnmount();
  useBodyScrollLockOnMount();
  useMoveToTitleFocus(dialogRef, titleRef);
  useEscToClose(dialogRef, () => onClose(null), closeOnEsc);

  const { onFocusTrapKeyDown } = useDialogFoucusTrap(
    dialogRef,
    {
      trapFocus,
      closeOnBackdrop,
      onClose: () => onClose(null),
    },
    titleRef
  );
  const { onBackdropClick } = useDialogBackdropClick(dialogRef, {
    closeOnBackdrop,
    onClose: () => onClose(null),
  });

  const value = useMemo<FormDialogContextType>(
    () => ({
      dialogRef,
      titleRef,
      titleId,
      descId,
      onClose: onClose as (result: unknown) => void,
    }),
    [descId, onClose, titleId]
  );

  return (
    <dialog
      ref={dialogRef}
      className={className}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onKeyDown={onFocusTrapKeyDown}
      onClick={onBackdropClick}
    >
      <FormDialogContext.Provider value={value}>
        {children}
      </FormDialogContext.Provider>
    </dialog>
  );
}

function Header({ children }: { children: React.ReactNode }) {
  return <div className="modal__header">{children}</div>;
}

function Title({ children }: { children: React.ReactNode }) {
  const { titleId, titleRef } = useFormDialogContext();
  return (
    <h2 id={titleId} ref={titleRef} tabIndex={-1} className="modal__title">
      {children}
    </h2>
  );
}

function Description({
  children,
  className = "sr-only",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { descId } = useFormDialogContext();
  return (
    <p id={descId} className={className}>
      {children}
    </p>
  );
}

function Body({ children }: { children: React.ReactNode }) {
  return <div className="modal__body">{children}</div>;
}

function Footer({ children }: { children: React.ReactNode }) {
  return <div className="modal__footer">{children}</div>;
}

export const FormDialog = Object.assign(Root, {
  Header,
  Title,
  Description,
  Body,
  Footer,
});

export default FormDialog;
