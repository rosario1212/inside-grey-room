-- Transactional fixture QA: no test room or token survives rollback.
begin;
set local lock_timeout='2s';
set local statement_timeout='30s';
set local request.method='POST';
do $qa$
declare ca text; ch integer; role_a text; role_b text; token_a uuid; token_b uuid; code_a text; code_b text; va text; rel text; decision text; phase text; status_value text; payload_a jsonb; payload_b jsonb; outcome jsonb; view_a jsonb; view_b jsonb; carry jsonb; checks integer:=0;
begin
 foreach ca in array array['cendres','kuroi','maitre'] loop
  for ch in 1..5 loop
   va:=case when ca='maitre' then 'fiscal' else '-' end;
   rel:=case when ca='maitre' then 'strained' else '-' end;
   carry:=case when ca='maitre' then '{"maitre":{"relationships":{"associe":"strained"}}}'::jsonb else '{}'::jsonb end;
   select subject_id,payload into strict role_a,payload_a from igr_private.igr_heritage_projection_stage_v1
      where campaign=ca and chapter=ch and kind='role' and variant=va and relation=rel order by subject_id limit 1;
   select subject_id,payload into strict role_b,payload_b from igr_private.igr_heritage_projection_stage_v1
      where campaign=ca and chapter=ch and kind='role' and variant=va and relation=rel and subject_id<>role_a order by subject_id limit 1;
   select subject_id,payload into strict decision,outcome from igr_private.igr_heritage_projection_stage_v1
      where campaign=ca and chapter=ch and kind='outcome' order by subject_id limit 1;
   loop
    code_a:='H'||upper(left(replace(gen_random_uuid()::text,'-',''),4));
    exit when not exists(select 1 from public.igr_heritage_online_rooms where code=code_a);
   end loop;
   loop
    code_b:='H'||upper(left(replace(gen_random_uuid()::text,'-',''),4));
    exit when code_b<>code_a and not exists(select 1 from public.igr_heritage_online_rooms where code=code_b);
   end loop;
   token_a:=gen_random_uuid();token_b:=gen_random_uuid();
   insert into public.igr_heritage_online_rooms(code,campaign_id,chapter,status,stage,maitre_variant,campaign_carry)
   values(code_a,ca,ch,'lobby','lobby',nullif(va,'-'),carry),(code_b,ca,ch,'lobby','lobby',nullif(va,'-'),carry);
   insert into public.igr_heritage_online_players(room_code,pseudo,seat_index,role_id,player_token)
   values(code_a,'Audit fixture A',1,role_a,token_a),(code_a,'Audit fixture B',2,role_b,token_b);
   if public.igr_heritage_online_projection_v1(code_a,token_a)->>'ok' is distinct from 'false' then raise exception 'lobby private card leak';end if;
   checks:=checks+1;
   foreach phase in array array['role_reading','play','decision','reveal','finished'] loop
    status_value:=case when phase='finished' then 'finished' else 'playing' end;
    update public.igr_heritage_online_rooms set status=status_value,stage=phase,decision_id=case when phase in ('reveal','finished') then decision else null end where code=code_a;
    execute 'set local role anon';
    if current_user<>'anon' then raise exception 'test role is not anon'; end if;
    view_a:=public.igr_heritage_online_projection_v1(lower(code_a),token_a);
    view_b:=public.igr_heritage_online_projection_v1(code_a,token_b);
    if view_a->>'ok' is distinct from 'true' or view_b->>'ok' is distinct from 'true' or view_a->>'own_role' is distinct from role_a or view_b->>'own_role' is distinct from role_b or view_a->'role_card' is distinct from payload_a or view_b->'role_card' is distinct from payload_b or view_a->>'stage' is distinct from phase or view_b->>'stage' is distinct from phase then
      raise exception 'membership projection mismatch for %/%/%',ca,ch,phase;
    end if;
    checks:=checks+2;
    if phase in ('reveal','finished') then
     if view_a->'base_outcome' is distinct from outcome or view_b->'base_outcome' is distinct from outcome then raise exception 'wrong final outcome'; end if;
    elsif view_a ? 'base_outcome' or view_b ? 'base_outcome' then raise exception 'premature outcome'; end if;
    checks:=checks+2;
    if public.igr_heritage_online_projection_v1(code_b,token_a)->>'ok' is distinct from 'false' or public.igr_heritage_online_projection_v1(code_a,gen_random_uuid())->>'ok' is distinct from 'false' then raise exception 'wrong room or token returned data';end if;
    checks:=checks+2;
    if phase='role_reading' then
      perform pg_catalog.set_config('request.method','GET',true);
      if public.igr_heritage_online_projection_v1(code_a,token_a)->>'ok' is distinct from 'false' then raise exception 'GET with valid token unexpectedly delivered a card';end if;
      perform pg_catalog.set_config('request.method','POST',true);
      checks:=checks+1;
    end if;
    execute 'reset role';
   end loop;
   update public.igr_heritage_online_rooms set status='lobby',stage='play' where code=code_a;
   if public.igr_heritage_online_projection_v1(code_a,token_a)->>'ok' is distinct from 'false' then raise exception 'invalid status accepted'; end if;
   checks:=checks+1;
  end loop;
 end loop;
 if checks<>495 then raise exception 'unexpected test count %',checks;end if;
end $qa$;
rollback;
