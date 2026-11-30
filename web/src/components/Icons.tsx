// Stroke icons on a 24px grid (currentColor). Local so the app has no icon dependency.
type P = {className?: string};
const base = {fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true};

export const IconPlus = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>;
export const IconX = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const IconBack = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M15 6 9 12l6 6" /></svg>;
export const IconPlay = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></svg>;
export const IconDownload = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" /></svg>;
export const IconSearch = ({className = 'size-4'}: P) => <svg {...base} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-3.8-3.8" /></svg>;
export const IconCheck = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
export const IconAlert = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M12 8v5m0 3.5v.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3l-7.7-13.6a2 2 0 0 0-3.4 0z" /></svg>;
export const IconSend = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M12 19V5m0 0-6 6m6-6 6 6" /></svg>;
export const IconClipboard = ({className = 'size-4'}: P) => <svg {...base} className={className}><rect x="6" y="4.5" width="12" height="16" rx="2.5" /><path d="M9 4.5h6v2.5H9z" /></svg>;
export const IconGrid = ({className = 'size-4'}: P) => <svg {...base} className={className}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" /></svg>;
export const IconLayers = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="m12 4 8 4.5-8 4.5-8-4.5z" /><path d="m4 13 8 4.5 8-4.5" /></svg>;
export const IconSpark = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M12 3.5c.6 4.2 2.3 6 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.5 5.9-2.3 6.5-6.5z" /><path d="M18.5 15.5c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z" /></svg>;
export const IconChip = ({className = 'size-4'}: P) => <svg {...base} className={className}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" /></svg>;
export const IconTrend = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="m3.5 16.5 6-6 4 4 7-7.5" /><path d="M15 7h5.5v5.5" /></svg>;
export const IconMic = ({className = 'size-4'}: P) => <svg {...base} className={className}><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" /></svg>;
export const IconMusic = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>;
export const IconText = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M5 7V5h14v2M12 5v14M9 19h6" /></svg>;
export const IconClock = ({className = 'size-4'}: P) => <svg {...base} className={className}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2.5" /></svg>;
export const IconRefresh = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" /></svg>;

// Reel-type icons.
export const IconBulb = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9V15.5h7v-1.1A6 6 0 0 0 12 3.5z" /></svg>;
export const IconBolt = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" /></svg>;
export const IconTimeline = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M3.5 12h17" /><circle cx="7" cy="12" r="2" /><circle cx="17" cy="12" r="2" /><path d="M12 7v10" /></svg>;
export const IconVersus = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M4 6l3.5 9L11 6M19.5 7.5c-.6-1-1.6-1.5-2.8-1.5-1.6 0-2.7.9-2.7 2.2 0 3 5.8 1.8 5.8 5 0 1.4-1.2 2.3-3 2.3-1.3 0-2.4-.6-3-1.6" /><path d="M3 19.5h18" /></svg>;
export const IconList = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M9 6.5h11M9 12h11M9 17.5h11" /><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" strokeWidth={3} /></svg>;
export const IconNotEqual = ({className = 'size-4'}: P) => <svg {...base} className={className}><path d="M5 9.5h14M5 14.5h14M15.5 5 8.5 19" /></svg>;
export const IconSettings = ({className = 'size-4'}: P) => <svg {...base} className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>;
