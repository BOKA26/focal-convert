import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";

const resendApiKey = Deno.env.get("RESEND_API_KEY");
const eventbriteApiKey = Deno.env.get("EVENTBRITE_API_KEY");
const eventbriteEventId = Deno.env.get("EVENTBRITE_EVENT_ID");
const twilioAccountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
const twilioAuthToken = Deno.env.get("TWILIO_AUTH_TOKEN");
const twilioWhatsappFrom = Deno.env.get("TWILIO_WHATSAPP_FROM");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RegistrationData {
  name: string;
  email: string;
  phone: string;
  consent: boolean;
  utm_params?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, phone, consent, utm_params }: RegistrationData = await req.json();

    console.log("Processing registration for:", email);

    // 1. Create Eventbrite order for free ticket
    const [firstName, ...lastNameParts] = name.split(" ");
    const lastName = lastNameParts.join(" ") || firstName;

    let eventbriteOrderId = null;
    
    try {
      // Create order with free ticket on Eventbrite
      const orderResponse = await fetch(
        `https://www.eventbriteapi.com/v3/orders/`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${eventbriteApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            event_id: eventbriteEventId,
            email: email,
            first_name: firstName,
            last_name: lastName,
            cell_phone: phone,
          }),
        }
      );

      if (orderResponse.ok) {
        const orderData = await orderResponse.json();
        eventbriteOrderId = orderData.id;
        console.log("Eventbrite order created:", eventbriteOrderId);
      } else {
        const errorData = await orderResponse.json();
        console.error("Eventbrite order creation failed:", errorData);
        // Continue without Eventbrite - user still gets registered
      }
    } catch (ebError) {
      console.error("Eventbrite error (continuing anyway):", ebError);
      // Continue - we'll still save to database and send email
    }

    // 2. Save to database
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error: dbError } = await supabase.from("registrations").insert({
      name,
      email,
      phone,
      consent,
      utm_params,
    });

    if (dbError) {
      console.error("Database error:", dbError);
      throw dbError;
    }

    console.log("Registration saved to database");

    // 3. Send confirmation email via Resend API
    const eventDate = new Date("2025-03-15T09:00:00");
    const eventDetails = {
      date: eventDate.toLocaleDateString("fr-FR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: "09h00 - 18h00",
      location: "Centre de Formation Professionnelle, Douala",
      whatsapp: "+237 6 XX XX XX XX",
    };

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .ticket-box { background: white; border: 2px dashed #667eea; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
            .info-row { margin: 10px 0; }
            .label { font-weight: bold; color: #667eea; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Inscription confirmée !</h1>
            </div>
            <div class="content">
              <p>Bonjour <strong>${name}</strong>,</p>
              
              <p>Merci de vous être inscrit(e) ! Votre place est maintenant <strong>réservée et confirmée</strong>.</p>
              
              <div class="ticket-box">
                <h2 style="margin-top: 0; color: #667eea;">📅 Détails de l'événement</h2>
                <div class="info-row">
                  <span class="label">Date:</span> ${eventDetails.date}
                </div>
                <div class="info-row">
                  <span class="label">Horaire:</span> ${eventDetails.time}
                </div>
                <div class="info-row">
                  <span class="label">Lieu:</span> ${eventDetails.location}
                </div>
              </div>

              <h3>🎫 Votre ticket Eventbrite</h3>
              <p>Votre ticket a été généré automatiquement. Vous recevrez un email séparé d'Eventbrite avec:</p>
              <ul>
                <li>Votre billet électronique avec QR code</li>
                <li>Instructions d'accès détaillées</li>
                <li>Informations pratiques</li>
              </ul>

              <p><strong>Important:</strong> Présentez votre QR code (sur mobile ou imprimé) à l'entrée de l'événement.</p>

              <h3>💬 Besoin d'aide ?</h3>
              <p>Contactez-nous sur WhatsApp: <strong>${eventDetails.whatsapp}</strong></p>

              <p style="margin-top: 30px;">À très bientôt ! 🚀</p>
            </div>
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
        reply_to: "orso.aka28@gmail.com",
        to: [email],
        subject: "✅ Votre inscription est confirmée !",
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const emailError = await emailResponse.json();
      console.error("Email error:", emailError);
      // Don't throw - registration is still successful
    } else {
      console.log("Confirmation email sent successfully");
    }

    // 4. Send WhatsApp message via Twilio
    try {
      const whatsappMessage = `🎉 *Inscription confirmée !*

Bonjour ${name},

Votre place est maintenant *réservée et confirmée* pour l'événement.

📅 *Détails de l'événement :*
• Date : ${eventDetails.date}
• Horaire : ${eventDetails.time}
• Lieu : ${eventDetails.location}

🎫 *Votre ticket :*
Vous recevrez un email d'Eventbrite avec votre billet électronique et QR code. Présentez-le à l'entrée de l'événement.

💬 Besoin d'aide ? Contactez-nous au ${eventDetails.whatsapp}

À très bientôt ! 🚀`;

      const twilioResponse = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            "Authorization": `Basic ${btoa(`${twilioAccountSid}:${twilioAuthToken}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            From: `whatsapp:${twilioWhatsappFrom}`,
            To: `whatsapp:${phone}`,
            Body: whatsappMessage,
          }).toString(),
        }
      );

      if (!twilioResponse.ok) {
        const twilioError = await twilioResponse.json();
        console.error("WhatsApp error:", twilioError);
        // Don't throw - registration is still successful
      } else {
        console.log("WhatsApp message sent successfully to:", phone);
      }
    } catch (whatsappError) {
      console.error("WhatsApp sending error:", whatsappError);
      // Continue - registration is still successful
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Inscription réussie ! Vérifiez vos emails.",
        eventbrite_order_id: eventbriteOrderId,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in register-attendee function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Une erreur est survenue" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
