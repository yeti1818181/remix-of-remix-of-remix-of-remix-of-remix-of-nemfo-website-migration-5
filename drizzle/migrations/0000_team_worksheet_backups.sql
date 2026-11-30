CREATE TABLE public.team_worksheet_settings (
 id text PRIMARY KEY DEFAULT 'shared' CHECK (id = 'shared'),
 data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(data) = 'object' AND octet_length(data::text) <= 20000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.team_worksheet_settings TO authenticated;
GRANT ALL ON public.team_worksheet_settings TO service_role;
ALTER TABLE public.team_worksheet_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team reads worksheet settings" ON public.team_worksheet_settings FOR SELECT TO authenticated USING ((select public.is_team_member()));
CREATE POLICY "Team inserts worksheet settings" ON public.team_worksheet_settings FOR INSERT TO authenticated WITH CHECK ((select public.is_team_member()));
CREATE POLICY "Team updates worksheet settings" ON public.team_worksheet_settings FOR UPDATE TO authenticated USING ((select public.is_team_member())) WITH CHECK ((select public.is_team_member()));
CREATE TABLE public.team_worksheet_backups (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 reason text NOT NULL,
 payload jsonb NOT NULL
);
GRANT SELECT ON public.team_worksheet_backups TO authenticated;
GRANT ALL ON public.team_worksheet_backups TO service_role;
ALTER TABLE public.team_worksheet_backups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Managers read worksheet backups" ON public.team_worksheet_backups FOR SELECT TO authenticated USING ((select public.is_team_manager()));
CREATE INDEX team_worksheet_backups_created_idx ON public.team_worksheet_backups (created_at DESC, id);
CREATE FUNCTION public.capture_team_worksheet_backup(reason_text text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE backup_id uuid; oldest_id uuid; document jsonb;
BEGIN
 PERFORM pg_advisory_xact_lock(8263041);
 document := jsonb_build_object('format','nempo-team-worksheet','version',1,'createdAt',clock_timestamp(),
 'prices', COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.sort_order,p.id) FROM public.team_base_prices p),'[]'::jsonb),
 'packages', COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.created_at,p.id) FROM public.team_client_packages p),'[]'::jsonb),
 'settings', COALESCE((SELECT data FROM public.team_worksheet_settings WHERE id='shared'),'{}'::jsonb));
 IF (SELECT count(*) FROM public.team_worksheet_backups) >= 50 THEN
  SELECT id INTO oldest_id FROM public.team_worksheet_backups ORDER BY created_at,id LIMIT 1;
  UPDATE public.team_worksheet_backups SET id=gen_random_uuid(), created_at=clock_timestamp(),reason=reason_text,payload=document WHERE id=oldest_id RETURNING id INTO backup_id;
 ELSE
  INSERT INTO public.team_worksheet_backups(reason,payload) VALUES(reason_text,document) RETURNING id INTO backup_id;
 END IF;
 RETURN backup_id;
END $$;
REVOKE ALL ON FUNCTION public.capture_team_worksheet_backup(text) FROM PUBLIC, anon, authenticated;
CREATE FUNCTION public.auto_team_worksheet_backup() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF current_setting('nempo.restoring_worksheet',true) IS DISTINCT FROM 'yes' THEN
  PERFORM public.capture_team_worksheet_backup(TG_WHEN || ' ' || TG_OP || ' ' || TG_TABLE_NAME);
 END IF;
 RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.auto_team_worksheet_backup() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER worksheet_prices_before BEFORE INSERT OR UPDATE OR DELETE ON public.team_base_prices FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE TRIGGER worksheet_prices_after AFTER INSERT OR UPDATE OR DELETE ON public.team_base_prices FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE TRIGGER worksheet_packages_before BEFORE INSERT OR UPDATE OR DELETE ON public.team_client_packages FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE TRIGGER worksheet_packages_after AFTER INSERT OR UPDATE OR DELETE ON public.team_client_packages FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE TRIGGER worksheet_settings_before BEFORE INSERT OR UPDATE OR DELETE ON public.team_worksheet_settings FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE TRIGGER worksheet_settings_after AFTER INSERT OR UPDATE OR DELETE ON public.team_worksheet_settings FOR EACH STATEMENT EXECUTE FUNCTION public.auto_team_worksheet_backup();
CREATE FUNCTION public.create_team_worksheet_backup() RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT public.is_team_manager() THEN RAISE EXCEPTION 'Pengelola tim diperlukan'; END IF;
 RETURN public.capture_team_worksheet_backup('MANUAL');
END $$;
REVOKE ALL ON FUNCTION public.create_team_worksheet_backup() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_team_worksheet_backup() TO authenticated;
CREATE FUNCTION public.restore_team_worksheet_backup(document jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT public.is_team_manager() THEN RAISE EXCEPTION 'Pengelola tim diperlukan'; END IF;
 IF octet_length(document::text) > 5242880 OR document->>'format' IS DISTINCT FROM 'nempo-team-worksheet' OR document->>'version' IS DISTINCT FROM '1'
 OR jsonb_typeof(document->'prices') IS DISTINCT FROM 'array' OR jsonb_typeof(document->'packages') IS DISTINCT FROM 'array'
 OR jsonb_typeof(document->'settings') IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Berkas cadangan tidak valid'; END IF;
 IF jsonb_array_length(document->'prices') > 10000 OR jsonb_array_length(document->'packages') > 10000 THEN RAISE EXCEPTION 'Cadangan terlalu besar'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_populate_recordset(NULL::public.team_base_prices, document->'prices') p WHERE p.price < 0)
 OR EXISTS (SELECT 1 FROM jsonb_populate_recordset(NULL::public.team_client_packages, document->'packages') p WHERE p.total < 0 OR p.pax < 1 OR p.access_hash !~ '^[a-f0-9]{64}$' OR jsonb_typeof(p.facilities) IS DISTINCT FROM 'array') THEN RAISE EXCEPTION 'Isi cadangan tidak valid'; END IF;
 PERFORM pg_advisory_xact_lock(8263041);
 PERFORM public.capture_team_worksheet_backup('BEFORE RESTORE');
 PERFORM set_config('nempo.restoring_worksheet','yes',true);
 INSERT INTO public.team_base_prices SELECT * FROM jsonb_populate_recordset(NULL::public.team_base_prices, document->'prices')
 ON CONFLICT(id) DO UPDATE SET category=EXCLUDED.category,item=EXCLUDED.item,details=EXCLUDED.details,price=EXCLUDED.price,unit=EXCLUDED.unit,notes=EXCLUDED.notes,sort_order=EXCLUDED.sort_order,updated_at=now();
 INSERT INTO public.team_client_packages SELECT * FROM jsonb_populate_recordset(NULL::public.team_client_packages, document->'packages')
 ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,client=EXCLUDED.client,pax=EXCLUDED.pax,total=EXCLUDED.total,facilities=EXCLUDED.facilities,access_hash=EXCLUDED.access_hash,active=EXCLUDED.active;
 INSERT INTO public.team_worksheet_settings(id,data,updated_at) VALUES ('shared',document->'settings',now()) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,updated_at=EXCLUDED.updated_at;
 PERFORM set_config('nempo.restoring_worksheet','no',true);
 PERFORM public.capture_team_worksheet_backup('AFTER RESTORE');
END $$;
REVOKE ALL ON FUNCTION public.restore_team_worksheet_backup(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.restore_team_worksheet_backup(jsonb) TO authenticated;
SELECT public.capture_team_worksheet_backup('INITIAL');