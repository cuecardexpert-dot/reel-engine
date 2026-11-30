// How each job status reads in the UI.
export const STATUS_UI: Record<string, {label: string; dot: string; text: string}> = {
  inbox: {label: 'Queued', dot: 'bg-zinc-400', text: 'text-zinc-600 dark:text-zinc-300'},
  building: {label: 'Writing & building', dot: 'bg-sky-400', text: 'text-sky-700 dark:text-sky-200'},
  built: {label: 'Up next for render', dot: 'bg-violet-400', text: 'text-violet-700 dark:text-violet-200'},
  rendering: {label: 'Rendering', dot: 'bg-violet-400', text: 'text-violet-700 dark:text-violet-200'},
  ready: {label: 'Ready', dot: 'bg-emerald-400', text: 'text-emerald-700 dark:text-emerald-200'},
  cancelled: {label: 'Cancelled', dot: 'bg-zinc-500', text: 'text-zinc-600 dark:text-zinc-300'},
  failed: {label: 'Failed', dot: 'bg-rose-400', text: 'text-rose-700 dark:text-rose-200'},
};

export const statusUi = (s: string) => STATUS_UI[s] ?? STATUS_UI.inbox;
