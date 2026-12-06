export function ScanLine({ src, active }: { src: string; active: boolean }) {
  return (
    <div className="aa4-scanline">
      {src ? <img src={src} alt="Hoja que acabás de tomar" /> : null}
      {active ? (
        <>
          <span className="aa4-scanline-band" aria-hidden="true" />
          <span className="aa4-scanline-glow" aria-hidden="true" />
        </>
      ) : null}
    </div>
  );
}
