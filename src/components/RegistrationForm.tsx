import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import { normalizePhoneCI } from "@/lib/phoneUtils";
import { useNavigate } from "react-router-dom";

interface RegistrationFormProps {
  onSuccess?: () => void;
  variant?: "hero" | "footer";
}

// Validation schema for secure input handling
const registrationSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100, "Le nom est trop long"),
  email: z.string().trim().email("Email invalide").max(255, "Email trop long"),
  phone: z.string().trim().min(8, "Téléphone invalide"),
  consent: z.boolean().refine(val => val === true, "Vous devez accepter d'être contacté·e"),
});

// Sanitize UTM parameters to prevent XSS
const sanitizeUtmParams = (search: string): string => {
  const validUtmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const params = new URLSearchParams(search);
  const safeParams: Record<string, string> = {};
  
  validUtmKeys.forEach(key => {
    const value = params.get(key);
    if (value) {
      // Remove any HTML tags and limit length
      safeParams[key] = value.replace(/<[^>]*>/g, '').substring(0, 100);
    }
  });
  
  return JSON.stringify(safeParams);
};

export const RegistrationForm = ({ onSuccess, variant = "footer" }: RegistrationFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    quantity: 1,
    consent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Block submission if consent not checked
    if (!formData.consent) {
      toast({
        title: "Consentement requis",
        description: "Vous devez accepter d'être contacté·e pour continuer",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Validate input data with Zod schema
      const validationResult = registrationSchema.safeParse({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        consent: formData.consent,
      });
      
      // Validate quantity
      if (formData.quantity < 1 || formData.quantity > 10) {
        toast({
          title: "Quantité invalide",
          description: "Vous devez choisir entre 1 et 10 tickets",
          variant: "destructive",
        });
        return;
      }

      if (!validationResult.success) {
        const firstError = validationResult.error.errors[0];
        toast({
          title: "Données invalides",
          description: firstError.message,
          variant: "destructive",
        });
        return;
      }

      // Normalize phone to E.164 format (+225...)
      const normalizedPhone = normalizePhoneCI(validationResult.data.phone);

      // Sanitize UTM parameters before storing
      const safeUtmParams = sanitizeUtmParams(window.location.search);

      const { data, error } = await supabase.functions.invoke("register-attendee", {
        body: {
          name: validationResult.data.name,
          email: validationResult.data.email,
          phone: normalizedPhone,
          quantity: formData.quantity,
          consent: validationResult.data.consent,
          utm_params: safeUtmParams,
        },
      });

      if (error) {
        const isDuplicate = data?.error === 'DUPLICATE_REGISTRATION' || /409|duplicate/i.test(String(error?.message || ''));
        if (isDuplicate) {
          toast({
            title: 'Inscription déjà existante',
            description: data?.message || 'Une inscription existe déjà avec cet email ou téléphone.',
            variant: 'destructive',
          });
          setIsSubmitting(false);
          return;
        }
        console.error('Registration invoke error:', error, data);
        toast({
          title: "Inscription indisponible",
          description: "Une erreur est survenue. Réessayez dans un instant.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      // Show success and redirect to thank you page
      toast({
        title: "Billet envoyé sur WhatsApp ✅",
        description: "Vérifiez votre WhatsApp pour votre billet",
      });

      setFormData({ name: "", email: "", phone: "", quantity: 1, consent: false });
      
      // Redirect to thank you page with registration ID and ticket code
      if (data?.registration_id && data?.ticket_code) {
        navigate(`/merci?id=${data.registration_id}&code=${encodeURIComponent(data.ticket_code)}`);
      } else if (data?.registration_id) {
        navigate(`/merci?id=${data.registration_id}`);
      }
      
      onSuccess?.();
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Inscription indisponible",
        description: "Une erreur est survenue. Réessayez dans un instant.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCompact = variant === "hero";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full" id="registration-form">
      <div className="space-y-4">
        <div>
          <Label htmlFor={`name-${variant}`} className="text-foreground font-medium">
            Nom complet *
          </Label>
          <Input
            id={`name-${variant}`}
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ex: Kouassi Jean"
            className="mt-2 bg-card border-border text-foreground"
          />
        </div>

        <div>
          <Label htmlFor={`email-${variant}`} className="text-foreground font-medium">
            Email *
          </Label>
          <Input
            id={`email-${variant}`}
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="exemple@email.com"
            className="mt-2 bg-card border-border text-foreground"
          />
        </div>

        <div>
          <Label htmlFor={`phone-${variant}`} className="text-foreground font-medium">
            Téléphone *
          </Label>
          <Input
            id={`phone-${variant}`}
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+225 07 07 88 90 08"
            className="mt-2 bg-card border-border text-foreground"
          />
        </div>

        <div>
          <Label htmlFor={`quantity-${variant}`} className="text-foreground font-medium">
            Nombre de tickets *
          </Label>
          <Input
            id={`quantity-${variant}`}
            type="number"
            required
            min="1"
            max="10"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
            className="mt-2 bg-card border-border text-foreground"
          />
          <p className="text-xs text-muted-foreground mt-1">Maximum 10 tickets par inscription</p>
        </div>

        <div className="flex items-start space-x-2">
          <Checkbox
            id={`consent-${variant}`}
            checked={formData.consent}
            onCheckedChange={(checked) => setFormData({ ...formData, consent: checked as boolean })}
          />
          <Label
            htmlFor={`consent-${variant}`}
            className="text-sm text-muted-foreground leading-tight cursor-pointer"
          >
            J'accepte d'être contacté·e par WhatsApp/Email *
          </Label>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className={`w-full font-medium ${
          isCompact ? "py-6" : "py-7"
        } bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-300`}
      >
        {isSubmitting ? "Inscription en cours..." : "Je m'inscris"}
      </Button>

      <p className="text-xs text-center text-muted-foreground">
        Sans spam. Annulation en un clic.
      </p>
    </form>
  );
};
