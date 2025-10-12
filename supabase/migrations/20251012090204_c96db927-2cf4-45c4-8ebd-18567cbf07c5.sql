-- Add ticket_code column to registrations table
ALTER TABLE public.registrations 
ADD COLUMN IF NOT EXISTS ticket_code TEXT UNIQUE;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_registrations_ticket_code ON public.registrations(ticket_code);

-- Add comment
COMMENT ON COLUMN public.registrations.ticket_code IS 'Unique 8-character hex ticket code for WhatsApp confirmation';