CREATE TABLE public.free_scan_log (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visitor text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.free_scan_log TO service_role;
ALTER TABLE public.free_scan_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX free_scan_log_visitor_time ON public.free_scan_log (visitor, created_at);