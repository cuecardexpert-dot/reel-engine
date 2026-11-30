import {Suspense} from 'react';
import {IdeaDetail} from '@/components/IdeaDetail';
import {DEFAULT_NICHE} from '@/lib/niches';

// One idea: its brief, research, script and stage.
async function Detail({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  return <IdeaDetail niche={DEFAULT_NICHE} id={id} />;
}

export default function IdeaPage({params}: {params: Promise<{id: string}>}) {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <Detail params={params} />
    </Suspense>
  );
}
