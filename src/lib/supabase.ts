import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// A aplicação continua a funcionar em modo demonstração enquanto as chaves não forem configuradas.
export const supabase = url && key ? createClient(url, key) : null;
