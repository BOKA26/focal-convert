import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";

const resendApiKey = Deno.env.get("RESEND_API_KEY");
const eventbriteApiKey = Deno.env.get("EVENTBRITE_API_KEY");
const eventbriteEventId = Deno.env.get("EVENTBRITE_EVENT_ID");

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
    const eventbriteResponse = await fetch(
      `https://www.eventbriteapi.com/v3/events/${eventbriteEventId}/ticket_classes/`,
      {
        headers: {
          "Authorization": `Bearer ${eventbriteApiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!eventbriteResponse.ok) {
      throw new Error(`Eventbrite API error: ${eventbriteResponse.statusText}`);
    }

    const ticketClasses = await eventbriteResponse.json();
    const freeTicketClass = ticketClasses.ticket_classes?.find((tc: any) => tc.free === true);

    if (!freeTicketClass) {
      throw new Error("No free ticket class found for this event");
    }

    // Create attendee on Eventbrite
    const [firstName, ...lastNameParts] = name.split(" ");
    const lastName = lastNameParts.join(" ") || firstName;

    const attendeeResponse = await fetch(
      `https://www.eventbriteapi.com/v3/events/${eventbriteEventId}/attendees/`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${eventbriteApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ticket_class_id: freeTicketClass.id,
          profile: {
            email,
            first_name: firstName,
            last_name: lastName,
            cell_phone: phone,
          },
        }),
      }
    );

    if (!attendeeResponse.ok) {
      const errorData = await attendeeResponse.json();
      console.error("Eventbrite attendee creation error:", errorData);
      throw new Error(`Failed to create Eventbrite attendee: ${attendeeResponse.statusText}`);
    }

    const attendeeData = await attendeeResponse.json();
    console.log("Eventbrite attendee created:", attendeeData.id);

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
        from: "Event Registration <onboarding@resend.dev>",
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

    return new Response(
      JSON.stringify({
        success: true,
        message: "Inscription réussie ! Vérifiez vos emails.",
        attendee_id: attendeeData.id,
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
