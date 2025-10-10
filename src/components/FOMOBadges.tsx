import { AlertCircle, TrendingUp, Clock } from "lucide-react";

interface FOMOBadgesProps {
  ticketsLeft?: number | null;
}

export const FOMOBadges = ({ ticketsLeft }: FOMOBadgesProps) => {
  const isLowStock = ticketsLeft !== null && ticketsLeft <= 20;
  
  return (
    <div className="flex flex-wrap gap-3 justify-center items-center">
      {isLowStock && ticketsLeft !== null && (
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-destructive/20 border-2 border-destructive rounded-lg animate-flash">
          <AlertCircle className="w-5 h-5 text-destructive" />
          <span className="text-sm font-bold text-destructive text-glow">
            🔥 Plus que {ticketsLeft} places !
          </span>
        </div>
      )}
      
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/20 border border-accent/50 rounded-lg animate-bounce-subtle">
        <TrendingUp className="w-5 h-5 text-accent" />
        <span className="text-sm font-semibold text-accent">
          Forte demande
        </span>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/50 rounded-lg">
        <Clock className="w-5 h-5 text-primary" />
        <span className="text-sm font-semibold text-primary">
          Inscription en 30 secondes
        </span>
      </div>
    </div>
  );
};
