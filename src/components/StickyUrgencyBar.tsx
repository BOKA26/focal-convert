import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

export const StickyUrgencyBar = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      
      if (difference <= 0) return null;

      return {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    setTimeLeft(calculateTimeLeft());

    const handleScroll = () => {
      setIsVisible(window.scrollY > 600);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [targetDate]);

  const scrollToForm = () => {
    document.getElementById("registration-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const openEventbrite = () => {
    const ctaButton = document.getElementById('cta-reserver');
    if (ctaButton) {
      ctaButton.click();
    }
  };

  if (!timeLeft || !isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-lg animate-in slide-in-from-bottom">
      <div className="container mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-medium text-sm md:text-base text-foreground">⏰ Se termine dans</span>
          <span className="font-mono text-lg md:text-xl font-bold text-foreground">
            {String(timeLeft.hours).padStart(2, "0")}:
            {String(timeLeft.minutes).padStart(2, "0")}:
            {String(timeLeft.seconds).padStart(2, "0")}
          </span>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={scrollToForm}
            size="sm"
            className="bg-secondary text-secondary-foreground font-medium hover:bg-secondary/90"
          >
            Je m'inscris
          </Button>
          <Button
            onClick={openEventbrite}
            size="sm"
            id="cta-reserver-sticky"
            className="bg-muted text-foreground font-medium hover:bg-muted/80"
          >
            Je réserve ma place
          </Button>
        </div>
      </div>
    </div>
  );
};
