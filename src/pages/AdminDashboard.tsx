import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContentTab } from "@/components/admin/ContentTab";
import { RegistrationsTab } from "@/components/admin/RegistrationsTab";
import { EmailTab } from "@/components/admin/EmailTab";
import { EventbriteTab } from "@/components/admin/EventbriteTab";
import { adminLogout } from "@/lib/adminApi";
import { LogOut, Settings, Users, Mail, Ticket } from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate("/admin");
    }
  }, [navigate]);

  const handleLogout = () => {
    adminLogout();
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Administration</h1>
          <Button onClick={handleLogout} variant="ghost" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Se déconnecter
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="content" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="content">
              <Settings className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Contenu</span>
            </TabsTrigger>
            <TabsTrigger value="registrations">
              <Users className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Inscriptions</span>
            </TabsTrigger>
            <TabsTrigger value="email">
              <Mail className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Email</span>
            </TabsTrigger>
            <TabsTrigger value="eventbrite">
              <Ticket className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Eventbrite</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="content">
            <ContentTab />
          </TabsContent>

          <TabsContent value="registrations">
            <RegistrationsTab />
          </TabsContent>

          <TabsContent value="email">
            <EmailTab />
          </TabsContent>

          <TabsContent value="eventbrite">
            <EventbriteTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}