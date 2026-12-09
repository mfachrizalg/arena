export function InfoBar({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 bg-white px-6 py-5">
          <dt className="text-sm text-muted-foreground">{item.label}</dt>
          <dd className="font-heading font-semibold text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
