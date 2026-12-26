import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { DownloadReceiptButton } from "@/components/DownloadReceiptButton";
import { dateLisible } from "@/lib/evenement";
import { normalizePhoneCI } from "@/lib/phoneUtils";

export default function Merci() {
  const [searchParams] = useSearchParams();
  const registrationId = searchParams.get("id");
  const ticketCode = searchParams.get("code");
  const [registration, setRegistration] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quand, setQuand] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const fetchRegistration = async () => {
      if (!registrationId) {
        setLoading(false);
        return;
      }

      try {
        const [billet, reglages] = await Promise.all([
          supabase.rpc("ma_reservation", { p_id: parseInt(registrationId), p_code: ticketCode ?? "" }),
          supabase.from("settings").select("event_date").order("id", { ascending: false }).limit(1).maybeSingle(),
        ]);
        if (billet.error) throw billet.error;
        setRegistration(billet.data);
        setQuand(dateLisible(reglages.data?.event_date));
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
    const whatsappNumber = "225564945806";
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
              {registration.quantity} place(s) réservée(s) au <strong>{registration.phone}</strong>. Téléchargez votre billet ou gardez le code ci-dessus.
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-3 sm:p-4 space-y-1.5 sm:space-y-2">
            <p className="font-medium text-sm sm:text-base">📅 Détails de l'événement</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Date : {quand}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Lieu : Abidjan</p>
            <p className="text-xs sm:text-sm text-muted-foreground">🔗 Replay disponible 48h</p>
          </div>

          <DownloadReceiptButton
            fullName={registration.name}
            ticketCode={registration.ticket_code}
            phoneE164={normalizePhoneCI(registration.phone)}
            eventTitle="Événement exclusif — Entrepreneurs CI"
            eventWhen={`${quand} (heure d'Abidjan)`}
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
