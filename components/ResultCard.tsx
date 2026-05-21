type ResultCardProps = {
  title: string;
  content: string | string[];
};

export function ResultCard({ title, content }: ResultCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      {Array.isArray(content) ? (
        <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
          {content.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">{content}</p>
      )}
    </article>
  );
}
