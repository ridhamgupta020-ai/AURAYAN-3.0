import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders });

  try {
    const { code, subtotal_cents } = await req.json();
    const normalized = String(code ?? '').trim().toUpperCase();
    const subtotal = Number(subtotal_cents ?? 0);

    if (!normalized || !Number.isFinite(subtotal) || subtotal < 0) {
      return new Response(JSON.stringify({ valid: false, message: 'Enter a valid coupon code.' }), { status: 400, headers: corsHeaders });
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { data: coupon, error } = await adminClient
      .from('coupons')
      .select('code, description, discount_type, discount_value, min_subtotal_cents, max_uses, used_count, starts_at, expires_at, is_active')
      .eq('code', normalized)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !coupon) {
      return new Response(JSON.stringify({ valid: false, message: 'Coupon code not found or inactive.' }), { status: 200, headers: corsHeaders });
    }

    const now = Date.now();
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
      return new Response(JSON.stringify({ valid: false, message: 'Coupon is not active yet.' }), { status: 200, headers: corsHeaders });
    }
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
      return new Response(JSON.stringify({ valid: false, message: 'Coupon has expired.' }), { status: 200, headers: corsHeaders });
    }
    if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
      return new Response(JSON.stringify({ valid: false, message: 'Coupon usage limit reached.' }), { status: 200, headers: corsHeaders });
    }
    if (subtotal < coupon.min_subtotal_cents) {
      return new Response(JSON.stringify({ valid: false, message: `Minimum order value is $${(coupon.min_subtotal_cents / 100).toFixed(0)}.` }), { status: 200, headers: corsHeaders });
    }

    const discount_cents =
      coupon.discount_type === 'percentage'
        ? Math.floor((subtotal * coupon.discount_value) / 100)
        : Math.min(coupon.discount_value, subtotal);

    return new Response(
      JSON.stringify({ valid: true, code: coupon.code, description: coupon.description, discount_cents }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }), { status: 500, headers: corsHeaders });
  }
});
