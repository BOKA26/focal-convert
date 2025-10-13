import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { toast } from "sonner";

interface DownloadReceiptButtonProps {
  fullName: string;
  ticketCode: string;
  phoneE164: string;
  eventTitle?: string;
  eventWhen?: string;
  eventWhere?: string;
  replayInfo?: string;
  disabled?: boolean;
}

export const DownloadReceiptButton = ({
  fullName,
  ticketCode,
  phoneE164,
  eventTitle = "Événement exclusif — Entrepreneurs CI",
  eventWhen = "Samedi 18/10/2025 — 20h (Afrique/Abidjan)",
  eventWhere = "En ligne",
  replayInfo = "Rediffusion disponible 48h",
  disabled = false,
}: DownloadReceiptButtonProps) => {
  const handleDownload = async () => {
    if (!ticketCode) {
      toast.error("Code billet indisponible");
      return;
    }

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Colors - Using gradient-like effect with amber tones
      const primaryColor = "#F59E0B"; // amber-500
      const lightAmber = "#FDE68A"; // amber-200
      const darkBg = "#78350F"; // amber-900
      const textDark = "#000000";
      const textGray = "#6B7280";

      // Decorative header with gradient effect
      pdf.setFillColor("#F59E0B");
      pdf.rect(0, 0, 210, 50, "F");
      
      // Add subtle decoration bars
      pdf.setFillColor("#FDE68A");
      pdf.rect(0, 0, 210, 3, "F");
      pdf.rect(0, 47, 210, 3, "F");
      
      pdf.setTextColor("#000000");
      pdf.setFontSize(28);
      pdf.setFont("helvetica", "bold");
      pdf.text("RÉCÉPISSÉ • BILLET", 105, 22, { align: "center" });
      pdf.setFontSize(24);
      pdf.text("D'INSCRIPTION", 105, 38, { align: "center" });

      // Event details section with better spacing
      let yPos = 65;
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(textDark);
      pdf.text(eventTitle, 105, yPos, { align: "center" });

      yPos += 12;
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textGray);
      pdf.text(`📅 ${eventWhen}`, 105, yPos, { align: "center" });
      
      yPos += 7;
      pdf.text(`📍 ${eventWhere}`, 105, yPos, { align: "center" });

      // Premium ticket card with shadow effect
      yPos += 18;
      
      // Shadow effect
      pdf.setFillColor(220, 220, 220);
      pdf.roundedRect(22, yPos + 2, 170, 55, 8, 8, "F");
      
      // Main card with gradient border
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(20, yPos, 170, 55, 8, 8, "F");
      pdf.setDrawColor("#F59E0B");
      pdf.setLineWidth(3);
      pdf.roundedRect(20, yPos, 170, 55, 8, 8, "S");
      
      yPos += 14;
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textGray);
      pdf.text("Votre billet", 105, yPos, { align: "center" });

      yPos += 16;
      pdf.setFontSize(36);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor("#F59E0B");
      pdf.text(ticketCode, 105, yPos, { align: "center" });

      yPos += 12;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textGray);
      pdf.text("Code à présenter à l'entrée", 105, yPos, { align: "center" });

      // Participant section with icon box
      yPos += 25;
      
      // Icon box background
      pdf.setFillColor(253, 230, 138); // light amber
      pdf.roundedRect(20, yPos - 8, 170, 28, 5, 5, "F");
      
      pdf.setFontSize(13);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(textDark);
      pdf.text("👤 Participant", 28, yPos);

      yPos += 10;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textDark);
      pdf.text(`Nom : ${fullName}`, 28, yPos);

      yPos += 7;
      pdf.text(`Téléphone : ${phoneE164}`, 28, yPos);

      // QR Code
      // Option check-in future: remplacer par une URL du type:
      // const qrPayload = `https://tondomaine.ci/checkin?code=${ticketCode}`;
      const qrPayload = JSON.stringify({
        ticket: ticketCode,
        name: fullName,
        phone: phoneE164,
      });

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 500,
        margin: 1,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });

      // QR Code with decorative frame
      const qrSize = 55;
      const qrX = 105 - qrSize / 2;
      yPos += 18;
      
      // QR frame
      pdf.setDrawColor("#F59E0B");
      pdf.setLineWidth(2);
      pdf.roundedRect(qrX - 3, yPos - 3, qrSize + 6, qrSize + 6, 5, 5, "S");
      
      pdf.addImage(qrDataUrl, "PNG", qrX, yPos, qrSize, qrSize);

      // Replay info with background
      yPos += qrSize + 15;
      pdf.setFillColor(253, 230, 138);
      pdf.roundedRect(30, yPos - 6, 150, 12, 5, 5, "F");
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor("#78350F");
      pdf.text(`🔗 ${replayInfo}`, 105, yPos, { align: "center" });

      // Decorative footer
      yPos += 18;
      pdf.setDrawColor("#F59E0B");
      pdf.setLineWidth(0.5);
      pdf.line(40, yPos, 170, yPos);
      
      yPos += 8;
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textGray);
      pdf.text("Pour toute question, contactez le support", 105, yPos, { align: "center" });
      
      // Bottom decoration
      pdf.setFillColor("#F59E0B");
      pdf.rect(0, 287, 210, 3, "F");

      // Save with clean filename
      const cleanTicketCode = ticketCode.replace(/[^a-zA-Z0-9]/g, "_");
      pdf.save(`Billet_${cleanTicketCode}.pdf`);

      toast.success("Billet téléchargé avec succès !");

      // Ouvrir WhatsApp après le téléchargement pour partager le billet
      setTimeout(() => {
        const message = encodeURIComponent(
          `🎫 Mon billet pour l'événement !\n\nCode: ${ticketCode}\nNom: ${fullName}\n\nJ'ai hâte d'y participer ! 🎉`
        );
        const whatsappNumber = "225564945806";
        window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
      }, 500);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Erreur lors de la génération du PDF");
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-center text-muted-foreground">
        Télécharge ton reçu (PDF) pour le conserver sur ton téléphone.
      </p>
      <Button
        onClick={handleDownload}
        disabled={disabled || !ticketCode}
        className="w-full rounded-xl px-4 py-2 bg-amber-500 text-black font-semibold hover:bg-amber-400"
        title={!ticketCode ? "Code billet indisponible" : "Télécharger le billet en PDF"}
      >
        <Download className="h-4 w-4 mr-2" />
        Télécharger mon billet (PDF)
      </Button>
    </div>
  );
};
