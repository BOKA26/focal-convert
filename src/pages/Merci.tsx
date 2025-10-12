import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { DownloadReceiptButton } from "@/components/DownloadReceiptButton";
import { normalizePhoneCI } from "@/lib/phoneUtils";

export default function Merci() {
  const [searchParams] = useSearchParams();
  const registrationId = searchParams.get("id");
  const ticketCode = searchParams.get("code");
  const [registration, setRegistration] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchRegistration = async () => {
      if (!registrationId) {
        setLoading(false);
        return;
      }

      try {
        if (ticketCode) {
          const { data, error } = await supabase.functions.invoke("get-registration", {
            body: {
              registration_id: parseInt(registrationId),
              ticket_code: ticketCode,
            },
          });
          if (error) throw error;
          setRegistration(data);
        } else {
          const { data, error } = await supabase
            .from("registrations")
            .select("*")
            .eq("id", parseInt(registrationId))
            .maybeSingle();
          if (error) throw error;
          if (data) setRegistration(data);
        }
      } catch (error) {
        console.error("Error fetching registration:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger votre inscription",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRegistration();
  }, [registrationId, ticketCode, toast]);

  const handleWhatsAppContact = () => {
    const message = encodeURIComponent("Bonjour, je viens de m'inscrire à l'événement !");
    const whatsappNumber = "2250706050403"; // Remplace par ton numéro
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-destructive">Inscription introuvable</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Impossible de trouver votre inscription.
            </p>
            <Link to="/">
              <Button className="w-full">Retour à l'accueil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 flex items-center justify-center">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center px-4 sm:px-6">
          <div className="text-5xl sm:text-6xl mb-3 sm:mb-4">🎉</div>
          <CardTitle className="text-2xl sm:text-3xl">Inscription confirmée !</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 sm:space-y-6 px-4 sm:px-6">
          <div className="bg-card border-2 border-dashed border-primary rounded-lg p-4 sm:p-6 text-center">
            <p className="text-xs sm:text-sm text-muted-foreground mb-2">Votre billet</p>
            <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">
              {registration.ticket_code}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Code à présenter à l'entrée
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-lg font-medium">
              Bonjour {registration.name} 👋
            </p>
            <p className="text-muted-foreground text-sm sm:text-base">
              Votre billet a été envoyé sur WhatsApp au <strong>{registration.phone}</strong>
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-3 sm:p-4 space-y-1.5 sm:space-y-2">
            <p className="font-medium text-sm sm:text-base">📅 Détails de l'événement</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Date : 18/10/2025 à 20h</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Lieu : Abidjan</p>
            <p className="text-xs sm:text-sm text-muted-foreground">🔗 Replay disponible 48h</p>
          </div>

          <DownloadReceiptButton
            fullName={registration.name}
            ticketCode={registration.ticket_code}
            phoneE164={normalizePhoneCI(registration.phone)}
            eventTitle="Événement exclusif — Entrepreneurs CI"
            eventWhen="Samedi 18/10/2025 — 20h (Afrique/Abidjan)"
            eventWhere="Abidjan"
            replayInfo="Rediffusion disponible 48h"
          />

          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-center text-muted-foreground">
              Une question ? Contacte-nous directement
            </p>
            <Button
              variant="outline"
              onClick={handleWhatsAppContact}
              className="w-full text-sm sm:text-base"
            >
              💬 Écrire sur WhatsApp
            </Button>
          </div>

          <Link to="/" className="block">
            <Button variant="secondary" className="w-full">
              Retour à l'accueil
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
