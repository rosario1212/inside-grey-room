-- 2026-12-28: remove one redundant sentence from scenario 004 variant C's short card.
-- Only the audited manuscript hash can be changed. No other data is updated.
begin;
set local lock_timeout='2s';
set local statement_timeout='30s';
lock table igr_private.igr_v99_variant_manuscripts in share row exclusive mode;
do $audit$
declare
  old_doc jsonb;
  new_doc jsonb;
  old_pack jsonb;
  new_pack jsonb;
  old_story text;
  new_story text;
  affected int;
begin
  if exists(select 1 from public.igr_v4_rooms where scenario_id='004' and status not in ('finished','closed','cancelled')) then
    raise exception '004 active room: postpone editorial activation';
  end if;
  select manuscript into strict old_doc from igr_private.igr_v99_variant_manuscripts
  where scenario_id='004' and variant_id='C' and editorial_status='ready'
    and content_md5='87a6063d86379b2ca57f0efd18b20446' and md5(manuscript::text)=content_md5;
  old_story:=old_doc#>>'{v242_short_cards,cards,1,story}';
  -- The last sentence paraphrases the already explicit decision to wait.
  new_story:=regexp_replace(old_story,' [^.!?]+[.]$','');
  if new_story=old_story or cardinality(regexp_split_to_array(old_story,'\s+'))-cardinality(regexp_split_to_array(new_story,'\s+'))<>4 then
    raise exception '004 short card exact revision gate failed';
  end if;
  new_doc:=jsonb_set(old_doc,'{v242_short_cards,cards,1,story}',to_jsonb(new_story),false);
  old_pack:=igr_private.igr_v230_004_build_pack(old_doc);
  new_pack:=igr_private.igr_v230_004_build_pack(new_doc);
  if old_pack#>>'{suspects,1,story}' is distinct from old_story
    or new_pack is distinct from jsonb_set(old_pack,'{suspects,1,story}',to_jsonb(new_story),false)
    or exists(select 1 from jsonb_array_elements(new_pack->'suspects') c where
      cardinality(regexp_split_to_array(trim(concat_ws(' ',c->>'story',c->>'anchors',c->>'hide',c->>'chronology',c->>'objective_main')),'\s+'))>160)
  then raise exception '004 pack preservation or length gate failed'; end if;
  update igr_private.igr_v99_variant_manuscripts set manuscript=new_doc,updated_at=now()
  where scenario_id='004' and variant_id='C' and content_md5='87a6063d86379b2ca57f0efd18b20446';
  get diagnostics affected=row_count;
  if affected<>1 then raise exception '004 exact one row update required'; end if;
end $audit$;
commit;