"use client";

import { useEffect, useRef, useState } from "react";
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
  const [flash, setFlash] = useState(false);
  const shutterTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (shutterTimeoutRef.current !== null) clearTimeout(shutterTimeoutRef.current);
      if (flashTimeoutRef.current !== null) clearTimeout(flashTimeoutRef.current);
    };
  }, []);

  const handleShutter = () => {
    if (flash) return;
    setFlash(true);
    shutterTimeoutRef.current = setTimeout(() => {
      shutterTimeoutRef.current = null;
      onShutter();
    }, 90);
    flashTimeoutRef.current = setTimeout(() => {
      flashTimeoutRef.current = null;
      setFlash(false);
    }, 260);
  };

  return (
    <section className="aa4-finder">
      <video ref={videoRef} className="aa4-finder-video" autoPlay playsInline muted />
      <div className="aa4-finder-top">
        <button type="button" className="aa4-finder-close" aria-label="Cerrar cámara" onClick={onClose}>
          <X size={24} strokeWidth={1.9} aria-hidden="true" />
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
          <Images size={22} strokeWidth={1.9} aria-hidden="true" />
        </button>
        <button type="button" className="aa4-shutter" aria-label="Tomar foto" onClick={handleShutter}>
          <span />
        </button>
        <span className="aa4-finder-flash" aria-hidden="true">
          <Zap size={22} strokeWidth={1.9} />
        </span>
      </div>
      <span className={`aa4-flash${flash ? " is-on" : ""}`} aria-hidden="true" />
    </section>
  );
}
