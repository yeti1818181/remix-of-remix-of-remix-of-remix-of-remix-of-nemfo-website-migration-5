ALTER TABLE public.team_client_packages ADD COLUMN options jsonb NOT NULL DEFAULT '[]'::jsonb
  CHECK (jsonb_typeof(options)='array' AND jsonb_array_length(options) <= 3 AND pg_column_size(options) < 100000);
DROP FUNCTION public.open_team_client_package(text);
CREATE FUNCTION public.open_team_client_package(code text)
 RETURNS TABLE(id uuid, name text, client text, pax integer, total numeric, facilities jsonb, options jsonb)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $f$
  SELECT p.id, p.name, p.client, p.pax, p.total, p.facilities, p.options FROM public.team_client_packages p
  WHERE p.active AND char_length(code) BETWEEN 1 AND 40 AND p.access_hash = encode(sha256(convert_to(code, 'UTF8')), 'hex')
  LIMIT 1
$f$;
REVOKE ALL ON FUNCTION public.open_team_client_package(text) FROM public;
GRANT EXECUTE ON FUNCTION public.open_team_client_package(text) TO anon, authenticated, service_role;
DO $$ DECLARE d text; BEGIN
  d := pg_get_functiondef('public.restore_team_worksheet_backup'::regproc);
  d := replace(d, 'active=EXCLUDED.active;', 'active=EXCLUDED.active,options=EXCLUDED.options;');
  EXECUTE d;
END $$;