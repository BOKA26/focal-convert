import { Phone, MessageCircle, Shield, Lock, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ContactSupport = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Besoin d'aide ?
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              size="lg"
              variant="outline"
              className="text-lg"
              asChild
            >
              <a href="tel:0564945806" className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Appeler
              </a>
            </Button>
            <Button
              size="lg"
              className="text-lg bg-green-600 hover:bg-green-700"
              asChild
            >
              <a 
                href="https://wa.me/2250564945806" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <p className="text-sm text-muted-foreground">Paiement sécurisé</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Lock className="w-8 h-8 text-primary" />
              <p className="text-sm text-muted-foreground">Données protégées</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Headphones className="w-8 h-8 text-primary" />
              <p className="text-sm text-muted-foreground">Support réactif</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
