'use client';

import {createContext, useCallback, useContext, useEffect, useState} from 'react';
import type {Video} from '@/lib/ui';

// One live list of reels for the whole app (sidebar counts, studio library). Polls the file store.
type Ctx = {videos: Video[] | null; refresh: () => void};
const VideosContext = createContext<Ctx>({videos: null, refresh: () => {}});

export function VideosProvider({children}: {children: React.ReactNode}) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const refresh = useCallback(() => {
    fetch('/api/videos')
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => v && setVideos(v))
      .catch(() => {});
  }, []);
  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 4000);
    return () => clearInterval(t);
  }, [refresh]);
  return <VideosContext.Provider value={{videos, refresh}}>{children}</VideosContext.Provider>;
}

export const useVideos = () => useContext(VideosContext);

export const IN_PRODUCTION = ['inbox', 'building', 'built', 'rendering'] as const;
export const isInProduction = (v: Video) => (IN_PRODUCTION as readonly string[]).includes(v.status);
