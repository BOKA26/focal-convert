import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const eventId = Deno.env.get('EVENTBRITE_EVENT_ID');
    const apiKey = Deno.env.get('EVENTBRITE_API_KEY');

    if (!eventId || !apiKey) {
      console.error('Missing EVENTBRITE_EVENT_ID or EVENTBRITE_API_KEY');
      return new Response(
        JSON.stringify({ left: null, error: 'Configuration manquante' }),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const response = await fetch(
      `https://www.eventbriteapi.com/v3/events/${eventId}/?expand=ticket_classes`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      console.error('Eventbrite API error:', response.status, await response.text());
      return new Response(
        JSON.stringify({ left: null }),
        { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await response.json();
    const ticketClass = data.ticket_classes?.[0];
    
    let left = null;
    if (ticketClass) {
      const total = ticketClass.quantity_total ?? 0;
      const sold = ticketClass.quantity_sold ?? 0;
      left = total - sold;
      console.log(`Tickets: ${sold}/${total} sold, ${left} remaining`);
    }

    return new Response(
      JSON.stringify({ left }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error in tickets-left function:', error);
    return new Response(
      JSON.stringify({ left: null }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
