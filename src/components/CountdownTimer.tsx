import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      
      if (difference <= 0) {
        setIsExpired(true);
        return null;
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    setTimeLeft(calculateTimeLeft());

    return () => clearInterval(timer);
  }, [targetDate]);

  if (isExpired) {
    return (
      <div className="bg-muted border-2 border-destructive rounded-lg p-6 text-center">
        <p className="text-2xl font-bold text-destructive">Offre clôturée</p>
        <p className="text-sm text-muted-foreground mt-2">Les inscriptions sont fermées</p>
      </div>
    );
  }

  if (!timeLeft) return null;

  const timeUnits = [
    { value: timeLeft.days, label: "Jours" },
    { value: timeLeft.hours, label: "Heures" },
    { value: timeLeft.minutes, label: "Min" },
    { value: timeLeft.seconds, label: "Sec" },
  ];

  return (
    <div className="bg-gradient-to-r from-accent/20 to-secondary/20 border-2 border-accent rounded-lg p-6">
      <p className="text-center text-sm font-semibold text-secondary mb-4 uppercase tracking-wide">
        ⏰ Se termine dans
      </p>
      <div className="flex justify-center gap-3 md:gap-6">
        {timeUnits.map((unit, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className="bg-card border border-primary/30 rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center shadow-glow">
              <span className="text-2xl md:text-4xl font-bold text-primary">
                {String(unit.value).padStart(2, "0")}
              </span>
            </div>
            <span className="text-xs md:text-sm text-muted-foreground mt-2 font-medium">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
