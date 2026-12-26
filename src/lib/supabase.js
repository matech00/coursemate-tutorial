import { createClient } from "@supabase/supabase-js";

// Client-side anon credentials only. Never place a service-role key in this file.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://mbniynyvcxzspjmzgovp.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJmbWJuaXlueXZjeHpzcGptemdvdnAiLCJyZWYiOiJtYm5peW55dmN4enNwam16Z292cCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzg1MDE2OTE5LCJleHAiOjIxMDA1OTI5MTl9.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
