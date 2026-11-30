import {Suspense} from 'react';
import {Channel} from '@/components/Channel';
import {DEFAULT_NICHE} from '@/lib/niches';

// Your reels (second in the nav; Ideas is home).
export default function ReelsPage() {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <Channel niche={DEFAULT_NICHE} />
    </Suspense>
  );
}
