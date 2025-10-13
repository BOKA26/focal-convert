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
      <Card>
        <CardHeader>
          <CardTitle>Eventbrite</CardTitle>
          <CardDescription>Vérifiez le stock de billets disponibles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {eventId && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium">Event ID:</span>
              <code className="px-2 py-1 bg-muted rounded">{eventId}</code>
            </div>
          )}

          <Button onClick={checkStock} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Vérifier le stock
          </Button>

          {ticketsLeft !== null && (
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 bg-primary/10 rounded">
                <Ticket className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Places restantes</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">{ticketsLeft}</span>
                  <Badge variant={ticketsLeft > 50 ? "default" : ticketsLeft > 10 ? "secondary" : "destructive"}>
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