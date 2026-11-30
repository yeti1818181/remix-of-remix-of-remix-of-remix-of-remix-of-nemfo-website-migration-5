CREATE OR REPLACE FUNCTION public.restore_team_worksheet_backup(document jsonb) RETURNS void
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
 WITH source AS (SELECT * FROM jsonb_populate_recordset(NULL::public.team_base_prices, document->'prices')),
 matches AS (
 SELECT p.id AS old_id,s.id AS new_id FROM public.team_base_prices p JOIN source s ON p.category=s.category AND p.item=s.item AND p.details=s.details
 WHERE NOT EXISTS (SELECT 1 FROM public.team_base_prices other WHERE other.id=s.id)
 AND (SELECT count(*) FROM source same WHERE same.category=s.category AND same.item=s.item AND same.details=s.details)=1
 AND (SELECT count(*) FROM public.team_base_prices same WHERE same.category=p.category AND same.item=p.item AND same.details=p.details)=1
 ) UPDATE public.team_base_prices p SET id=m.new_id FROM matches m WHERE p.id=m.old_id;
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