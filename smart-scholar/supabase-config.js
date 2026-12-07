
const SUPABASE_URL = "https://jkurnenasqzatevzjgon.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pw4kFhXGIB7-Ditevcrwpg_WfDxtVEu";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("SMART SCHOLAR: Supabase connection initialized.");
