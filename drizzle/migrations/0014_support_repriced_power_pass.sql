CREATE OR REPLACE FUNCTION public.enforce_resume_variant_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE saved_count integer;
BEGIN
  IF public.has_role(NEW.user_id, 'admin') THEN RETURN NEW; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text, 0));
  SELECT count(*) INTO saved_count FROM public.resume_versions v WHERE v.user_id = NEW.user_id;
  IF EXISTS (SELECT 1 FROM public.payments p WHERE p.user_id = NEW.user_id AND p.status = 'completed'
      AND p.plan = 'power_60' AND p.amount IN (19900, 29900) AND p.paid_at IS NOT NULL
      AND now() >= p.paid_at AND now() < p.paid_at + interval '60 days') THEN
    IF saved_count >= 4 THEN
      RAISE EXCEPTION 'Power Searcher allows one master resume plus three role variants. Edit an existing resume or delete a variant before saving another.';
    END IF;
    RETURN NEW;
  END IF;
  IF saved_count >= 1 THEN RAISE EXCEPTION 'Role variants need an active Power Searcher Pass'; END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.enforce_resume_variant_limit() FROM PUBLIC, anon, authenticated;