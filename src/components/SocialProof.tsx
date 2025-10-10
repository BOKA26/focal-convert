import { useEffect, useState } from "react";
import { Users, CheckCircle2 } from "lucide-react";

export const SocialProof = () => {
  const [recentSignups, setRecentSignups] = useState(0);

  useEffect(() => {
    // Simulate recent signups count
    const baseCount = Math.floor(Math.random() * 30) + 120; // 120-150
    setRecentSignups(baseCount);

    // Update count every 10-15 seconds
    const interval = setInterval(() => {
      const increment = Math.floor(Math.random() * 3); // 0-2
      setRecentSignups(prev => prev + increment);
    }, Math.random() * 5000 + 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card border-2 border-accent rounded-xl p-6 text-center space-y-4">
      <div className="flex items-center justify-center gap-3">
        <Users className="w-6 h-6 text-accent animate-pulse" />
        <p className="text-2xl font-bold text-foreground">
          <span className="text-accent">{recentSignups}</span> personnes déjà inscrites
        </p>
      </div>
      
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <CheckCircle2 className="w-4 h-4 text-accent" />
        <span>+{Math.floor(Math.random() * 5) + 3} inscriptions dans les dernières 24h</span>
      </div>

      <div className="flex flex-wrap gap-2 justify-center mt-4">
        {[
          "Jean K.", "Aïcha D.", "Serge B.", "Marie T.", "Yao M.", 
          "Fatoumata S.", "Kouadio J.", "Amina L."
        ].slice(0, 5).map((name, i) => (
          <span 
            key={i} 
            className="px-3 py-1 bg-accent/10 text-accent text-xs rounded-full border border-accent/30 animate-fade-in"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
};
