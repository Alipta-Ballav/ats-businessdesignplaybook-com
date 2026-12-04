ALTER TABLE public.pass_scans ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'rescore';
ALTER TABLE public.pass_scans ADD CONSTRAINT pass_scans_kind_check CHECK (kind IN ('rescore','job_match'));