import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CACHE_DURATION_MS = 120000; // 2 minutes cache

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const eventId = Deno.env.get('EVENTBRITE_EVENT_ID');
    const apiKey = Deno.env.get('EVENTBRITE_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

    // Check if force refresh is requested
    let forceRefresh = false;
    try {
      const body = await req.json();
      forceRefresh = body?.forceRefresh === true;
    } catch {
      // No body or invalid JSON, continue with default behavior
    }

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

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error('Missing Supabase configuration');
      // Continue without caching if Supabase not configured
    }

    const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;
    const cacheKey = `tickets-${eventId}`;
    const now = new Date();

    // Check cache first if Supabase is available and not forcing refresh
    if (supabase && !forceRefresh) {
      const { data: cached } = await supabase
        .from('api_cache')
        .select('data')
        .eq('key', cacheKey)
        .gt('expires_at', now.toISOString())
        .maybeSingle();

      if (cached?.data) {
        console.log('Returning cached ticket data');
        return new Response(
          JSON.stringify(cached.data),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    if (forceRefresh) {
      console.log('Force refresh requested, bypassing cache for event:', eventId);
    } else {
      console.log('Cache miss, fetching fresh data for event:', eventId);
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

    const result = { left };

    // Store in cache if Supabase is available
    if (supabase && left !== null) {
      const expiresAt = new Date(now.getTime() + CACHE_DURATION_MS);
      await supabase.from('api_cache').upsert({
        key: cacheKey,
        data: result,
        cached_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      });
    }

    return new Response(
      JSON.stringify(result),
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
