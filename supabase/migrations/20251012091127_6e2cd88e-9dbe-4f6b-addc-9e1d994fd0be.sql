-- Allow public read access to registrations
-- This is needed so users can view their confirmation page after registering
CREATE POLICY "Anyone can view registrations"
ON public.registrations
FOR SELECT
USING (true);