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

      // Colors
      const primaryColor = "#F59E0B"; // amber-500
      const darkBg = "#1F2937";
      const textDark = "#111827";

      // Header
      pdf.setFillColor(primaryColor);
      pdf.rect(0, 0, 210, 40, "F");
      
      pdf.setTextColor(textDark);
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.text("RÉCÉPISSÉ • BILLET", 105, 18, { align: "center" });
      pdf.text("D'INSCRIPTION", 105, 30, { align: "center" });

      // Event details
      let yPos = 55;
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(textDark);
      pdf.text(eventTitle, 105, yPos, { align: "center" });

      yPos += 10;
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text(`📅 ${eventWhen}`, 105, yPos, { align: "center" });
      
      yPos += 7;
      pdf.text(`📍 ${eventWhere}`, 105, yPos, { align: "center" });

      // Ticket Card
      yPos += 15;
      pdf.setDrawColor(primaryColor);
      pdf.setLineWidth(2);
      pdf.roundedRect(20, yPos, 170, 50, 5, 5, "S");
      
      yPos += 12;
      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text("Votre billet", 105, yPos, { align: "center" });

      yPos += 15;
      pdf.setFontSize(32);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(primaryColor);
      pdf.text(ticketCode, 105, yPos, { align: "center" });

      yPos += 10;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100, 100, 100);
      pdf.text("Code à présenter à l'entrée", 105, yPos, { align: "center" });

      // Participant section
      yPos += 20;
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(textDark);
      pdf.text("👤 Participant", 20, yPos);

      yPos += 8;
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text(`Nom : ${fullName}`, 25, yPos);

      yPos += 7;
      pdf.text(`Téléphone : ${phoneE164}`, 25, yPos);

      // QR Code
      // Option check-in future: remplacer par une URL du type:
      // const qrPayload = `https://tondomaine.ci/checkin?code=${ticketCode}`;
      const qrPayload = JSON.stringify({
        ticket: ticketCode,
        name: fullName,
        phone: phoneE164,
      });

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 400,
        margin: 2,
        color: {
          dark: textDark,
          light: "#FFFFFF",
        },
      });

      const qrSize = 50;
      const qrX = 105 - qrSize / 2;
      yPos += 15;
      pdf.addImage(qrDataUrl, "PNG", qrX, yPos, qrSize, qrSize);

      // Replay info
      yPos += qrSize + 10;
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`🔗 ${replayInfo}`, 105, yPos, { align: "center" });

      // Footer
      yPos += 10;
      pdf.setFontSize(9);
      pdf.text("Pour toute question, contactez le support", 105, yPos, { align: "center" });

      // Save with clean filename
      const cleanTicketCode = ticketCode.replace(/[^a-zA-Z0-9]/g, "_");
      pdf.save(`Billet_${cleanTicketCode}.pdf`);

      toast.success("Billet téléchargé avec succès !");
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
