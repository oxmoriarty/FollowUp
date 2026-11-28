import type { AppStep } from '../types/booking';

export const STEP_PATHS: Record<AppStep, string> = {
  landing: '/',
  enquiry: '/enquiry',
  inbox: '/message',
  service: '/session',
  slots: '/slots',
  confirmed: '/confirmed',
};

const PATH_TO_STEP = new Map<string, AppStep>(
  Object.entries(STEP_PATHS).map(([step, path]) => [path, step as AppStep])
);

export function pathToStep(pathname: string): AppStep {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return PATH_TO_STEP.get(normalized) ?? 'landing';
}

export function syncUrlToStep(step: AppStep, mode: 'push' | 'replace' = 'push'): void {
  if (typeof window === 'undefined') return;
  const targetPath = STEP_PATHS[step];
  if (window.location.pathname === targetPath) return;

  if (mode === 'replace') {
    window.history.replaceState({ step }, '', targetPath);
  } else {
    window.history.pushState({ step }, '', targetPath);
  }
}
