export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  billets: {
    Tables: {
      settings: {
        Row: {
          id: number;
          title: string | null;
          subtitle: string | null;
          event_date: string | null;
          price_text: string | null;
          hero_image: string | null;
          hero_video: string | null;
          places: number;
          updated_at: string | null;
        };
        Insert: {
          id?: number;
          title?: string | null;
          subtitle?: string | null;
          event_date?: string | null;
          price_text?: string | null;
          hero_image?: string | null;
          hero_video?: string | null;
          places?: number;
          updated_at?: string | null;
        };
        Update: {
          id?: number;
          title?: string | null;
          subtitle?: string | null;
          event_date?: string | null;
          price_text?: string | null;
          hero_image?: string | null;
          hero_video?: string | null;
          places?: number;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      registrations: {
        Row: {
          id: number;
          name: string;
          email: string;
          phone: string;
          quantity: number;
          consent: boolean;
          utm_params: string | null;
          ticket_code: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          email: string;
          phone: string;
          quantity?: number;
          consent?: boolean;
          utm_params?: string | null;
          ticket_code: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          email?: string;
          phone?: string;
          quantity?: number;
          consent?: boolean;
          utm_params?: string | null;
          ticket_code?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      places_restantes: { Args: Record<PropertyKey, never>; Returns: number };
      est_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      inscrire: { Args: { p_name: string; p_email: string; p_phone: string; p_quantity: number; p_consent: boolean; p_utm?: string }; Returns: Json };
      ma_reservation: { Args: { p_id: number; p_code: string }; Returns: Json };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
