import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.75.0";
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

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .order('id', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    // Return default values if no settings found
    const settings = data || {
      title: 'Réserve ta place maintenant — offre limitée',
      subtitle: '18 octobre 2025, 20h — Prix : 25 000 FCFA',
      event_date: '2025-10-18T20:00:00Z',
      price_text: '25 000 FCFA',
      hero_image: null,
      hero_video: null,
      colors: { bg: '#0B0B0F', text: '#FFFFFF', cta: '#F3BB0B', ctaHover: '#E5560B' }
    };

    return new Response(
      JSON.stringify(settings),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in admin-settings-get:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});