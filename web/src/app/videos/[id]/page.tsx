import {Suspense} from 'react';
import {VideoDetail} from '@/components/VideoDetail';

// params is read inside Suspense so the page shell can render immediately.
async function Detail({params}: {params: PageProps<'/videos/[id]'>['params']}) {
  const {id} = await params;
  return <VideoDetail id={id} />;
}

export default function VideoPage(props: PageProps<'/videos/[id]'>) {
  return (
    <Suspense fallback={<div className="h-40" />}>
      <Detail params={props.params} />
    </Suspense>
  );
}
