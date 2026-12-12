-- Production activation of pre-staged private candidates; fail closed if the 64 reviewed source rows are absent.
-- No private story content in this file. Already applied to production.

CREATE OR REPLACE FUNCTION igr_private.igr_editorial_apply_card(p_source text,p_scenario text,p_slot integer,p_card jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path TO ''
AS $fn$
DECLARE result jsonb:=p_card; path text[]; old_text text; new_text text; matches bigint;
BEGIN
 IF p_slot IS NULL OR p_source NOT IN ('v99','omerta') OR pg_catalog.jsonb_typeof(p_card) IS DISTINCT FROM 'object' THEN RETURN p_card; END IF;
 FOREACH path SLICE 1 IN ARRAY ARRAY[['what_you_know',''],['anchors',''],['known',''],['briefing',''],['variant_card','what_you_know'],['variant_card','anchors'],['variant_card','known']] LOOP
  IF path[2]='' THEN path:=ARRAY[path[1]]; END IF;
  IF pg_catalog.jsonb_typeof(result#>path) IS DISTINCT FROM 'string' THEN CONTINUE; END IF;
  old_text:=result#>>path;
  SELECT count(DISTINCT p.proposed_text),min(p.proposed_text) INTO matches,new_text
  FROM igr_private.igr_editorial_card_proposals_20261211 p
  WHERE p.source=p_source AND p.scenario_id=p_scenario AND p.slot=p_slot::text
    AND p.field='what_you_know' AND p.status='accepted' AND p.original_text=old_text;
  IF matches=1 AND new_text IS NOT NULL THEN
   result:=pg_catalog.jsonb_set(result,path,pg_catalog.to_jsonb(new_text),false);
  END IF;
 END LOOP;
 RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION igr_private.igr_editorial_apply_card(text,text,integer,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE igr_private.igr_editorial_rpc_backup_20261211 (signature text PRIMARY KEY, definition text NOT NULL);
ALTER TABLE igr_private.igr_editorial_rpc_backup_20261211 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE igr_private.igr_editorial_rpc_backup_20261211 FROM PUBLIC,anon,authenticated,service_role;
DO $patch$
DECLARE sig text; def text; needle text; replacement text; n integer;
BEGIN
 FOR sig IN SELECT unnest(ARRAY['public.igr_omerta_my_private_dossier(text,uuid)','public.igr_v4_sync(text,uuid)','public.igr_local_prepare_game(text,text[],uuid,text)']) LOOP
  def:=pg_catalog.pg_get_functiondef(sig::regprocedure);
  INSERT INTO igr_private.igr_editorial_rpc_backup_20261211 VALUES(sig,def);
  IF sig LIKE 'public.igr_omerta_my_private_dossier%' THEN
   needle:=' -- Explicit allowlist: stray editorial fields cannot become client secrets.';
   replacement:=' card:=igr_private.igr_editorial_apply_card(''omerta'',r.scenario_id,p.internal_slot,card);'||chr(10)||needle;
  ELSIF sig LIKE 'public.igr_v4_sync%' THEN
   needle:=' if raw->''room''->>''scenario_id'' in (''005'',''006'')';
   replacement:=$insert$
 if raw#>>'{player,public_role}'='suspect'
    and raw#>>'{room,scenario_id}' in ('003','007','008','010','013','014','018','019','020','030')
    and pg_catalog.jsonb_typeof(raw#>'{player,private_state}')='object' then
  raw:=pg_catalog.jsonb_set(raw,'{player,private_state}',
    igr_private.igr_editorial_apply_card('v99',raw#>>'{room,scenario_id}',
      (select p.internal_slot from public.igr_v4_players p where p.room_code=upper(trim(p_code))
        and p.player_token=p_player_token and p.id::text=raw#>>'{player,id}'),
      raw#>'{player,private_state}'),false);
 end if;
$insert$||needle;
  ELSE
   needle:='    v_players := v_players || jsonb_build_array(jsonb_build_object(';
   replacement:=$insert$
    if v_assigned[v_idx]='suspect' then
      v_card:=igr_private.igr_editorial_apply_card('v99',p_scenario_id,v_slots[v_idx],v_card);
    end if;
$insert$||needle;
  END IF;
  IF (length(def)-length(replace(def,needle,'')))/length(needle)<>1 THEN RAISE EXCEPTION 'Unexpected function definition: %',sig; END IF;
  EXECUTE replace(def,needle,replacement);
 END LOOP;
 WITH live AS (
  SELECT 'v99' source,scenario_id,variant_id,content_md5,manuscript FROM igr_private.igr_v99_variant_manuscripts
  UNION ALL SELECT 'omerta',scenario_id,variant_id,content_md5,manuscript FROM igr_private.igr_omerta_standalone_manuscripts
 )
 UPDATE igr_private.igr_editorial_card_proposals_20261211 p SET status='accepted'
 FROM live l WHERE p.source=l.source AND p.scenario_id=l.scenario_id AND p.variant_id=l.variant_id
  AND p.status='candidate' AND p.field='what_you_know' AND p.source_md5=l.content_md5
  AND EXISTS(SELECT 1 FROM jsonb_array_elements(l.manuscript->'private_cards') c WHERE c->>'slot'=p.slot AND c->>p.field=p.original_text);
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>64 THEN RAISE EXCEPTION 'Expected 64 eligible proposals, got %',n; END IF;
 -- Prove exact replacement and unchanged unrelated fields for all accepted rows.
 IF EXISTS(SELECT 1 FROM igr_private.igr_editorial_card_proposals_20261211 p WHERE p.status='accepted'
  AND igr_private.igr_editorial_apply_card(p.source,p.scenario_id,p.slot::integer,jsonb_build_object('what_you_know',p.original_text,'objective','TEST')) IS DISTINCT FROM jsonb_build_object('what_you_know',p.proposed_text,'objective','TEST'))
 THEN RAISE EXCEPTION 'Editorial exact match regression'; END IF;
END $patch$;

