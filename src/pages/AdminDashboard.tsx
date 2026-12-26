import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ContentTab } from "@/components/admin/ContentTab";
import { RegistrationsTab } from "@/components/admin/RegistrationsTab";
import { EmailTab } from "@/components/admin/EmailTab";
import { PlacesTab } from "@/components/admin/PlacesTab";
import { adminLogout, estAdmin } from "@/lib/adminApi";
import { LogOut, Settings, Users, Mail, Ticket, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("content");
  const [pret, setPret] = useState(false);

  useEffect(() => {
    estAdmin().then((ok) => (ok ? setPret(true) : navigate("/admin")));
  }, [navigate]);

  const handleLogout = async () => {
    await adminLogout();
    navigate("/admin");
  };

  const navItems = [
    { id: "content", label: "Contenu", icon: Settings },
    { id: "registrations", label: "Inscriptions", icon: Users },
    { id: "email", label: "Email", icon: Mail },
    { id: "places", label: "Places", icon: Ticket },
  ];

  if (!pret) return <div className="min-h-screen flex items-center justify-center bg-admin-bg">Vérification de l'accès…</div>;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-admin-bg">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-admin-accent flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-sidebar-primary-foreground">Admin</h2>
              <p className="text-xs text-sidebar-foreground">Panel de contrôle</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 grid grid-cols-2 gap-2 md:block md:space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                activeTab === item.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Button 
            onClick={handleLogout} 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Se déconnecter
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-border sticky top-0 z-10">
          <div className="px-4 md:px-8 py-6">
            <h1 className="text-3xl font-bold text-foreground">
              {navItems.find(item => item.id === activeTab)?.label}
            </h1>
          </div>
        </header>

        <div className="p-4 md:p-8">
          {activeTab === "content" && <ContentTab />}
          {activeTab === "registrations" && <RegistrationsTab />}
          {activeTab === "email" && <EmailTab />}
          {activeTab === "places" && <PlacesTab />}
        </div>
      </main>
    </div>
  );
}