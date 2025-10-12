import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";

const resendApiKey = Deno.env.get("RESEND_API_KEY");
const twilioAccountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
const twilioAuthToken = Deno.env.get("TWILIO_AUTH_TOKEN");
const twilioWhatsappFrom = Deno.env.get("TWILIO_WHATSAPP_FROM") || "whatsapp:+14155238886";
const twilioContentSid = Deno.env.get("TWILIO_CONTENT_SID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ResendRequest {
  registration_id: number;
  method: "whatsapp" | "email";
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { registration_id, method }: ResendRequest = await req.json();

    console.log("Resending ticket:", { registration_id, method });

    // Get registration data
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: registration, error: dbError } = await supabase
      .from("registrations")
      .select("*")
      .eq("id", registration_id)
      .single();

    if (dbError || !registration) {
      console.error("Registration not found:", dbError);
      throw new Error("Inscription introuvable");
    }

    if (method === "whatsapp") {
      // Resend via WhatsApp
      const ticketMessage = `🎟️ Billet confirmé — Code: ${registration.ticket_code}\n📅 18/10/2025 20h (Abidjan)\n🔗 Replay 48h pour les inscrits`;

      const requestBody: Record<string, string> = {
        From: twilioWhatsappFrom,
        To: `whatsapp:${registration.phone}`,
      };

      if (twilioContentSid) {
        requestBody.ContentSid = twilioContentSid;
        requestBody.ContentVariables = JSON.stringify({
          "1": "18/10/2025",
          "2": "20h"
        });
      } else {
        requestBody.Body = ticketMessage;
      }

      const twilioResponse = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            "Authorization": `Basic ${btoa(`${twilioAccountSid}:${twilioAuthToken}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams(requestBody).toString(),
        }
      );

      if (!twilioResponse.ok) {
        const twilioError = await twilioResponse.json();
        console.error("WhatsApp error:", twilioError);
        throw new Error("Erreur WhatsApp");
      }

      const twilioData = await twilioResponse.json();
      console.log("WhatsApp resent to:", registration.phone);
      console.log("Twilio Message SID:", twilioData.sid);
      console.log("Twilio Status:", twilioData.status);
    } else if (method === "email") {
      // Resend via Email
      const emailHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .ticket-box { background: white; border: 2px dashed #667eea; padding: 30px; margin: 20px 0; border-radius: 8px; text-align: center; }
              .code { font-size: 36px; font-weight: bold; color: #667eea; margin: 20px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🎟️ Votre billet</h1>
              <p>Bonjour <strong>${registration.name}</strong>,</p>
              <div class="ticket-box">
                <p>Code billet</p>
                <div class="code">${registration.ticket_code}</div>
                <p>Présentez ce code à l'entrée</p>
              </div>
              <p><strong>📅 Détails :</strong></p>
              <p>Date : 18/10/2025 à 20h<br>Lieu : Abidjan<br>🔗 Replay disponible 48h</p>
            </div>
          </body>
        </html>
      `;

      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Billets Événement <onboarding@resend.dev>",
          to: [registration.email],
          subject: "🎟️ Votre billet pour l'événement",
          html: emailHtml,
        }),
      });

      if (!emailResponse.ok) {
        const emailError = await emailResponse.json();
        console.error("Email error:", emailError);
        throw new Error("Erreur email");
      }

      console.log("Email resent to:", registration.email);
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in resend-ticket:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
