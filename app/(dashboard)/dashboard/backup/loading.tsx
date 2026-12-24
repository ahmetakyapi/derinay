import { HeaderSkeleton, PanelSkeleton } from '@/components/dashboard/Skeletons'

export default function Loading() {
  return (
    <>
      <HeaderSkeleton />
      <PanelSkeleton height={92} />
      <div className="skeleton mb-3 mt-6 h-4 w-52" />
      <PanelSkeleton height={330} />
      <div className="skeleton mb-3 mt-8 h-4 w-32" />
      <PanelSkeleton height={190} />
    </>
  )
}
