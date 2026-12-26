import { createClient } from "@supabase/supabase-js";

// Client-side anon credentials only. Never place a service-role key in this file.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://mbniynyvcxzspjmzgovp.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
