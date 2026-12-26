import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { getRegistrations } from "@/lib/adminApi";
import { Download, RefreshCw } from "lucide-react";

export const RegistrationsTab = () => {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const loadRegistrations = async () => {
    setIsLoading(true);
    try {
      const data = await getRegistrations(100, 0);
      setRegistrations(data.registrations || []);
      setTotal(data.total || 0);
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
    loadRegistrations();
  }, []);

  const exportCSV = () => {
    const headers = ['Nom', 'Email', 'Téléphone', 'Places', 'Code du billet', 'Date'];
    const rows = registrations.map(r => [
      r.name || '',
      r.email || '',
      r.phone || '',
      r.quantity,
      r.ticket_code,
      new Date(r.created_at).toLocaleString('fr-FR')
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`).join(','))
      .join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `inscriptions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: "Export réussi",
      description: `${registrations.length} inscriptions exportées`
    });
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-none bg-admin-card">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-foreground">Inscriptions</CardTitle>
              <CardDescription>{total} inscription(s) totale(s)</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadRegistrations} variant="outline" size="sm" disabled={isLoading} className="border-border">
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>
              <Button onClick={exportCSV} size="sm" disabled={registrations.length === 0} className="bg-admin-accent hover:bg-admin-accent/90">
                <Download className="w-4 h-4 mr-2" />
                Exporter CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Places</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Date d'inscription</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      Aucune inscription pour le moment
                    </TableCell>
                  </TableRow>
                ) : (
                  registrations.map((reg) => (
                    <TableRow key={reg.id}>
                      <TableCell className="font-medium">{reg.name}</TableCell>
                      <TableCell>{reg.email}</TableCell>
                      <TableCell>{reg.phone}</TableCell>
                      <TableCell>{reg.quantity}</TableCell>
                      <TableCell className="font-mono">{reg.ticket_code}</TableCell>
                      <TableCell>{new Date(reg.created_at).toLocaleString('fr-FR')}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};