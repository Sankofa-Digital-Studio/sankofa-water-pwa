-- Pause writes first. Keep target coordinates, unique IDs and evidence for replay.
BEGIN;
DROP FUNCTION public.record_field_stage(uuid,uuid,integer,numeric,numeric,numeric);
ALTER TABLE public.repair_tickets DROP CONSTRAINT field_target_coordinate_pair;
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM public.field_grants_005 LOOP
    IF r.privilege_type NOT IN ('INSERT','UPDATE') OR r.grantee NOT IN ('anon','authenticated')
       OR r.table_name NOT IN ('ticket_stage_completions','repair_tickets') THEN
      RAISE EXCEPTION 'Unexpected grant snapshot';
    END IF;
    EXECUTE format('GRANT %s ON public.%I TO %I %s',r.privilege_type,r.table_name,r.grantee,
      CASE WHEN r.is_grantable='YES' THEN 'WITH GRANT OPTION' ELSE '' END);
  END LOOP;
END $$;
DROP TABLE public.field_grants_005;
COMMIT;
