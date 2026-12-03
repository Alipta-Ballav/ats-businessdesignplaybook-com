CREATE TABLE public.resume_conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 resume_key text NOT NULL,
 messages jsonb NOT NULL DEFAULT '[]'::jsonb,
 revision integer NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, resume_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_conversations TO authenticated;
GRANT ALL ON public.resume_conversations TO service_role;
ALTER TABLE public.resume_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read conversations" ON public.resume_conversations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Owners create conversations" ON public.resume_conversations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners update conversations" ON public.resume_conversations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners delete conversations" ON public.resume_conversations FOR DELETE TO authenticated USING (auth.uid() = user_id);