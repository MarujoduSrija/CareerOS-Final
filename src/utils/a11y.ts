import type {KeyboardEvent} from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getAccessibleScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

export function handleTabListKeyDown<T extends string>(
  event: KeyboardEvent<HTMLElement>,
  tabIds: readonly T[],
  currentId: T,
  onSelect: (id: T) => void,
  tabRefs: Record<string, HTMLButtonElement | null>,
  isTabDisabled?: (id: T) => boolean
): void {
  if (tabIds.length === 0) return;

  const enabledIds = isTabDisabled
    ? tabIds.filter((id) => !isTabDisabled(id))
    : [...tabIds];

  if (enabledIds.length === 0) return;

  const currentEnabledIndex = enabledIds.indexOf(currentId);
  let targetId: T | null = null;

  switch (event.key) {
    case 'ArrowRight': {
      const nextIndex =
        currentEnabledIndex === -1 ? 0 : (currentEnabledIndex + 1) % enabledIds.length;
      targetId = enabledIds[nextIndex];
      break;
    }
    case 'ArrowLeft': {
      const prevIndex =
        currentEnabledIndex === -1
          ? enabledIds.length - 1
          : (currentEnabledIndex - 1 + enabledIds.length) % enabledIds.length;
      targetId = enabledIds[prevIndex];
      break;
    }
    case 'Home': {
      targetId = enabledIds[0];
      break;
    }
    case 'End': {
      targetId = enabledIds[enabledIds.length - 1];
      break;
    }
    default:
      return;
  }

  if (!targetId) return;
  event.preventDefault();
  onSelect(targetId);
  tabRefs[targetId]?.focus();
}

export function handleRadioGroupKeyDown<T extends string>(
  event: KeyboardEvent<HTMLElement>,
  optionIds: readonly T[],
  currentId: T,
  onSelect: (id: T) => void,
  optionRefs: Record<string, HTMLButtonElement | null>
): void {
  if (optionIds.length === 0) return;

  const currentIndex = optionIds.indexOf(currentId);
  let targetId: T | null = null;

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown': {
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % optionIds.length;
      targetId = optionIds[nextIndex];
      break;
    }
    case 'ArrowLeft':
    case 'ArrowUp': {
      const prevIndex =
        currentIndex === -1
          ? optionIds.length - 1
          : (currentIndex - 1 + optionIds.length) % optionIds.length;
      targetId = optionIds[prevIndex];
      break;
    }
    case 'Home': {
      targetId = optionIds[0];
      break;
    }
    case 'End': {
      targetId = optionIds[optionIds.length - 1];
      break;
    }
    default:
      return;
  }

  if (!targetId) return;
  event.preventDefault();
  onSelect(targetId);
  optionRefs[targetId]?.focus();
}

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    const style = window.getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}
