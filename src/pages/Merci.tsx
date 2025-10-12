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
  const [resending, setResending] = useState<"whatsapp" | "email" | null>(null);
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

  const handleResendWhatsApp = async () => {
    if (!registration) return;
    
    setResending("whatsapp");
    try {
      const { error } = await supabase.functions.invoke("resend-ticket", {
        body: {
          registration_id: registration.id,
          method: "whatsapp",
        },
      });

      if (error) throw error;

      toast({
        title: "Billet renvoyé ✅",
        description: "Vérifiez votre WhatsApp",
      });
    } catch (error) {
      console.error("Resend WhatsApp error:", error);
      toast({
        title: "Erreur",
        description: "Impossible de renvoyer sur WhatsApp",
        variant: "destructive",
      });
    } finally {
      setResending(null);
    }
  };

  const handleResendEmail = async () => {
    if (!registration) return;
    
    setResending("email");
    try {
      const { error } = await supabase.functions.invoke("resend-ticket", {
        body: {
          registration_id: registration.id,
          method: "email",
        },
      });

      if (error) throw error;

      toast({
        title: "Email envoyé ✅",
        description: "Vérifiez votre boîte de réception",
      });
    } catch (error) {
      console.error("Resend email error:", error);
      toast({
        title: "Erreur",
        description: "Impossible de renvoyer par email",
        variant: "destructive",
      });
    } finally {
      setResending(null);
    }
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
    <div className="min-h-screen bg-background p-4 flex items-center justify-center">
      <Card className="max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <CardTitle className="text-3xl">Inscription confirmée !</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-card border-2 border-dashed border-primary rounded-lg p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Votre billet</p>
            <div className="text-4xl font-bold text-primary mb-2">
              {registration.ticket_code}
            </div>
            <p className="text-sm text-muted-foreground">
              Code à présenter à l'entrée
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-lg font-medium">
              Bonjour {registration.name} 👋
            </p>
            <p className="text-muted-foreground">
              Votre billet a été envoyé sur WhatsApp au <strong>{registration.phone}</strong>
            </p>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 space-y-2">
            <p className="font-medium text-yellow-900 dark:text-yellow-100">⚠️ WhatsApp Sandbox Twilio</p>
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              Si vous ne recevez pas le message, envoyez d'abord <strong>"join &lt;code&gt;"</strong> au numéro Twilio sandbox WhatsApp pour activer la réception.
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-300">
              Le numéro sandbox est généralement : +1 415 523 8886
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <p className="font-medium">📅 Détails de l'événement</p>
            <p className="text-sm text-muted-foreground">Date : 18/10/2025 à 20h</p>
            <p className="text-sm text-muted-foreground">Lieu : Abidjan</p>
            <p className="text-sm text-muted-foreground">🔗 Replay disponible 48h</p>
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
            <p className="text-sm text-center text-muted-foreground">
              Vous n'avez pas reçu votre billet ?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={handleResendWhatsApp}
                disabled={resending !== null}
              >
                {resending === "whatsapp" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Renvoyer sur WhatsApp"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleResendEmail}
                disabled={resending !== null}
              >
                {resending === "email" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Renvoyer par email"
                )}
              </Button>
            </div>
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
