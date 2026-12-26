import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getSettings, updateSettings } from "@/lib/adminApi";
import { Save, RefreshCw } from "lucide-react";

export const ContentTab = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    event_date: "",
    price_text: "",
    hero_image: "",
    hero_video: "",
    places: "100",
  });

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await getSettings();
      setFormData({
        title: data.title || "",
        subtitle: data.subtitle || "",
        event_date: data.event_date?.slice(0, 16) || "",
        price_text: data.price_text || "",
        hero_image: data.hero_image || "",
        hero_video: data.hero_video || "",
        places: String(data.places),
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSettings({
        ...formData,
        // Abidjan est à l'heure universelle
        event_date: formData.event_date ? `${formData.event_date}:00Z` : null,
        places: Math.max(0, parseInt(formData.places) || 0),
      });
      toast({
        title: "Enregistré",
        description: "Les modifications ont été enregistrées et actualisées"
      });
      // Auto-refresh after save
      await loadSettings();
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-none bg-admin-card">
        <CardHeader>
          <CardTitle className="text-foreground">Contenu de la landing page</CardTitle>
          <CardDescription>Modifiez le contenu principal de votre événement</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Titre principal</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Réserve ta place maintenant"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subtitle">Sous-titre</Label>
            <Textarea
              id="subtitle"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              placeholder="Date et détails de l'événement"
              rows={2}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event_date">Date et heure (Abidjan)</Label>
              <Input
                id="event_date"
                type="datetime-local"
                value={formData.event_date}
                onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price_text">Prix</Label>
              <Input
                id="price_text"
                value={formData.price_text}
                onChange={(e) => setFormData({ ...formData, price_text: e.target.value })}
                placeholder="25 000 FCFA"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="places">Nombre de places</Label>
            <Input
              id="places"
              type="number"
              min="0"
              value={formData.places}
              onChange={(e) => setFormData({ ...formData, places: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero_image">Image hero (URL)</Label>
            <Input
              id="hero_image"
              value={formData.hero_image}
              onChange={(e) => setFormData({ ...formData, hero_image: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero_video">Vidéo hero (URL, optionnel)</Label>
            <Input
              id="hero_video"
              value={formData.hero_video}
              onChange={(e) => setFormData({ ...formData, hero_video: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving} className="bg-admin-accent hover:bg-admin-accent/90">
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? "Enregistrement..." : "Enregistrer"}
            </Button>
            <Button onClick={loadSettings} variant="outline" disabled={isLoading} className="border-border">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualiser
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};