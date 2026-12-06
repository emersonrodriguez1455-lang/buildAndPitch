import { AaIcon } from "../../brand/AaIcon";

export function ExpertNote({ delay }: { delay?: number }) {
  return (
    <aside className="aa4-expert aa4-reveal" style={{ animationDelay: `${delay ?? 0}ms` }}>
      <AaIcon name="alerta" size={22} />
      <div>
        <h2>Importante: traé a un experto</h2>
        <p>Si ves esto en muchas hojas o en varias matas, buscá a un técnico de Anacafé o de tu cooperativa esta semana.</p>
      </div>
    </aside>
  );
}
