import { Check, MapPin } from "lucide-react";
import { Sheet } from "./Sheet";

export function LocationConsent({
  open,
  onAccept,
  onDecline,
}: {
  open: boolean;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <Sheet open={open} onClose={onDecline} label="Permiso para guardar ubicación">
      <div className="aa4-consent">
        <span className="aa4-consent-icon">
          <MapPin size={28} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2>¿Guardamos dónde tomaste la foto?</h2>
        <p>
          Así sabés en qué parte de la finca estaba la mancha y un técnico puede llegar directo. La ubicación se queda en tu
          teléfono. Funciona sin internet.
        </p>
        <ul>
          <li><Check size={18} strokeWidth={1.75} aria-hidden="true" />Es opcional</li>
          <li><Check size={18} strokeWidth={1.75} aria-hidden="true" />Podés quitarlo en Ajustes</li>
          <li><Check size={18} strokeWidth={1.75} aria-hidden="true" />No la compartimos con nadie</li>
        </ul>
        <button type="button" className="aa4-btn aa4-btn-ink" onClick={onAccept}>Sí, guardar ubicación</button>
        <button type="button" className="aa4-text-btn" onClick={onDecline}>Ahora no</button>
      </div>
    </Sheet>
  );
}
