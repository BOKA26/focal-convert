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

    const { to, subject, html } = await req.json();
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      throw new Error('RESEND_API_KEY not configured');
    }

    const mailFrom = Deno.env.get('MAIL_FROM') || 'onboarding@resend.dev';

    // Call Resend API directly
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [to],
        subject,
        html,
      }),
    });

    const emailResponse = await response.json();
    
    if (!response.ok) {
      console.error('Resend API error:', emailResponse);
      throw new Error(emailResponse.message || 'Failed to send email');
    }

    console.log('Email sent successfully:', emailResponse);

    return new Response(
      JSON.stringify({ success: true, data: emailResponse }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in admin-email-send:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});