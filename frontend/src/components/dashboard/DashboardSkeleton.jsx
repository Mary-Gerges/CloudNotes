export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-32 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card h-24 skeleton sm:col-span-2 lg:col-span-3" />
        <div className="card h-72 skeleton lg:col-span-2" />
        <div className="card h-72 skeleton" />
        <div className="card h-72 skeleton lg:col-span-2" />
        <div className="card h-72 skeleton" />
        <div className="card h-56 skeleton" />
        <div className="card h-56 skeleton lg:col-span-2" />
      </div>
    </div>
  );
}
