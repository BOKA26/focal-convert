import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send } from "lucide-react";

/** Prépare le message dans la messagerie de l'administrateur : aucun service payant n'est nécessaire. */
export const EmailTab = () => {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const envoyer = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  return (
    <Card className="shadow-sm border-none bg-admin-card">
      <CardHeader>
        <CardTitle className="text-foreground">Écrire à un participant</CardTitle>
        <CardDescription>Le message s'ouvre dans votre messagerie, prêt à envoyer</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={envoyer} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="to">Destinataire</Label>
            <Input id="to" type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="email@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Sujet</Label>
            <Input id="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Votre invitation à l'événement" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" required rows={10} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Bonjour, voici votre invitation…" />
          </div>
          <Button type="submit" className="bg-admin-accent hover:bg-admin-accent/90">
            <Send className="w-4 h-4 mr-2" />
            Ouvrir dans ma messagerie
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
