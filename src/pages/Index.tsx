import { CheckCircle2, Shield, Zap, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CountdownTimer } from "@/components/CountdownTimer";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ImageGallery } from "@/components/ImageGallery";
import { StickyUrgencyBar } from "@/components/StickyUrgencyBar";

import heroImage from "@/assets/hero-image.jpg";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import gallery5 from "@/assets/gallery-5.jpg";
import gallery6 from "@/assets/gallery-6.jpg";
import gallery7 from "@/assets/gallery-7.jpg";

const Index = () => {
  const eventDate = "2025-10-18T20:00:00Z";
  const galleryImages = [gallery1, gallery2, gallery3, gallery4, gallery5, gallery6, gallery7];

  const scrollToReservation = () => {
    document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth" });
  };

  const benefits = [
    {
      icon: <Zap className="w-8 h-8 text-secondary" />,
      title: "Accès prioritaire",
      description: "Réservez maintenant pour garantir votre place à cet événement exclusif",
    },
    {
      icon: <CheckCircle2 className="w-8 h-8 text-primary" />,
      title: "Confirmation instantanée",
      description: "Recevez votre confirmation par SMS et Email immédiatement",
    },
    {
      icon: <Shield className="w-8 h-8 text-accent" />,
      title: "Bonus premiers inscrits",
      description: "Les 50 premiers bénéficient d'avantages exclusifs",
    },
  ];

  const testimonials = [
    {
      text: "Hyper simple, j'ai réservé en 1 minute.",
      author: "Aïcha K.",
      location: "Abidjan",
    },
    {
      text: "Hâte d'y être, l'offre vaut le coup.",
      author: "Serge D.",
      location: "Yopougon",
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <StickyUrgencyBar targetDate={eventDate} />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(11, 11, 15, 0.7), rgba(11, 11, 15, 0.9)), url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Réserve ta place maintenant
              </span>
              <br />
              <span className="text-foreground">— offre limitée</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Événement exclusif — démarre le <span className="text-secondary font-bold">18 octobre 2025 à 20h</span>
              <br />
              Places limitées • Prix : <span className="text-accent font-bold">25 000 FCFA</span>
            </p>

            <div className="max-w-lg mx-auto">
              <CountdownTimer targetDate={eventDate} />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={scrollToReservation}
                size="lg"
                className="text-lg px-8 py-7 bg-gradient-to-r from-accent to-accent/90 hover:shadow-urgent transition-all duration-300 hover:scale-105 font-bold"
              >
                Je réserve ma place
              </Button>
            </div>

            <p className="text-sm text-muted-foreground">
              Sans spam. Annulation en un clic.
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-2xl font-bold text-primary mb-2">
              Déjà <span className="text-secondary">500+</span> personnes intéressées
            </p>
            <p className="text-muted-foreground">Ne manquez pas cette opportunité unique</p>
          </div>

          <ImageGallery images={galleryImages} />

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-16">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="p-6 bg-card border-primary/20">
                <p className="text-lg mb-4 italic">"{testimonial.text}"</p>
                <p className="text-sm text-muted-foreground">
                  — {testimonial.author}, <span className="text-primary">{testimonial.location}</span>
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">
            Pourquoi réserver <span className="text-primary">maintenant ?</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {benefits.map((benefit, index) => (
              <Card key={index} className="p-8 bg-card border-primary/20 hover:border-primary/40 transition-all hover:shadow-glow">
                <div className="mb-4">{benefit.icon}</div>
                <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Reservation Section */}
      <section id="reservation" className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                <span className="text-accent">25 000 FCFA</span> TTC
              </h2>
              <p className="text-xl text-muted-foreground">Réservation sécurisée • Places limitées</p>
            </div>

            <Card className="p-8 md:p-12 bg-card border-2 border-primary/30">
              <RegistrationForm onSuccess={scrollToReservation} />
              
              <div className="mt-8 pt-8 border-t border-border">
                <p className="text-center text-sm text-muted-foreground mb-4">
                  Paiement sécurisé via Eventbrite • Carte bancaire • Mobile Money
                </p>
                <Button
                  id="cta-reserver"
                  className="w-full py-7 text-lg font-bold bg-gradient-to-r from-secondary to-secondary/90 text-background hover:shadow-glow transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => console.log("Eventbrite checkout opened")}
                >
                  Payer maintenant via Eventbrite
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Event Details / FAQ */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">
            Détails de l'<span className="text-primary">événement</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="p-8 bg-card border-primary/20">
              <h3 className="text-xl font-bold mb-4 text-secondary">📅 Quand ?</h3>
              <p className="text-muted-foreground">
                Samedi 18 octobre 2025<br />
                20h00 (Africa/Abidjan)
              </p>
            </Card>

            <Card className="p-8 bg-card border-primary/20">
              <h3 className="text-xl font-bold mb-4 text-accent">📍 Où ?</h3>
              <p className="text-muted-foreground">
                Lieu exclusif à Abidjan<br />
                (Adresse communiquée après inscription)
              </p>
            </Card>

            <Card className="p-8 bg-card border-primary/20">
              <h3 className="text-xl font-bold mb-4 text-primary">👥 Pour qui ?</h3>
              <p className="text-muted-foreground">
                Entrepreneurs, créatifs et professionnels ambitieux cherchant à développer leur réseau
              </p>
            </Card>

            <Card className="p-8 bg-card border-primary/20">
              <h3 className="text-xl font-bold mb-4 text-secondary">🎥 Pas disponible ?</h3>
              <p className="text-muted-foreground">
                Replay disponible 48h pour tous les inscrits
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact & Trust */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-3xl font-bold">Des questions ?</h2>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="outline"
                className="font-bold"
                onClick={() => window.open("tel:0707889008")}
              >
                <Phone className="mr-2 h-5 w-5" />
                Appeler : 07 07 88 90 08
              </Button>
              <Button
                size="lg"
                className="bg-[#25D366] hover:bg-[#128C7E] font-bold"
                onClick={() => window.open("https://wa.me/225707889008", "_blank")}
              >
                WhatsApp
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-6 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>Paiement sécurisé</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span>Données protégées</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>Support réactif</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground">
            © 2025 • Tous droits réservés • Contact : 07 07 88 90 08
          </p>
        </div>
      </footer>
    </main>
  );
};

export default Index;
