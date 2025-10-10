import { useState, useEffect } from "react";
import { Eye } from "lucide-react";

export const LiveViewers = () => {
  const [viewers, setViewers] = useState(0);

  useEffect(() => {
    // Simulate live viewers between 15-35
    const baseViewers = Math.floor(Math.random() * 20) + 15;
    setViewers(baseViewers);

    // Update viewers count every 5-10 seconds
    const interval = setInterval(() => {
      const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
      setViewers(prev => Math.max(10, Math.min(40, prev + change)));
    }, Math.random() * 5000 + 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 bg-destructive/10 border border-destructive/30 rounded-full animate-pulse-glow">
      <Eye className="w-4 h-4 text-destructive animate-pulse" />
      <span className="text-sm font-medium text-destructive">
        <span className="font-bold">{viewers}</span> personnes regardent en ce moment
      </span>
    </div>
  );
};
