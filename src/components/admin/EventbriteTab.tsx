import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getEventbriteTicketsLeft } from "@/lib/adminApi";
import { RefreshCw, Ticket } from "lucide-react";

export const EventbriteTab = () => {
  const [ticketsLeft, setTicketsLeft] = useState<number | null>(null);
  const [eventId, setEventId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const checkStock = async () => {
    setIsLoading(true);
    try {
      const data = await getEventbriteTicketsLeft();
      setTicketsLeft(data.left);
      setEventId(data.event_id);
      toast({
        title: "Stock vérifié",
        description: `Il reste ${data.left} places disponibles`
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

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-none bg-admin-card">
        <CardHeader>
          <CardTitle className="text-foreground">Eventbrite</CardTitle>
          <CardDescription>Vérifiez le stock de billets disponibles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {eventId && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium">Event ID:</span>
              <code className="px-2 py-1 bg-muted rounded">{eventId}</code>
            </div>
          )}

          <Button onClick={checkStock} disabled={isLoading} className="bg-admin-accent hover:bg-admin-accent/90">
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Vérifier le stock
          </Button>

          {ticketsLeft !== null && (
            <div className="flex items-center gap-3 p-6 border rounded-lg bg-admin-accent-light border-admin-accent/20">
              <div className="p-3 bg-admin-accent rounded-lg">
                <Ticket className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground font-medium">Places restantes</div>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-foreground">{ticketsLeft}</span>
                  <Badge 
                    className={ticketsLeft > 50 ? "bg-admin-success text-white" : ticketsLeft > 10 ? "bg-admin-warning text-foreground" : "bg-destructive text-white"}
                  >
                    {ticketsLeft > 50 ? "Stock OK" : ticketsLeft > 10 ? "Stock bas" : "Stock critique"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};