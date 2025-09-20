import { useRef, useCallback, useEffect } from "react";
import { handleFocusTrap } from "./focusUtils";

/**
 * 배경 스크롤 제어를 위한 내부 훅
 * 모달이 열릴 때 배경 스크롤을 막고, 닫힐 때 복원합니다.
 */
function useScrollLock() {
  const previousOverflowRef = useRef<string>("");

  const lock = useCallback(() => {
    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }, []);

  const unlock = useCallback(() => {
    document.body.style.overflow = previousOverflowRef.current;
  }, []);

  return { lock, unlock };
}

/**
 * 마운트 시 바디 스크롤을 잠그고 언마운트 시 복원합니다.
 */
export function useBodyScrollLockOnMount() {
  const { lock, unlock } = useScrollLock();
  useEffect(() => {
    lock();
    return () => unlock();
  }, [lock, unlock]);
}

/**
 * 백드롭 클릭 감지 (내부)
 */
function handleBackdropClick(
  event: React.MouseEvent<HTMLDialogElement>,
  onBackdropClick: () => void
): void {
  if (event.target === event.currentTarget) {
    onBackdropClick();
  }
}

/**
 * ESC 키 취소 핸들러 설정 (내부)
 */
function setupDialogCancelHandler(
  dialog: HTMLDialogElement,
  onCancel: () => void
): () => void {
  const handleCancel = (event: Event) => {
    event.preventDefault();
    onCancel();
  };

  dialog.addEventListener("cancel", handleCancel);
  return () => dialog.removeEventListener("cancel", handleCancel);
}

/**
 * 모달 열기 + 초기 포커스 (내부)
 */
function openModal(
  dialog: HTMLDialogElement,
  focusTarget?: HTMLElement | null
): void {
  dialog.showModal();
  if (focusTarget) {
    requestAnimationFrame(() => {
      focusTarget.focus();
    });
  }
}

/**
 * dialog를 열고 제목에 포커스를 이동합니다.
 */
export function useMoveToTitleFocus(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  titleRef: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    openModal(dialog, titleRef.current || undefined);
  }, [dialogRef, titleRef]);
}

/**
 * ESC로 닫기 동작을 설정합니다. (옵션에 따라 방지 가능)
 */
export function useEscToClose(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  onClose: () => void,
  closeOnEsc: boolean
) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let cleanup = () => {};
    if (closeOnEsc) {
      cleanup = setupDialogCancelHandler(dialog, onClose);
    } else {
      const prevent = (event: Event) => event.preventDefault();
      dialog.addEventListener("cancel", prevent);
      cleanup = () => dialog.removeEventListener("cancel", prevent);
    }
    return cleanup;
  }, [dialogRef, onClose, closeOnEsc]);
}

/**
 * 언마운트 시 열기 직전 포커스된 요소로 포커스를 복귀합니다.
 */
export function useRestoreFocusOnUnmount() {
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    return () => previouslyFocused?.focus();
  }, []);
}

/**
 * Tab 포커스 트래핑과 백드롭 클릭만 처리하는 상호작용 훅
 * (ESC는 useEscToClose에서 별도 처리)
 */
export function useDialogFoucusTrap(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  options: {
    trapFocus: boolean;
    closeOnBackdrop: boolean;
    onClose: () => void;
  },
  titleRef: React.RefObject<HTMLElement | null>
) {
  // tab focus trap
  const onKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (!options.trapFocus) return;
    handleFocusTrap(event, dialogRef.current, titleRef.current || undefined);
  };

  return { onFocusTrapKeyDown: onKeyDown };
}

export function useDialogBackdropClick(
  dialogRef: React.RefObject<HTMLDialogElement | null>,
  options: {
    closeOnBackdrop: boolean;
    onClose: () => void;
  }
) {
  const onClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (!options.closeOnBackdrop) return;
    handleBackdropClick(event, options.onClose);
  };
  return { onBackdropClick: onClick };
}
