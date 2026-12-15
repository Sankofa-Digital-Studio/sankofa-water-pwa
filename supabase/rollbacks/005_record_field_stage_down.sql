-- Manual rollback for 005_record_field_stage.sql. NOT auto-applied (name does not sort as a forward migration).
-- Restores the exact grants that 005 captured in public.field_grants_005, then removes 005 objects.
-- Run only after deploying app code that no longer calls record_field_stage.
BEGIN;

DO $$
DECLARE g record;
BEGIN
  IF to_regclass('public.field_grants_005') IS NULL THEN
    RAISE EXCEPTION 'public.field_grants_005 missing: cannot restore original grants safely';
  END IF;
  FOR g IN SELECT * FROM public.field_grants_005 LOOP
    EXECUTE format('GRANT %s ON public.%I TO %I%s', g.privilege_type, g.table_name, g.grantee,
      CASE WHEN g.is_grantable = 'YES' THEN ' WITH GRANT OPTION' ELSE '' END);
  END LOOP;
END $$;

DROP FUNCTION IF EXISTS public.record_field_stage(uuid, uuid, integer, numeric, numeric, numeric);
DROP INDEX IF EXISTS public.ticket_stage_field_event_idx;
ALTER TABLE public.ticket_stage_completions DROP COLUMN IF EXISTS field_event_id;
ALTER TABLE public.repair_tickets
  DROP CONSTRAINT IF EXISTS field_target_coordinate_pair,
  DROP COLUMN IF EXISTS field_target_lat,
  DROP COLUMN IF EXISTS field_target_lng;
DROP TABLE public.field_grants_005;

COMMIT;
