import { useRef, useCallback } from "react";

// tab 가능한 포커스 목록은 지양하고, 네이티브 TreeWalker로 대체합니다.

/**
 * 노드가 포커스 가능하다고 판단하는 조건
 */
function isFocusableNode(node: Node): node is HTMLElement {
  if (!(node instanceof HTMLElement)) return false;
  const element = node as HTMLElement;
  // 숨김 또는 비활성화된 요소 제외
  if (element.hasAttribute("disabled")) return false;
  if (element.getAttribute("aria-hidden") === "true") return false;
  const style = window.getComputedStyle(element);
  if (style.visibility === "hidden" || style.display === "none") return false;
  // 네이티브 포커스 가능 요소이거나 tabindex가 설정된 경우
  const nodeName = element.nodeName.toLowerCase();
  const focusableTags = ["a", "button", "input", "select", "textarea"];
  if (focusableTags.includes(nodeName)) {
    if (nodeName === "a") {
      return !!(element as HTMLAnchorElement).href && element.tabIndex !== -1;
    }
    return element.tabIndex !== -1;
  }
  // 커스텀 요소: tabindex가 0 이상이면 포커스 가능
  const tabIndex = element.tabIndex;
  return tabIndex >= 0;
}

/**
 * 주어진 컨테이너 내에서 포커스 가능한 요소들을 TreeWalker로 탐색합니다.
 */
function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const focusables: HTMLElement[] = [];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      return isFocusableNode(node)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_SKIP;
    },
  });
  let current = walker.nextNode();
  while (current) {
    focusables.push(current as HTMLElement);
    current = walker.nextNode();
  }
  return focusables;
}

/**
 * 포커스 트래핑을 위한 키보드 이벤트 핸들러
 */
export function handleFocusTrap(
  event: KeyboardEvent | React.KeyboardEvent,
  container: HTMLElement | null,
  fallbackElement?: HTMLElement | null
) {
  if (event.key !== "Tab") return;

  const focusables = getFocusableElements(container);

  if (focusables.length === 0) {
    event.preventDefault();
    fallbackElement?.focus();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (
    (event as KeyboardEvent).shiftKey ||
    (event as React.KeyboardEvent).shiftKey
  ) {
    if (!active || active === first || !container?.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else {
    if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

/**
 * 포커스 관리를 위한 커스텀 훅
 */
export function useFocusManager() {
  const previousElementRef = useRef<HTMLElement | null>(null);

  const capture = useCallback(() => {
    previousElementRef.current = document.activeElement as HTMLElement | null;
  }, []);

  const restore = useCallback(() => {
    previousElementRef.current?.focus();
  }, []);

  const clear = useCallback(() => {
    previousElementRef.current = null;
  }, []);

  return { capture, restore, clear };
}
