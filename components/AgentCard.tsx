type AgentCardProps = {
  index: number;
  name: string;
  description: string;
};

export function AgentCard({ index, name, description }: AgentCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">
        {String(index).padStart(2, "0")}
      </div>
      <h3 className="text-lg font-semibold text-slate-950">{name}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </article>
  );
}
