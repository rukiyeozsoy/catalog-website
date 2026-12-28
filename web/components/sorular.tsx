import type { Soru } from "@/lib/sorular";
export function Sorular({ liste }: { liste: Soru[] }) {
  return (
    <div className="sorular">
      {liste.map((x) => (
        <details key={x.s}>
          <summary>{x.s}</summary>
          <p>{x.c}</p>
        </details>
      ))}
    </div>
  );
}
