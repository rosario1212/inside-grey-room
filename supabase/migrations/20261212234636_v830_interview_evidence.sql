
-- Only already public canonical documents may be formally presented.
-- Existing v771 disclosure vote and per-cycle publication quota are untouched.
create table igr_private.igr_v830_interview_evidence (
 session_id bigint not null references public.igr_v4_events(id) on delete cascade,
 context_id bigint not null references public.igr_v4_events(id) on delete cascade,
 evidence_id bigint not null references public.igr_v4_events(id) on delete cascade,
 target_id uuid not null,
 cycle integer not null check (cycle between 1 and 3),
 ordinal integer not null check (ordinal between 1 and 2),
 primary key(session_id,ordinal),
 unique(session_id,evidence_id)
);
alter table igr_private.igr_v830_interview_evidence enable row level security;
revoke all on igr_private.igr_v830_interview_evidence from public,anon,authenticated;
create index igr_v830_interview_context_idx on igr_private.igr_v830_interview_evidence(context_id);
create index igr_v830_interview_source_idx on igr_private.igr_v830_interview_evidence(evidence_id);

create function public.igr_v830_interview_evidence(p_code text,p_player_token uuid,p_session_id bigint default null,p_event_id bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 a public.igr_v4_players%rowtype;
 r public.igr_v4_rooms%rowtype;
 target uuid;
 ctx bigint;
 session bigint;
 n integer;
 viewing boolean:=false;
 final_phase boolean:=false;
 live boolean:=false;
 writable boolean:=false;
 offered jsonb:='[]'::jsonb;
 shown jsonb:='[]'::jsonb;
begin
 perform igr_private.rate_limit('v830_interview_evidence',p_player_token::text,90,60);
 select * into a from public.igr_v4_players where room_code=upper(trim(p_code)) and player_token=p_player_token;
 if not found then raise exception 'forbidden'; end if;
 if p_event_id is not null then
   select * into r from public.igr_v4_rooms where code=a.room_code for update;
 else
   select * into r from public.igr_v4_rooms where code=a.room_code;
 end if;
 if not found then raise exception 'forbidden'; end if;
 -- Standard Base and other standard core cases only; special engines remain untouched.
 if not public.igr_v13_is_core_scenario(r.scenario_id) or r.scenario_id in ('021','022','023','024','025','029','031') or r.status<>'playing' then
   if p_event_id is not null then raise exception 'wrong phase'; end if;
   return jsonb_build_object('active',false,'history',false,'available','[]'::jsonb,'presented','[]'::jsonb);
 end if;
 select max(id) into ctx from public.igr_v4_events where room_code=r.code and event_type='context';
 if ctx is not null and r.phase='interrogation' and r.cycle between 1 and 3 then
   select id into target from public.igr_v4_players where room_code=r.code and id::text=r.state->>'current_target' and public_role='suspect';
   select max(id) into session from public.igr_v4_events
     where room_code=r.code and id>ctx and event_type='interrogation' and payload->>'target_id'=target::text
       and payload->>'cycle'=r.cycle::text;
   live:=session is not null;
   viewing:=live and (a.public_role in ('enqueteur','analyste') or a.id=target or
     (a.public_role='maitre' and exists(select 1 from public.igr_v43_lawyer_representations x
      where x.room_code=r.code and x.lawyer_id=a.id and x.client_id=target)));
   writable:=live and a.public_role='enqueteur' and r.phase_ends_at>clock_timestamp()
     and not coalesce((r.state->>'timer_paused')::boolean,false);
 end if;
 final_phase:=ctx is not null and r.phase in ('final_audience','final_suspect_defenses','final_lawyer_opinions','locking','judge_speech','judge_integrity_vote','final_debrief','provisional_orals','provisional_lock','defense');
 if p_event_id is not null then
   if not writable or p_session_id is distinct from session then raise exception 'stale or forbidden interview'; end if;
   -- Do not use original roles/private events, free-text notes, press claims, or unopened clues.
   if not exists(select 1 from public.igr_v4_events e where e.id=p_event_id and e.room_code=r.code
       and e.id>ctx and e.visibility='public' and e.event_type in ('public_evidence','expert_public')
       and length(coalesce(e.payload->>'title',''))>=3
       and length(coalesce(e.payload->>'text',e.payload->>'summary',''))>=12
       and coalesce(e.cycle,1)<=r.cycle) then raise exception 'source not authorized'; end if;
   if not exists(select 1 from igr_private.igr_v830_interview_evidence x where x.session_id=session and x.evidence_id=p_event_id) then
     select count(*)::int into n from igr_private.igr_v830_interview_evidence x where x.session_id=session;
     if n>=2 then raise exception 'two pieces already presented'; end if;
     insert into igr_private.igr_v830_interview_evidence(session_id,context_id,evidence_id,target_id,cycle,ordinal)
     values(session,ctx,p_event_id,target,r.cycle,n+1);
   end if;
 end if;
 if writable then
   select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'title',e.payload->>'title',
       'text',coalesce(e.payload->>'text',e.payload->>'summary','')) order by e.id),'[]'::jsonb) into offered
   from public.igr_v4_events e where e.room_code=r.code and e.id>ctx and e.visibility='public'
     and e.event_type in ('public_evidence','expert_public')
     and length(coalesce(e.payload->>'title',''))>=3
     and length(coalesce(e.payload->>'text',e.payload->>'summary',''))>=12
     and coalesce(e.cycle,1)<=r.cycle
     and not exists(select 1 from igr_private.igr_v830_interview_evidence x where x.session_id=session and x.evidence_id=e.id);
 end if;
 if viewing or final_phase then
   select coalesce(jsonb_agg(jsonb_build_object('id',e.id::text,'title',e.payload->>'title',
      'text',coalesce(e.payload->>'text',e.payload->>'summary',''),'cycle',x.cycle,
      'target',coalesce(t.pseudo,''),'ordinal',x.ordinal,'session_id',x.session_id::text)
      order by x.session_id,x.ordinal),'[]'::jsonb) into shown
   from igr_private.igr_v830_interview_evidence x
   join public.igr_v4_events e on e.id=x.evidence_id and e.room_code=r.code and e.visibility='public'
     and e.event_type in ('public_evidence','expert_public') and e.id>ctx
   left join public.igr_v4_players t on t.id=x.target_id and t.room_code=r.code
   where x.context_id=ctx and (final_phase or x.session_id=session);
 end if;
 return jsonb_build_object('active',viewing,'history',final_phase,'can_present',writable,
   'session_id',case when viewing then session::text else null end,'available',offered,'presented',shown);
end $$;
revoke all on function public.igr_v830_interview_evidence(text,uuid,bigint,bigint) from public;
grant execute on function public.igr_v830_interview_evidence(text,uuid,bigint,bigint) to anon,authenticated;

-- Atomic smoke test. Deliberate rollback of only the fixture subtransaction.
do $qa$
declare
 c text:='Q'||upper(substr(gen_random_uuid()::text,1,5));
 other text:='Z'||upper(substr(gen_random_uuid()::text,1,5));
 en uuid:=gen_random_uuid(); su uuid:=gen_random_uuid(); al uuid:=gen_random_uuid(); outsider uuid:=gen_random_uuid();
 et uuid:=gen_random_uuid(); st uuid:=gen_random_uuid(); at uuid:=gen_random_uuid(); ot uuid:=gen_random_uuid();
 ss bigint; ss2 bigint; e1 bigint; e2 bigint; e3 bigint; secret bigint; foreign_id bigint; old_id bigint; outj jsonb;
begin
 begin
 insert into public.igr_v4_rooms(code,scenario_id,status,cycle,phase,phase_started_at,phase_ends_at,state)
 values(c,'001','playing',1,'interrogation',now(),now()+interval '6 minutes',jsonb_build_object('current_target',su::text)),
       (other,'001','playing',1,'interrogation',now(),now()+interval '6 minutes','{}');
 insert into public.igr_v4_players(id,room_code,pseudo,seat_index,public_role,player_token)
 values(en,c,'QA Enqueteur',1,'enqueteur',et),(su,c,'QA Suspect',2,'suspect',st),
       (al,c,'QA Analyste',3,'analyste',at),(outsider,c,'QA Autre',4,'suspect',ot);
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(c,'public_evidence','public',1,'{"title":"Old QA","text":"Old match must not be seen"}') returning id into old_id;
 insert into public.igr_v4_events(room_code,event_type,payload) values(c,'context','{}');
 insert into public.igr_v4_events(room_code,event_type,payload) values(c,'interrogation',jsonb_build_object('target_id',su,'cycle',1)) returning id into ss;
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(c,'public_evidence','public',1,'{"title":"QA Piece 1","text":"Public test document one"}') returning id into e1;
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(c,'expert_public','public',1,'{"title":"QA Piece 2","text":"Public test document two"}') returning id into e2;
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(c,'public_evidence','public',1,'{"title":"QA Piece 3","text":"Public test document three"}') returning id into e3;
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(c,'public_evidence','private',1,'{"title":"QA Secret","text":"Private test document never shown"}') returning id into secret;
 insert into public.igr_v4_events(room_code,event_type,visibility,cycle,payload) values(other,'public_evidence','public',1,'{"title":"QA Foreign","text":"Other room test document"}') returning id into foreign_id;
 outj:=public.igr_v830_interview_evidence(c,et);
 if jsonb_array_length(outj->'available')<>3 then raise exception 'QA candidate mismatch';end if;
 begin perform public.igr_v830_interview_evidence(c,st,ss,e1);raise exception 'QA suspect write allowed';exception when raise_exception then if sqlerrm<>'stale or forbidden interview' then raise;end if;end;
 begin perform public.igr_v830_interview_evidence(c,et,ss,secret);raise exception 'QA secret allowed';exception when raise_exception then if sqlerrm<>'source not authorized' then raise;end if;end;
 begin perform public.igr_v830_interview_evidence(c,et,ss,foreign_id);raise exception 'QA foreign allowed';exception when raise_exception then if sqlerrm<>'source not authorized' then raise;end if;end;
 begin perform public.igr_v830_interview_evidence(c,et,ss,old_id);raise exception 'QA old match allowed';exception when raise_exception then if sqlerrm<>'source not authorized' then raise;end if;end;
 perform public.igr_v830_interview_evidence(c,et,ss,e1);
 perform public.igr_v830_interview_evidence(c,et,ss,e1);
 perform public.igr_v830_interview_evidence(c,et,ss,e2);
 begin perform public.igr_v830_interview_evidence(c,et,ss,e3);raise exception 'QA third allowed';exception when raise_exception then if sqlerrm<>'two pieces already presented' then raise;end if;end;
 if jsonb_array_length(public.igr_v830_interview_evidence(c,st)->'presented')<>2 then raise exception 'QA target sync';end if;
 if jsonb_array_length(public.igr_v830_interview_evidence(c,at)->'presented')<>2 then raise exception 'QA analyst sync';end if;
 if jsonb_array_length(public.igr_v830_interview_evidence(c,ot)->'presented')<>0 then raise exception 'QA unrelated suspect history';end if;
 update public.igr_v4_rooms set state=jsonb_build_object('current_target',outsider::text) where code=c;
 insert into public.igr_v4_events(room_code,event_type,payload) values(c,'interrogation',jsonb_build_object('target_id',outsider,'cycle',1)) returning id into ss2;
 begin perform public.igr_v830_interview_evidence(c,et,ss,e3);raise exception 'QA stale allowed';exception when raise_exception then if sqlerrm<>'stale or forbidden interview' then raise;end if;end;
 perform public.igr_v830_interview_evidence(c,et,ss2,e3);
 update public.igr_v4_rooms set phase='final_suspect_defenses' where code=c;
 if jsonb_array_length(public.igr_v830_interview_evidence(c,ot)->'presented')<>3 then raise exception 'QA history';end if;
 begin perform public.igr_v830_interview_evidence(c,et,ss2,e2);raise exception 'QA final write allowed';exception when raise_exception then if sqlerrm<>'stale or forbidden interview' then raise;end if;end;
 insert into public.igr_v4_events(room_code,event_type,payload) values(c,'context','{}');
 if jsonb_array_length(public.igr_v830_interview_evidence(c,ot)->'presented')<>0 then raise exception 'QA rematch leak';end if;
 if has_table_privilege('anon','igr_private.igr_v830_interview_evidence','select') or has_table_privilege('authenticated','igr_private.igr_v830_interview_evidence','select') then raise exception 'QA direct access';end if;
 raise exception using errcode='Z8300',message='rollback fixture';
 exception when sqlstate 'Z8300' then null;
 end;
end $qa$;
