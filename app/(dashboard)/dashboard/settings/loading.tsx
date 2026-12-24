import { HeaderSkeleton, PanelSkeleton } from '@/components/dashboard/Skeletons'

export default function Loading() {
  return (
    <>
      <HeaderSkeleton action={false} />
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <div className="hidden space-y-3 lg:block">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-9 w-full rounded-xl" />
          ))}
        </div>
        <div className="max-w-3xl space-y-6">
          <PanelSkeleton height={430} />
          <PanelSkeleton height={270} />
          <PanelSkeleton height={210} />
          <PanelSkeleton height={300} />
        </div>
      </div>
    </>
  )
}
