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

    const body = await req.json();
    const { title, subtitle, event_date, price_text, hero_image, hero_video, colors } = body;

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if settings exist
    const { data: existing } = await supabase
      .from('settings')
      .select('id')
      .limit(1)
      .single();

    let result;
    if (existing) {
      // Update existing
      result = await supabase
        .from('settings')
        .update({
          title,
          subtitle,
          event_date,
          price_text,
          hero_image,
          hero_video,
          colors,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
        .single();
    } else {
      // Insert new
      result = await supabase
        .from('settings')
        .insert({
          title,
          subtitle,
          event_date,
          price_text,
          hero_image,
          hero_video,
          colors
        })
        .select()
        .single();
    }

    if (result.error) throw result.error;

    console.log('Settings updated successfully');
    return new Response(
      JSON.stringify(result.data),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in admin-settings-update:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});