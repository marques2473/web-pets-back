require("dotenv").config();
const { createClient } = require("@supabase/supabase-js"); // usa uma variavel createClient pra usar o supabase
const WebSocket = require("ws");

const supabaseUrl = process.env.DATABASE_URL;
const supabaseKey = process.env.API_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  realtime: {
    transport: WebSocket,
  },
});

module.exports = supabase;
