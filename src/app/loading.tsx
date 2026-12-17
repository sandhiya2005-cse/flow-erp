export default function Loading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="h-10 w-64 shimmer rounded-lg" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-32 shimmer rounded-xl" />
        ))}
      </div>
      <div className="h-80 shimmer rounded-xl" />
    </div>
  )
}
