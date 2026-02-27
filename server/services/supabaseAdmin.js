const { createClient } = require("@supabase/supabase-js");

function createSupabaseAdmin({ supabaseUrl, supabaseServiceRoleKey }) {
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { "X-Client-Info": "optaria-server" },
    },
  });
}

module.exports = { createSupabaseAdmin };

