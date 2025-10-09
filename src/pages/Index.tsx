import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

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
        const eventId = '1148172267059'; // À remplacer par votre ID Eventbrite réel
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

  const scrollToReservation = () => {
    document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero Section - Conversion-focused */}
      <section className="relative min-h-screen flex items-center justify-center">
        <div className="container mx-auto px-4 py-16 relative z-10 max-w-4xl">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Réserve ta place maintenant — offre limitée
            </h1>

            <p className="text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              Événement exclusif — 18 octobre 2025 à 20h. Prix : 25 000 FCFA.
            </p>

            <Button
              id="cta-reserver"
              size="lg"
              className="text-lg px-10 py-7 bg-primary text-primary-foreground hover:bg-accent transition-all duration-300 font-bold shadow-glow"
              aria-label="Réserver ma place"
            >
              Je réserve ma place
            </Button>

            {ticketsLeft !== null && ticketsLeft <= 50 && (
              <p className="text-base md:text-lg font-bold text-accent animate-pulse" aria-live="polite">
                ⚠️ Reste seulement {ticketsLeft} billets !
              </p>
            )}

            <p className="text-sm opacity-75 mt-4">
              Besoin d'aide ? WhatsApp / Appel : <a href="tel:0707889008" className="underline font-medium hover:text-primary transition-colors">07 07 88 90 08</a>
            </p>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-6 border-t border-border/50">
        <div className="container mx-auto px-4">
          <p className="text-center text-xs opacity-75">
            © 2025 • Contact : 07 07 88 90 08
          </p>
        </div>
      </footer>
    </main>
  );
};

export default Index;
