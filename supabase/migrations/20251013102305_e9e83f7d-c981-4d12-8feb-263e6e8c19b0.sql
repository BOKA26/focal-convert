-- Add quantity column to registrations table
ALTER TABLE public.registrations 
ADD COLUMN IF NOT EXISTS quantity integer DEFAULT 1 NOT NULL;

-- Add constraint to ensure quantity is between 1 and 10
ALTER TABLE public.registrations 
ADD CONSTRAINT quantity_check CHECK (quantity >= 1 AND quantity <= 10);