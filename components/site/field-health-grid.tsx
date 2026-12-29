/** Real field health cards will be rendered when a backend endpoint provides verified readings. */
export function FieldHealthGrid() {
  return (
    <div className="rounded-xl border border-dashed bg-card p-6 text-center">
      <p className="font-semibold">No verified field readings available</p>
      <p className="mt-1 text-sm text-muted-foreground">Sample stress classes, NDVI values and anomaly scores are hidden until real backend data is available.</p>
    </div>
  );
}
