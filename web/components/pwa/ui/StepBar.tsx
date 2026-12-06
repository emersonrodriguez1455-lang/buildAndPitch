export function StepBar({ step, total }: { step: number; total: number }) {
  const safeStep = Math.min(Math.max(step, 1), total);
  return (
    <div className="aa4-stepbar" aria-label={`Paso ${safeStep} de ${total}`}>
      <p className="aa4-stepbar-text">
        PASO {String(safeStep).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </p>
      <div className="aa4-stepbar-track" aria-hidden="true">
        <span style={{ transform: `scaleX(${safeStep / total})` }} />
      </div>
    </div>
  );
}
