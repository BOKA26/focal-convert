import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import * as jose from "https://deno.land/x/jose@v5.2.0/index.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const verifyToken = async (authHeader: string | null): Promise<boolean> => {
  if (!authHeader?.startsWith('Bearer ')) return false;
  
  try {
    const token = authHeader.substring(7);
    const jwtSecret = Deno.env.get('JWT_SECRET');
    if (!jwtSecret) return false;
    
    const secret = new TextEncoder().encode(jwtSecret);
    await jose.jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const isAuthorized = await verifyToken(req.headers.get('authorization'));
    if (!isAuthorized) {
      return new Response(
        JSON.stringify({ error: 'Non autorisé' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const eventId = Deno.env.get('EVENTBRITE_EVENT_ID');
    const apiKey = Deno.env.get('EVENTBRITE_API_KEY');

    if (!eventId || !apiKey) {
      throw new Error('Eventbrite credentials not configured');
    }

    const response = await fetch(
      `https://www.eventbriteapi.com/v3/events/${eventId}/?expand=ticket_classes`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Eventbrite API error: ${response.status}`);
    }

    const data = await response.json();
    
    let left = 0;
    if (data.ticket_classes && data.ticket_classes.length > 0) {
      for (const ticketClass of data.ticket_classes) {
        const available = (ticketClass.quantity_total || 0) - (ticketClass.quantity_sold || 0);
        left += available;
      }
    }

    console.log(`Eventbrite tickets left: ${left}`);

    return new Response(
      JSON.stringify({ left, event_id: eventId }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in admin-eventbrite:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});