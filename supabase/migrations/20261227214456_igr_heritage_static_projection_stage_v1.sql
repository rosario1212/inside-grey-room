-- Non-live server-side Heritage projection. Both functions are internal;
-- the browser receives nothing from this staging layer until a reviewed
-- authenticated endpoint and redacted public build replace current assets.
create or replace function igr_private.igr_heritage_static_context_v1(
 p_campaign text,p_chapter integer,p_role text,p_variant text,p_relation text,p_stage text,p_decision text)
returns jsonb
language plpgsql stable security invoker set search_path to ''
as $projection$
declare card jsonb; base_outcome jsonb; v_variant text; v_relation text;
begin
  if p_campaign is null or p_campaign not in ('cendres','kuroi','maitre')
    or p_chapter is null or p_chapter not between 1 and 5 or p_role is null
    or p_stage is null or p_stage not in ('role_reading','play','decision','reveal','finished') then
    return pg_catalog.jsonb_build_object('ok',false,'error','unavailable');
  end if;
  v_variant:=case when p_campaign='maitre' then p_variant else '-' end;
  if p_campaign='maitre' and (v_variant is null or v_variant not in ('fiscal','blind','link')) then
    return pg_catalog.jsonb_build_object('ok',false,'error','unavailable');
  end if;
  v_relation:=case when p_campaign='maitre' and p_relation in ('unknown','broken','aligned','conditional','strained') then p_relation else '-' end;
  select t.payload into card from igr_private.igr_heritage_projection_stage_v1 t
  where t.campaign=p_campaign and t.chapter=p_chapter and t.kind='role'
    and t.subject_id=p_role and t.variant=v_variant and t.relation=v_relation;
  if card is null then return pg_catalog.jsonb_build_object('ok',false,'error','unavailable'); end if;
  -- Never emit grades, consequences or any other outcome before authoritative resolution.
  if p_stage in ('reveal','finished') then
    select t.payload into base_outcome from igr_private.igr_heritage_projection_stage_v1 t
    where t.campaign=p_campaign and t.chapter=p_chapter and t.kind='outcome'
      and t.subject_id=p_decision and t.variant='-' and t.relation='-';
    if base_outcome is null then return pg_catalog.jsonb_build_object('ok',false,'error','unavailable'); end if;
  end if;
  return pg_catalog.jsonb_strip_nulls(pg_catalog.jsonb_build_object(
    'ok',true,'campaign',p_campaign,'chapter',p_chapter,'stage',p_stage,
    'own_role',p_role,'role_card',card,'base_outcome',base_outcome));
end;
$projection$;
revoke all on function igr_private.igr_heritage_static_context_v1(text,integer,text,text,text,text,text) from public,anon,authenticated,service_role;

create or replace function igr_private.igr_heritage_static_view_v1(p_code text,p_player_token uuid)
returns jsonb
language plpgsql stable security invoker set search_path to ''
as $view$
declare actor record;
begin
  if p_code is null or pg_catalog.upper(pg_catalog.btrim(p_code)) !~ '^H[A-Z0-9]{4}$' or p_player_token is null then
    return pg_catalog.jsonb_build_object('ok',false,'error','unavailable');
  end if;
  select r.campaign_id,r.chapter,r.status,r.stage,r.decision_id,r.maitre_variant,r.campaign_carry,p.role_id into actor
  from public.igr_heritage_online_rooms r
  join public.igr_heritage_online_players p on p.room_code=r.code
  where r.code=pg_catalog.upper(pg_catalog.btrim(p_code)) and p.player_token=p_player_token;
  if not found or actor.role_id is null or not (
      (actor.status='playing' and actor.stage in ('role_reading','play','decision','reveal'))
      or (actor.status='finished' and actor.stage='finished')) then
    return pg_catalog.jsonb_build_object('ok',false,'error','unavailable');
  end if;
  return igr_private.igr_heritage_static_context_v1(actor.campaign_id,actor.chapter,actor.role_id,
    actor.maitre_variant,actor.campaign_carry#>>'{maitre,relationships,associe}',actor.stage,actor.decision_id);
end;
$view$;
revoke all on function igr_private.igr_heritage_static_view_v1(text,uuid) from public,anon,authenticated,service_role;
comment on function igr_private.igr_heritage_static_view_v1(text,uuid) is 'Internal staged prototype. Resolves room/player/role/decision from server state. Releases base outcome only after resolution. Not yet the dynamic campaign API.';

