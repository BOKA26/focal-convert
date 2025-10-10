import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CountdownTimer } from "@/components/CountdownTimer";
import { ImageGallery } from "@/components/ImageGallery";
import { RegistrationForm } from "@/components/RegistrationForm";
import { StickyUrgencyBar } from "@/components/StickyUrgencyBar";
import { Benefits } from "@/components/Benefits";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";
import { ContactSupport } from "@/components/ContactSupport";
import { LiveViewers } from "@/components/LiveViewers";
import { FOMOBadges } from "@/components/FOMOBadges";
import { SocialProof } from "@/components/SocialProof";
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
  const [ticketsLeft, setTicketsLeft] = useState<number | null>(null);

  useEffect(() => {
    const fetchTicketsLeft = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('tickets-left');
        if (!error && data?.left !== undefined) {
          setTicketsLeft(data.left);
        }
      } catch (e) {
        console.error('Error fetching tickets:', e);
      }
    };

    fetchTicketsLeft();
    
    // Initialize Eventbrite widget
    const initEventbrite = () => {
      const ebWidgets = (window as any).EBWidgets;
      if (ebWidgets) {
        const eventId = '3NWH6D4JZLQOHUTXN6UD';
        ebWidgets.createWidget({
          widgetType: 'checkout',
          eventId: eventId,
          modal: true,
          modalTriggerElementId: 'cta-reserver',
          onOrderComplete: () => {
            console.log('Commande Eventbrite finalisée');
            alert('Merci ! Votre réservation est confirmée. Un email vous a été envoyé.');
          }
        });
      }
    };

    // Try to initialize immediately or wait for script to load
    if ((window as any).EBWidgets) {
      initEventbrite();
    } else {
      setTimeout(initEventbrite, 1000);
    }
  }, []);

  const scrollToForm = () => {
    document.getElementById("registration-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const galleryImages = [gallery1, gallery2, gallery3, gallery4, gallery5, gallery6, gallery7];

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `linear-gradient(rgba(11, 11, 15, 0.85), rgba(11, 11, 15, 0.85)), url(${heroImage})` }}
      >
        <div className="container mx-auto px-4 py-16 relative z-10 max-w-5xl">
          <div className="text-center space-y-8">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Réserve ta place maintenant — offre limitée
            </h1>

            <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
              Événement exclusif — 18 octobre 2025 à 20h. Prix : 25 000 FCFA.
            </p>

            <div className="flex justify-center">
              <LiveViewers />
            </div>

            <div className="max-w-md mx-auto">
              <CountdownTimer targetDate={eventDate} />
            </div>

            <FOMOBadges ticketsLeft={ticketsLeft} />

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={scrollToForm}
                size="lg"
                className="text-lg px-10 py-7 bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300 font-bold shadow-glow animate-pulse-glow hover:scale-105"
                aria-label="Je m'inscris"
              >
                🔥 Je m'inscris maintenant
              </Button>
              
              <Button
                id="cta-reserver"
                size="lg"
                variant="outline"
                className="text-lg px-10 py-7 border-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground transition-all duration-300 font-bold animate-bounce-subtle hover:scale-105"
                aria-label="Réserver ma place"
              >
                💳 Je réserve ma place
              </Button>
            </div>

            {ticketsLeft !== null && ticketsLeft <= 50 && (
              <p className="text-lg md:text-xl font-bold text-accent animate-pulse shadow-urgent" aria-live="polite">
                ⚠️ Reste seulement {ticketsLeft} billets !
              </p>
            )}

            <p className="text-sm opacity-75 mt-4">
              Sans spam. Annulation en un clic.
            </p>

            <p className="text-sm opacity-75">
              Besoin d'aide ? WhatsApp / Appel : <a href="tel:0707889008" className="underline font-medium hover:text-primary transition-colors">07 07 88 90 08</a>
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof - Gallery */}
      <section className="py-16 md:py-24 bg-card/20">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Découvrez l'expérience
          </h2>
          <p className="text-center text-muted-foreground mb-12">
            Rejoignez ceux qui ont déjà fait le choix
          </p>
          
          <div className="mb-12">
            <SocialProof />
          </div>

          <ImageGallery images={galleryImages} />
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Benefits */}
      <Benefits />

      {/* Registration Form */}
      <section id="registration-form" className="py-16 md:py-24 bg-gradient-to-b from-background to-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">
              Inscrivez-vous maintenant
            </h2>
            <p className="text-center text-muted-foreground mb-8">
              Remplissez le formulaire pour réserver votre place
            </p>
            <RegistrationForm variant="footer" />
          </div>
        </div>
      </section>

      {/* FAQ / Event Details */}
      <FAQ />

      {/* Contact & Support */}
      <ContactSupport />

      {/* Sticky Urgency Bar */}
      <StickyUrgencyBar targetDate={eventDate} />

      {/* Footer */}
      <footer className="py-8 border-t border-border/50 bg-card/20">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm opacity-75">
            © 2025 • Prix : 25 000 FCFA • Contact : 07 07 88 90 08
          </p>
          <p className="text-center text-xs opacity-60 mt-2">
            Paiement sécurisé via Eventbrite
          </p>
        </div>
      </footer>
    </main>
  );
};

export default Index;
