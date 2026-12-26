import { supabase } from "@/integrations/supabase/client";

/** Connecté ET inscrit comme administrateur de ce site. */
export const estAdmin = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return false;
  const { data } = await supabase.rpc("est_admin");
  return data === true;
};

export const adminLogin = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("E-mail ou mot de passe incorrect");
  if (!(await estAdmin())) {
    await supabase.auth.signOut();
    throw new Error("Ce compte n'a pas accès à l'administration");
  }
};

export const adminLogout = () => supabase.auth.signOut();

export const getSettings = async () => {
  const { data, error } = await supabase.from("settings").select("*").order("id", { ascending: false }).limit(1).single();
  if (error) throw error;
  return data;
};

export const updateSettings = async (champs: { title: string; subtitle: string; event_date: string | null; price_text: string; hero_image: string; hero_video: string; places: number }) => {
  const { id } = await getSettings();
  const { data, error } = await supabase
    .from("settings")
    .update({ ...champs, hero_image: champs.hero_image || null, hero_video: champs.hero_video || null, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("Modification refusée : reconnectez-vous.");
};

export const getRegistrations = async (limit = 50, offset = 0) => {
  const { data, count, error } = await supabase
    .from("registrations")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return { registrations: data, total: count ?? 0 };
};

export const getPlacesRestantes = async () => {
  const { data, error } = await supabase.rpc("places_restantes");
  if (error) throw error;
  return data;
};
