import { Images, X, Zap } from "lucide-react";

export function Viewfinder({
  videoRef,
  onShutter,
  onClose,
  onGallery,
  plotLabel,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onShutter: () => void;
  onClose: () => void;
  onGallery: () => void;
  plotLabel?: string;
}) {
  return (
    <section className="aa4-finder">
      <video ref={videoRef} className="aa4-finder-video" autoPlay playsInline muted />
      <div className="aa4-finder-top">
        <button type="button" className="aa4-finder-close" aria-label="Cerrar cámara" onClick={onClose}>
          <X size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>
        {plotLabel ? <span className="aa4-finder-plot">Parcela: {plotLabel} ▾</span> : null}
      </div>
      <div className="aa4-finder-center">
        <p className="aa4-finder-guide">Poné una hoja dentro del cuadro</p>
        <div className="aa4-finder-frame" aria-hidden="true">
          <i className="aa4-corner aa4-corner-tl" />
          <i className="aa4-corner aa4-corner-tr" />
          <i className="aa4-corner aa4-corner-bl" />
          <i className="aa4-corner aa4-corner-br" />
        </div>
        <p className="aa4-finder-hint">Con luz, de cerca, sin moverte</p>
      </div>
      <div className="aa4-finder-bottom">
        <button type="button" className="aa4-finder-gallery" aria-label="Subir una foto de la galería" onClick={onGallery}>
          <Images size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button type="button" className="aa4-shutter" aria-label="Tomar foto" onClick={onShutter}>
          <span />
        </button>
        <span className="aa4-finder-flash" aria-hidden="true">
          <Zap size={22} strokeWidth={1.75} />
        </span>
      </div>
    </section>
  );
}
