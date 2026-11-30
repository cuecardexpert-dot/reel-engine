import {Suspense} from 'react';
import {CreateFlow} from '@/components/CreateFlow';
import {DEFAULT_NICHE} from '@/lib/niches';

// New reel.
export default function NewReel() {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <CreateFlow niche={DEFAULT_NICHE} />
    </Suspense>
  );
}
