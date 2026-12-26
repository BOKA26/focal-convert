import { Calendar, MapPin, Users, Video } from "lucide-react";

export const FAQ = ({ quand }: { quand: string }) => {
  const details = [
    {
      icon: Calendar,
      label: "Quand",
      value: `${quand} (heure d'Abidjan)`
    },
    {
      icon: MapPin,
      label: "Où",
      value: "Événement en ligne"
    },
    {
      icon: Users,
      label: "Pour qui",
      value: "Entrepreneurs et porteurs de projets en Côte d'Ivoire"
    },
    {
      icon: Video,
      label: "Pas disponible ?",
      value: "Replay disponible 48h pour les inscrits"
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-card/20">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Détails de l'événement
        </h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {details.map((detail, index) => {
            const Icon = detail.icon;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-lg p-6 flex gap-4"
              >
                <Icon className="w-8 h-8 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-bold mb-1">{detail.label}</h3>
                  <p className="text-muted-foreground">{detail.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
