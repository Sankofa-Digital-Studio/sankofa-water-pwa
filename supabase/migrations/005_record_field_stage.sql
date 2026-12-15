BEGIN;

ALTER TABLE public.repair_tickets
  ADD COLUMN IF NOT EXISTS field_target_lat numeric CHECK (field_target_lat BETWEEN -90 AND 90),
  ADD COLUMN IF NOT EXISTS field_target_lng numeric CHECK (field_target_lng BETWEEN -180 AND 180),
  ADD CONSTRAINT field_target_coordinate_pair CHECK ((field_target_lat IS NULL) = (field_target_lng IS NULL));
ALTER TABLE public.ticket_stage_completions ADD COLUMN IF NOT EXISTS field_event_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS ticket_stage_field_event_idx
  ON public.ticket_stage_completions (field_event_id) WHERE field_event_id IS NOT NULL;

CREATE TABLE public.field_grants_005 AS
SELECT table_name, grantee, privilege_type, is_grantable
FROM information_schema.role_table_grants
WHERE table_schema='public' AND grantee IN ('authenticated','anon')
AND ((table_name='repair_tickets' AND privilege_type='UPDATE')
 OR (table_name='ticket_stage_completions' AND privilege_type IN ('INSERT','UPDATE')));
REVOKE ALL ON public.field_grants_005 FROM PUBLIC, anon, authenticated;

-- Privileged writes go through the checked transaction or an administrative server path.
REVOKE UPDATE ON public.repair_tickets FROM authenticated, anon;
REVOKE INSERT, UPDATE ON public.ticket_stage_completions FROM authenticated, anon;

CREATE FUNCTION public.record_field_stage(
  p_ticket_id uuid, p_event_id uuid, p_stage integer,
  p_lat numeric, p_lng numeric, p_accuracy numeric
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  actor uuid := auth.uid();
  ticket public.repair_tickets%ROWTYPE;
  completion public.ticket_stage_completions%ROWTYPE;
  expected public.ticket_status;
  next_status public.ticket_status;
  distance numeric;
BEGIN
  IF actor IS NULL OR NOT coalesce(CASE WHEN p_stage=3 THEN
    auth.jwt() -> 'app_metadata' ->> 'role' IN ('admin','supervisor')
    ELSE auth.jwt() -> 'app_metadata' ->> 'role' = 'contractor' END, false) THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Field access required';
  END IF;
  IF p_ticket_id IS NULL OR p_event_id IS NULL OR p_stage IS NULL OR p_stage NOT IN (1, 2, 3)
    OR p_lat IS NULL OR p_lat NOT BETWEEN -90 AND 90
    OR p_lng IS NULL OR p_lng NOT BETWEEN -180 AND 180
    OR p_accuracy IS NULL OR p_accuracy NOT BETWEEN 0 AND 15 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Invalid field evidence';
  END IF;

  SELECT * INTO ticket FROM public.repair_tickets
    WHERE id = p_ticket_id AND ((p_stage < 3 AND assigned_to = actor) OR (p_stage=3 AND assigned_to IS NOT NULL AND assigned_to <> actor)) FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Assigned ticket required';
  END IF;

  SELECT * INTO completion FROM public.ticket_stage_completions WHERE field_event_id = p_event_id;
  IF FOUND THEN
    IF completion.ticket_id IS DISTINCT FROM p_ticket_id OR completion.completed_by IS DISTINCT FROM actor
      OR completion.stage_num IS DISTINCT FROM p_stage OR completion.gps_lat IS DISTINCT FROM round(p_lat, 7)
      OR completion.gps_lng IS DISTINCT FROM round(p_lng, 7)
      OR completion.gps_accuracy_m IS DISTINCT FROM round(p_accuracy, 2) THEN
      RAISE EXCEPTION USING ERRCODE = '23505', MESSAGE = 'Field event conflict';
    END IF;
    RETURN jsonb_build_object('eventId', p_event_id, 'ticket', to_jsonb(ticket), 'replayed', true);
  END IF;

  IF p_stage = 1 THEN
    expected := 'OPEN';
    next_status := 'STAGE_1_EXCAVATED';
  ELSIF p_stage = 2 THEN
    expected := 'STAGE_1_EXCAVATED';
    next_status := 'STAGE_2_REPAIRED';
  ELSE
    expected := 'STAGE_2_REPAIRED';
    next_status := 'AUTHORIZED_FOR_PAYMENT';
    IF NOT EXISTS (SELECT 1 FROM public.ticket_stage_completions WHERE ticket_id=p_ticket_id AND stage_num=2 AND completed_by=ticket.assigned_to) THEN
      RAISE EXCEPTION USING ERRCODE = '23505', MESSAGE = 'Repair evidence required';
    END IF;
  END IF;

  IF ticket.status IS DISTINCT FROM expected THEN
    RAISE EXCEPTION USING ERRCODE = '23505', MESSAGE = 'Ticket stage conflict';
  END IF;
  IF ticket.field_target_lat IS NULL OR ticket.field_target_lng IS NULL THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Approved worksite coordinates required';
  END IF;
  distance := 12742000 * asin(least(1.0, sqrt(
    power(sin(radians((p_lat - ticket.field_target_lat)::double precision) / 2), 2)
    + cos(radians(ticket.field_target_lat::double precision)) * cos(radians(p_lat::double precision))
      * power(sin(radians((p_lng - ticket.field_target_lng)::double precision) / 2), 2)
  )));
  IF distance + p_accuracy > 15 THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Geofence verification failed';
  END IF;
  INSERT INTO public.ticket_stage_completions
    (ticket_id, field_event_id, stage_num, gps_lat, gps_lng, gps_accuracy_m, distance_to_target_m, completed_by)
  VALUES (p_ticket_id, p_event_id, p_stage, p_lat, p_lng, p_accuracy, distance, actor);
  UPDATE public.repair_tickets SET status = next_status WHERE id = p_ticket_id RETURNING * INTO ticket;
  RETURN jsonb_build_object('eventId', p_event_id, 'ticket', to_jsonb(ticket), 'replayed', false);
END;
$$;

REVOKE ALL ON FUNCTION public.record_field_stage(uuid, uuid, integer, numeric, numeric, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_field_stage(uuid, uuid, integer, numeric, numeric, numeric) TO authenticated;
COMMIT;
