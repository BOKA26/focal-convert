import { CheckCircle, Zap, Gift } from "lucide-react";

export const Benefits = () => {
  const benefits = [
    {
      icon: CheckCircle,
      title: "Accès prioritaire",
      description: "Soyez parmi les premiers à bénéficier de cette offre exclusive"
    },
    {
      icon: Zap,
      title: "Confirmation instantanée",
      description: "Recevez votre confirmation par SMS et Email immédiatement"
    },
    {
      icon: Gift,
      title: "Bonus exclusif",
      description: "Bonus réservé aux premiers inscrits uniquement"
    }
  ];

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-xl p-6 md:p-8 hover:border-primary/50 transition-all duration-300"
              >
                <Icon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
