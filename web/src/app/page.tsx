import {Suspense} from 'react';
import {IdeasBoard} from '@/components/IdeasBoard';
import {DEFAULT_NICHE} from '@/lib/niches';

// Home: the ideas pipeline (from the linked Google Sheet tab).
export default function Home() {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <IdeasBoard niche={DEFAULT_NICHE} />
    </Suspense>
  );
}
