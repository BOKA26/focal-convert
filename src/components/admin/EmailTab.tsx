import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { sendEmail } from "@/lib/adminApi";
import { Send, Eye } from "lucide-react";

export const EmailTab = () => {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { toast } = useToast();

  const handleSend = async () => {
    if (!to || !subject || !html) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs",
        variant: "destructive"
      });
      return;
    }

    setIsSending(true);
    try {
      await sendEmail(to, subject, html);
      toast({
        title: "Email envoyé",
        description: `Email envoyé avec succès à ${to}`
      });
      // Clear form
      setTo("");
      setSubject("");
      setHtml("");
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-none bg-admin-card">
        <CardHeader>
          <CardTitle className="text-foreground">Envoyer un email</CardTitle>
          <CardDescription>Envoyez des emails personnalisés aux participants</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="to">Destinataire</Label>
            <Input
              id="to"
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="email@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Sujet</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Votre invitation à l'événement"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="html">Contenu HTML</Label>
            <Textarea
              id="html"
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              placeholder="<h1>Bonjour</h1><p>Voici votre invitation...</p>"
              rows={10}
              className="font-mono text-sm"
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSend} disabled={isSending} className="bg-admin-accent hover:bg-admin-accent/90">
              <Send className="w-4 h-4 mr-2" />
              {isSending ? "Envoi..." : "Envoyer"}
            </Button>
            <Button onClick={() => setPreviewOpen(true)} variant="outline" className="border-border">
              <Eye className="w-4 h-4 mr-2" />
              Prévisualiser
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Prévisualisation de l'email</DialogTitle>
            <DialogDescription>Sujet : {subject || "(aucun sujet)"}</DialogDescription>
          </DialogHeader>
          <div 
            className="border rounded p-4 bg-white text-black"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};