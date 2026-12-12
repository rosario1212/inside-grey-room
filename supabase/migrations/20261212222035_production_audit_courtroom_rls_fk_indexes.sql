-- Production audit: compatible court actions, private RLS and covering FK indexes.
SET LOCAL lock_timeout = '3s';
CREATE OR REPLACE FUNCTION public.igr_v708_court_action(p_code text, p_player_token uuid, p_action text, p_item text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 r public.igr_v4_rooms%rowtype;
 me public.igr_v4_players%rowtype;
 step text;
 checks jsonb;
 heard jsonb;
 lastwords jsonb;
 absent jsonb;
 pending_count integer;
 next_step text;
begin
 perform igr_private.rate_limit('v708_court_action',p_player_token::text,30,60);
 select * into me from public.igr_v4_players where room_code=upper(trim(p_code)) and player_token=p_player_token;
 if not found then raise exception 'unauthorized';end if;
 select * into r from public.igr_v4_rooms where code=me.room_code for update;
 if not found or r.status<>'playing' or r.phase<>'final_suspect_defenses'
    or r.state->>'v52_stage'<>'courtroom'
    or not public.igr_v44_judge_present(r.code) then raise exception 'not in courtroom';end if;
 step:=coalesce(r.state->>'v708_court_step','seating');
 checks:=coalesce(r.state->'v708_checks','[]'::jsonb);
 heard:=coalesce(r.state->'v708_heard','[]'::jsonb);
 lastwords:=coalesce(r.state->'v708_last_word','[]'::jsonb);
 absent:=coalesce(r.state->'v59_absent','[]'::jsonb);
 if absent ? me.id::text then raise exception 'player marked absent';end if;

 if p_action in ('open','next','back','toggle_point','close') and me.public_role<>'juge'
   then raise exception 'judge only';end if;
 if p_action='open' then
   if step<>'seating' then raise exception 'already opened';end if;
   next_step:='opening';
 elsif p_action='next' then
   -- Legacy cached clients may omit p_item; current clients always bind their displayed step.
   if p_item is not null and p_item is distinct from step then raise exception 'stale courtroom step';end if;
   if step='opening' then next_step:='debate';
   elsif step='debate' then next_step:='conclusions';
   else raise exception 'cannot advance';end if;
 elsif p_action='back' then
   if step='conclusions' then next_step:='debate';
   else raise exception 'cannot go back';end if;
 elsif p_action='toggle_point' then
   if p_item is null or p_item not in ('charges','evidence','contradictions','defences','submissions','last_words')
     then raise exception 'unknown guide point';end if;
   if checks ? p_item then
      select coalesce(jsonb_agg(x.value),'[]'::jsonb) into checks from jsonb_array_elements(checks) x where x.value<>to_jsonb(p_item);
   else checks:=checks||to_jsonb(p_item);end if;
   update public.igr_v4_rooms set state=jsonb_set(state,'{v708_checks}',checks,true),updated_at=now() where code=r.code;
   return jsonb_build_object('ok',true,'checks',checks);
 elsif p_action in ('defense_done','last_word_done') then
   if me.public_role<>'suspect' then raise exception 'only the defendant';end if;
   if p_action='defense_done' then
     if step not in ('debate','conclusions') then raise exception 'defense not available yet';end if;
     if not (heard ? me.id::text) then heard:=heard||to_jsonb(me.id::text);end if;
     update public.igr_v4_rooms set state=jsonb_set(state,'{v708_heard}',heard,true),updated_at=now() where code=r.code;
   else
     if step<>'conclusions' then raise exception 'last word not available';end if;
     if not (heard ? me.id::text) then raise exception 'confirm defence first';end if;
     if not (lastwords ? me.id::text) then lastwords:=lastwords||to_jsonb(me.id::text);end if;
     update public.igr_v4_rooms set state=jsonb_set(state,'{v708_last_word}',lastwords,true),updated_at=now() where code=r.code;
   end if;
   return jsonb_build_object('ok',true);
 elsif p_action='close' then
   if step<>'conclusions' then raise exception 'conclusions must be reached';end if;
   select count(*) into pending_count from public.igr_v4_players p where p.room_code=r.code and p.public_role='suspect'
      and not ((heard ? p.id::text) or (absent ? p.id::text));
   if pending_count>0 then raise exception 'defendants still need to confirm defence';end if;
   select count(*) into pending_count from public.igr_v4_players p where p.room_code=r.code and p.public_role='suspect'
      and not ((lastwords ? p.id::text) or (absent ? p.id::text));
   if pending_count>0 then raise exception 'defendants still need last word opportunity';end if;
   perform public.igr_v52_begin_stage(r.code,'locking');
   return jsonb_build_object('ok',true,'phase','locking');
 else raise exception 'invalid courtroom action';end if;

 update public.igr_v4_rooms set state=jsonb_set(state,'{v708_court_step}',to_jsonb(next_step),true),updated_at=now() where code=r.code;
 insert into public.igr_v4_events(room_code,event_type,visibility,payload) values
   (r.code,'courtroom','public',jsonb_build_object('title',case next_step when 'opening' then 'TRIBUNAL · OUVERTURE' when 'debate' then 'TRIBUNAL · DÉBATS' else 'TRIBUNAL · CONCLUSIONS' end,
    'text',case next_step when 'opening' then 'Le Juge ouvre la séance et invite le Procureur, sinon l’Enquêteur, à présenter les accusations.' when 'debate' then 'Le Juge organise librement les questions et confrontations. Aucun chronomètre.' else case when r.scenario_id='029' and r.state->'cartel029_ready'='true'::jsonb then 'Réquisitions, défense et dernier mot des témoins avant le rapport final.' else 'Réquisitions, défense et dernier mot des suspects avant le vote secret.' end end));
 return jsonb_build_object('ok',true,'step',next_step);
end$function$;
DO $hardening$
DECLARE t record;
BEGIN
 IF NOT (SELECT rolbypassrls FROM pg_roles WHERE rolname='service_role') THEN RAISE EXCEPTION 'service_role must retain bypass RLS'; END IF;
 FOR t IN SELECT c.oid,c.relname,n.nspname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='igr_private' AND c.relkind IN ('r','p') AND NOT c.relrowsecurity AND pg_get_userbyid(c.relowner)='postgres'
 LOOP
  IF EXISTS(SELECT 1 FROM information_schema.role_table_grants g WHERE g.table_schema=t.nspname AND g.table_name=t.relname AND g.grantee NOT IN ('postgres','service_role')) OR has_table_privilege('anon',t.oid,'SELECT,INSERT,UPDATE,DELETE') OR has_table_privilege('authenticated',t.oid,'SELECT,INSERT,UPDATE,DELETE') THEN
   RAISE EXCEPTION 'unexpected grants on private table %',t.relname;
  END IF;
  EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY',t.nspname,t.relname);
 END LOOP;
END $hardening$;
CREATE INDEX IF NOT EXISTS igr_v829_presence_player_fk_idx ON igr_private.igr_v829_player_presence(player_id);
CREATE INDEX IF NOT EXISTS igr_v2_actions_player_fk_idx ON public.igr_v2_actions(player_id);
CREATE INDEX IF NOT EXISTS igr_v2_events_target_player_fk_idx ON public.igr_v2_events(target_player_id);
CREATE INDEX IF NOT EXISTS igr_v3_actions_player_fk_idx ON public.igr_v3_actions(player_id);
CREATE INDEX IF NOT EXISTS igr_v3_signals_from_player_fk_idx ON public.igr_v3_signals(from_player_id);
CREATE INDEX IF NOT EXISTS igr_v3_signals_to_player_fk_idx ON public.igr_v3_signals(to_player_id);
-- Isolated smoke fixture; success deliberately rolls back its own subtransaction.
DO $qa$
DECLARE c text := upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 j uuid; s uuid; sid uuid; res jsonb;
BEGIN
 BEGIN
  INSERT INTO public.igr_v4_rooms(code,scenario_id,status,cycle,phase,state) VALUES(c,'029','playing',3,'final_suspect_defenses','{"v52_stage":"courtroom","v708_court_step":"opening","cartel029_ready":true}'::jsonb);
  INSERT INTO public.igr_v4_players(room_code,pseudo,seat_index,public_role,secret_role) VALUES(c,'QA Judge',1,'juge','juge') RETURNING player_token INTO j;
  INSERT INTO public.igr_v4_players(room_code,pseudo,seat_index,public_role,secret_role) VALUES(c,'QA Witness',2,'suspect','suspect') RETURNING player_token,id INTO s,sid;
  res:=public.igr_v708_court_action(c,j,'next','opening');
  IF res->>'step' IS DISTINCT FROM 'debate' THEN RAISE EXCEPTION 'QA next failed'; END IF;
  BEGIN
   PERFORM public.igr_v708_court_action(c,j,'next','opening');
   RAISE EXCEPTION 'QA stale action accepted';
  EXCEPTION WHEN raise_exception THEN
   IF SQLERRM <> 'stale courtroom step' THEN RAISE; END IF;
  END;
  UPDATE public.igr_v4_rooms SET state=jsonb_set(state,'{v59_absent}',jsonb_build_array(sid::text),true) WHERE code=c;
  BEGIN
   PERFORM public.igr_v708_court_action(c,s,'defense_done',NULL);
   RAISE EXCEPTION 'QA absent player accepted';
  EXCEPTION WHEN raise_exception THEN
   IF SQLERRM <> 'player marked absent' THEN RAISE; END IF;
  END;
  res:=public.igr_v708_court_action(c,j,'next','debate');
  IF res->>'step' IS DISTINCT FROM 'conclusions' THEN RAISE EXCEPTION 'QA valid next failed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.igr_v4_events WHERE room_code=c AND event_type='courtroom' AND payload->>'text' LIKE '%témoins%rapport final%') THEN RAISE EXCEPTION 'QA report text mismatch'; END IF;
  RAISE SQLSTATE 'ZX001' USING MESSAGE='QA rollback success';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
END $qa$;
