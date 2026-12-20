import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CANCELLABLE_STATES = new Set(['pending', 'confirmed', 'processing', 'packed']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401, headers: corsHeaders });

    const { order_id, reason } = await req.json();
    if (!order_id || !reason || String(reason).trim().length < 4) {
      return new Response(JSON.stringify({ error: 'Order ID and cancellation reason are required.' }), { status: 400, headers: corsHeaders });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: order } = await adminClient
      .from('orders')
      .select('id, user_id, order_number, fulfillment_status')
      .eq('id', order_id)
      .single();

    if (!order || order.user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'Order not found.' }), { status: 404, headers: corsHeaders });
    }
    if (!CANCELLABLE_STATES.has(order.fulfillment_status)) {
      return new Response(JSON.stringify({ error: 'Orders already dispatched cannot be cancelled.' }), { status: 409, headers: corsHeaders });
    }

    const { error: updateErr } = await adminClient
      .from('orders')
      .update({ fulfillment_status: 'cancelled', cancellation_reason: String(reason).trim() })
      .eq('id', order_id);

    if (updateErr) throw updateErr;

    await adminClient.from('order_status_history').insert({
      order_id,
      from_status: order.fulfillment_status,
      to_status: 'cancelled',
      note: String(reason).trim(),
      changed_by: user.id,
    });

    // Restock reserved/sold units back to inventory
    const { data: items } = await adminClient.from('order_items').select('variant_id, quantity').eq('order_id', order_id);
    for (const item of items ?? []) {
      const { data: inv } = await adminClient.from('inventory').select('quantity_on_hand').eq('variant_id', item.variant_id).single();
      if (inv) {
        await adminClient.from('inventory').update({ quantity_on_hand: inv.quantity_on_hand + item.quantity }).eq('variant_id', item.variant_id);
        await adminClient.from('inventory_movements').insert({
          variant_id: item.variant_id,
          movement_type: 'release',
          quantity_delta: item.quantity,
          reference_order_id: order_id,
          reason: `Customer cancellation for ${order.order_number}`,
          actor_id: user.id,
        });
      }
    }

    return new Response(JSON.stringify({ cancelled: true, order_id }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }), { status: 500, headers: corsHeaders });
  }
});
