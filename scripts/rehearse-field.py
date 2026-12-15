from pathlib import Path as P
import tempfile,subprocess as sp,os,secrets,socket
bin=P('C:/Program Files/PostgreSQL/19/bin')
root=P(tempfile.mkdtemp(prefix='civic-rehearsal-'))
data=root/'cluster'
pw=secrets.token_hex(32)
(root/'pw').write_text(pw)
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0));port=str(sock.getsockname()[1])
def run(cmd,*args,**kwargs):sp.run([bin/(cmd+'.exe'),*args],check=True,**kwargs)
run('initdb','-D',data,'-U','postgres','--auth=scram-sha-256','--pwfile',root/'pw','-E','UTF8','--locale=C',stdout=sp.DEVNULL)
(root/'pw').unlink()
run('pg_ctl','-D',data,'-l',root/'server.log','-o','-h 127.0.0.1 -p '+port,'-w','start')
try:
 sql="""create role anon;
 create role authenticated;
 create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.actor')::uuid$$;
 create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('app_metadata',jsonb_build_object('role',current_setting('test.role')))$$;
 create function auth.role() returns text language sql as $$select 'authenticated'::text$$;
 grant usage on schema auth to authenticated;
 create function public.uuid_generate_v4() returns uuid language sql as $$select gen_random_uuid()$$;
 create function public.set_updated_at() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
 """+P('supabase/migrations/003_tickets_pwa.sql').read_text(encoding='utf8').split('-- Function: validate_stage_geofence')[0]+"""
 grant select,update on repair_tickets to authenticated;
 grant select,insert on ticket_stage_completions to authenticated;
 insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
 insert into repair_tickets(id,ward_id,suburb,assigned_to) values ('00000000-0000-4000-8000-000000000003',1,'Synthetic','00000000-0000-4000-8000-000000000001');
 """+P('supabase/migrations/005_record_field_stage.sql').read_text(encoding='utf8')+"""
 update repair_tickets set field_target_lat=-27,field_target_lng=26;
 set role authenticated;
 set test.actor='00000000-0000-4000-8000-000000000001';
 set test.role='contractor';
 do $$
 declare t uuid:='00000000-0000-4000-8000-000000000003'; e uuid:=gen_random_uuid();
 begin
 begin update public.repair_tickets set status='CLOSED'; raise exception 'direct update'; exception when insufficient_privilege then null; end;
 begin perform record_field_stage(t,e,3,-27,26,4); raise exception 'wrong role'; exception when insufficient_privilege then null; end;
 begin perform record_field_stage(t,e,1,-28,26,4); raise exception 'bad gps'; exception when invalid_parameter_value then null; end;
 perform record_field_stage(t,e,1,-27,26,4);
 if record_field_stage(t,e,1,-27,26,4)->>'replayed' <> 'true' then raise exception 'no replay'; end if;
 if (select count(*) from ticket_stage_completions)<>1 then raise exception 'duplicate'; end if;
 perform record_field_stage(t,gen_random_uuid(),2,-27,26,4);
 end $$;
 set test.actor='00000000-0000-4000-8000-000000000002';
 set test.role='supervisor';
 select record_field_stage('00000000-0000-4000-8000-000000000003',gen_random_uuid(),3,-27,26,4)->'ticket'->>'status';
 reset role;
 """+P('supabase/rollback/005_down.sql').read_text()+"""
 set role authenticated;
 do $$ begin
 if (select count(*) from ticket_stage_completions where field_event_id is not null)<>3 or has_table_privilege('anon','repair_tickets','update') or not has_table_privilege('authenticated','ticket_stage_completions','insert') or has_table_privilege('authenticated','ticket_stage_completions','update') then raise exception 'rollback';end if;
 update repair_tickets set status='CLOSED' where status='AUTHORIZED_FOR_PAYMENT';
 if not found then raise exception 'old write'; end if;
 end $$;
 """
 run('psql','-X','-q','-v','ON_ERROR_STOP=1','-h','127.0.0.1','-p',port,'-U','postgres','-d','postgres',input=sql.encode(),env={**os.environ,'PGPASSWORD':pw,'PGCLIENTENCODING':'UTF8'})
 print('Rehearsal passed')
finally:run('pg_ctl','-D',data,'-m','fast','-w','stop')
