DROP POLICY IF EXISTS "candidate applies to open job" ON public.applications;
CREATE POLICY "candidate applies to open job" ON public.applications FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = candidate_user_id
  AND override_status IS NULL AND override_rationale IS NULL AND override_at IS NULL
  AND EXISTS (SELECT 1 FROM public.jobs j WHERE j.id = applications.job_id AND j.is_open)
);