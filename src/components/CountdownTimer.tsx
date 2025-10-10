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
      <div className="bg-destructive/20 border-2 border-destructive rounded-lg p-6 text-center animate-pulse">
        <p className="text-2xl font-bold text-destructive">🔒 Offre clôturée</p>
        <p className="text-sm text-destructive/80 mt-2">Les inscriptions sont fermées</p>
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

  const isUrgent = timeLeft.days === 0 && timeLeft.hours < 24;

  return (
    <div className={`bg-card border-2 rounded-lg p-6 transition-all duration-300 ${
      isUrgent ? 'border-destructive animate-pulse-glow' : 'border-accent'
    }`}>
      <p className={`text-center text-sm font-bold mb-4 uppercase tracking-wide ${
        isUrgent ? 'text-destructive animate-flash' : 'text-accent'
      }`}>
        {isUrgent ? '⚠️ DERNIÈRES HEURES ⚠️' : '⏰ Se termine dans'}
      </p>
      <div className="flex justify-center gap-3 md:gap-6">
        {timeUnits.map((unit, index) => (
          <div key={index} className="flex flex-col items-center">
            <div className={`rounded-lg w-16 h-16 md:w-20 md:h-20 flex items-center justify-center transition-all duration-300 border-2 ${
              isUrgent 
                ? 'bg-destructive/10 border-destructive animate-bounce-subtle' 
                : 'bg-accent/10 border-accent'
            }`}>
              <span className={`text-2xl md:text-4xl font-bold ${
                isUrgent ? 'text-destructive' : 'text-accent'
              }`}>
                {String(unit.value).padStart(2, "0")}
              </span>
            </div>
            <span className={`text-xs md:text-sm mt-2 font-medium ${
              isUrgent ? 'text-destructive' : 'text-muted-foreground'
            }`}>
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
