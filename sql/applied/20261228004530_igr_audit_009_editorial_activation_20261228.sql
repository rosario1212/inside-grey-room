-- 2026-12-28: reviewed 16 exact-source editorial changes for six 009 role cards.
-- Transaction verifies canonical outputs, preserves pinned packs, and rejects stale source.
begin;
set local lock_timeout='2s';
set local statement_timeout='30s';
do $audit$ begin if exists(select 1 from public.igr_v4_rooms where scenario_id='009' and status not in ('finished','closed','cancelled')) then raise exception '009 active room: postpone editorial activation'; end if; end $audit$;
lock table igr_private.igr_editorial_card_proposals_20261211 in share row exclusive mode;
lock table igr_private.igr_v99_variant_manuscripts in share mode;

create temp table audit_009_qa on commit drop as
WITH candidates AS (SELECT * FROM igr_private.igr_editorial_card_proposals_20261211 WHERE scenario_id='009' and status='candidate' and reason like 'Audit 2026-12-27:%'), live AS (SELECT variant_id,content_md5,manuscript,igr_private.igr_v330_009_build_pack(variant_id) pack FROM igr_private.igr_v99_variant_manuscripts WHERE scenario_id='009' and editorial_status='ready'), matched AS (SELECT c.*, CASE c.field WHEN 'what_you_know' THEN 'anchors' WHEN 'what_you_hide' THEN 'hide' ELSE c.field END dest FROM candidates c JOIN live l ON l.variant_id=c.variant_id AND l.content_md5=c.source_md5 WHERE EXISTS(SELECT 1 FROM jsonb_array_elements(l.manuscript->'private_cards') v WHERE v->>'slot'=c.slot AND v->>c.field=c.original_text)), cards AS (SELECT l.variant_id,ord,c card,c||coalesce((SELECT jsonb_object_agg(m.dest,m.proposed_text) FROM matched m WHERE m.variant_id=l.variant_id AND m.slot=ord::text AND c->>m.dest=m.original_text),'{}'::jsonb) revised FROM live l CROSS JOIN LATERAL jsonb_array_elements(l.pack->'suspects') WITH ORDINALITY x(c,ord)), proposed AS (SELECT l.variant_id,l.pack,jsonb_set(l.pack,'{suspects}',(SELECT jsonb_agg(revised ORDER BY ord) FROM cards c WHERE c.variant_id=l.variant_id),false) revised FROM live l) SELECT (SELECT count(*) FROM candidates) proposed_fields,(SELECT count(*) FROM matched) exact_manuscript_matches,(SELECT count(*) FROM matched m JOIN cards c ON c.variant_id=m.variant_id AND c.ord::text=m.slot WHERE c.card->>m.dest=m.original_text AND c.revised->>m.dest=m.proposed_text) exact_runtime_changes,(SELECT count(*) FROM cards WHERE card<>revised) revised_cards,(SELECT max(cardinality(regexp_split_to_array(trim(concat_ws(' ',revised->>'story',revised->>'anchors',revised->>'hide',revised->>'chronology',revised->>'objective_main')),'\s+'))) FROM cards WHERE card<>revised) max_words,(SELECT bool_and(pack-'suspects'=revised-'suspects') FROM proposed) unchanged_non_card_pack,(SELECT bool_and(card-ARRAY['story','anchors','hide']=revised-ARRAY['story','anchors','hide']) FROM cards) unchanged_chronology_objectives_and_identity;
do $$
begin
 if not exists(select 1 from pg_temp.audit_009_qa where proposed_fields=16 and exact_manuscript_matches=16
  and exact_runtime_changes=16 and revised_cards=6 and max_words<=160
  and unchanged_non_card_pack and unchanged_chronology_objectives_and_identity) then
  raise exception '009 audit gate failed: expected 16 exact changes across six cards';
 end if;
end $$;

create temp table audit_009_before on commit drop as
select variant_id,igr_private.igr_v330_009_build_pack(variant_id) as pack
from igr_private.igr_v99_variant_manuscripts where scenario_id='009' and editorial_status='ready';
create temp table audit_009_expected on commit drop as
select b.variant_id,jsonb_set(b.pack,'{suspects}',(
 select jsonb_agg(card || coalesce((
  select jsonb_object_agg(case p.field when 'what_you_know' then 'anchors' when 'what_you_hide' then 'hide' else p.field end,p.proposed_text)
  from igr_private.igr_editorial_card_proposals_20261211 p
  where p.source='v99' and p.scenario_id='009' and p.variant_id=b.variant_id and p.slot=ord::text
  and p.status='candidate' and p.reason like 'Audit 2026-12-27:%'
  and card->>(case p.field when 'what_you_know' then 'anchors' when 'what_you_hide' then 'hide' else p.field end)=p.original_text
 ),'{}'::jsonb) order by ord) from jsonb_array_elements(b.pack->'suspects') with ordinality x(card,ord)
),false) as pack from pg_temp.audit_009_before b;

create function igr_private.igr_audit_009_editorial_cards(p_variant text,p_cards jsonb)
returns jsonb language sql stable security invoker set search_path to '' as $$
 select coalesce(jsonb_agg(card || coalesce((
  select jsonb_object_agg(case p.field when 'what_you_know' then 'anchors' when 'what_you_hide' then 'hide' else p.field end,p.proposed_text)
  from igr_private.igr_editorial_card_proposals_20261211 p
  join igr_private.igr_v99_variant_manuscripts m on m.scenario_id=p.scenario_id and m.variant_id=p.variant_id
   and m.content_md5=p.source_md5 and m.editorial_status='ready'
  where p.source='v99' and p.scenario_id='009' and p.variant_id=p_variant and p.slot=ord::text
   and p.status='accepted' and p.reason like 'Audit 2026-12-27:%'
   and p.field in ('story','what_you_know','what_you_hide')
   and card->>(case p.field when 'what_you_know' then 'anchors' when 'what_you_hide' then 'hide' else p.field end)=p.original_text
   and exists(select 1 from jsonb_array_elements(m.manuscript->'private_cards') v
    where v->>'slot'=p.slot and v->>p.field=p.original_text)
 ),'{}'::jsonb) order by ord),'[]'::jsonb)
 from jsonb_array_elements(p_cards) with ordinality x(card,ord)
$$;
revoke all on function igr_private.igr_audit_009_editorial_cards(text,jsonb) from public,anon,authenticated,service_role;

do $$
declare definition text; needle constant text := 'if jsonb_array_length(cards)<>3 then raise exception ''009 private suspects incomplete'';end if;'; n integer;
begin
 select pg_get_functiondef('igr_private.igr_v330_009_build_pack(text)'::regprocedure) into definition;
 if length(definition)-length(replace(definition,needle,''))<>length(needle) then
  raise exception 'Canonical builder changed; review and rebase candidate';
 end if;
 execute replace(definition,needle,needle||chr(10)||' cards:=igr_private.igr_audit_009_editorial_cards(p_variant,cards);');
 update igr_private.igr_editorial_card_proposals_20261211 set status='accepted'
 where source='v99' and scenario_id='009' and status='candidate'
 and reason like 'Audit 2026-12-27:%' and field in ('story','what_you_know','what_you_hide');
 get diagnostics n=row_count;
 if n<>16 then raise exception 'Unexpected proposal count: %',n; end if;
 if (select count(*) from pg_temp.audit_009_expected)<>3 or exists(
  select 1 from pg_temp.audit_009_expected e
  where e.pack is distinct from igr_private.igr_v330_009_build_pack(e.variant_id)
 ) then raise exception 'Actual pack differs from exact preflight projection'; end if;
end $$;

-- Aggregate only; no private text in logs.
select count(*) as verified_variants from pg_temp.audit_009_expected;
commit;
