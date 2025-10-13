import { supabase } from "@/integrations/supabase/client";

const getAuthHeader = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const adminLogin = async (password: string) => {
  const { data, error } = await supabase.functions.invoke('admin-login', {
    body: { password }
  });
  
  if (error) throw error;
  if (data.token) {
    localStorage.setItem('adminToken', data.token);
  }
  return data;
};

export const adminLogout = () => {
  localStorage.removeItem('adminToken');
};

export const getSettings = async () => {
  const { data, error } = await supabase.functions.invoke('admin-settings-get', {
    headers: getAuthHeader()
  });
  
  if (error) throw error;
  return data;
};

export const updateSettings = async (settings: any) => {
  const { data, error } = await supabase.functions.invoke('admin-settings-update', {
    body: settings,
    headers: getAuthHeader()
  });
  
  if (error) throw error;
  return data;
};

export const getRegistrations = async (limit = 50, offset = 0) => {
  const { data, error } = await supabase.functions.invoke('admin-registrations', {
    headers: getAuthHeader(),
    body: { limit, offset }
  });
  
  if (error) throw error;
  return data;
};

export const sendEmail = async (to: string, subject: string, html: string) => {
  const { data, error } = await supabase.functions.invoke('admin-email-send', {
    body: { to, subject, html },
    headers: getAuthHeader()
  });
  
  if (error) throw error;
  return data;
};

export const getEventbriteTicketsLeft = async () => {
  const { data, error } = await supabase.functions.invoke('admin-eventbrite', {
    headers: getAuthHeader()
  });
  
  if (error) throw error;
  return data;
};