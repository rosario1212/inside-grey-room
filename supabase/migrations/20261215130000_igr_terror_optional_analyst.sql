-- Terreur 026-028: five or six players; Analyst optional.
BEGIN;
DO $patch$
DECLARE fn text; anchor text; replacement text;
BEGIN
 SELECT pg_get_functiondef('public.igr_v4_min_players(text)'::regprocedure) INTO fn;
 anchor:='when p_scenario in (''026'',''027'',''028'') then 6 /* v703 terror six-person minimum */';
 replacement:='when p_scenario in (''026'',''027'',''028'') then 5 /* terror five-player minimum */';
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror minimum anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);

 SELECT pg_get_functiondef('public.igr_v4_role_for_seat(text,integer,integer)'::regprocedure) INTO fn;
 anchor:=$old$   if p_count<>6 or p_seat not between 0 and 5 then raise exception 'TERREUR requires exactly six players'; end if;$old$;
 replacement:=$new$   if p_count not in (5,6) or p_seat not between 0 and p_count-1 then raise exception 'TERREUR requires five or six players'; end if;
   if p_count=5 then return (array['enqueteur','officier_liaison','suspect','suspect','suspect']::text[])[p_seat+1]; end if;$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror roster anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);

 SELECT pg_get_functiondef('public.igr_v4_role_capacity(text,integer,text)'::regprocedure) INTO fn;
 anchor:=$old$   case r when 'enqueteur','analyste','officier_liaison' then return 1;$old$;
 replacement:=$new$   case r when 'enqueteur','officier_liaison' then return 1;
     when 'analyste' then return case when p_count=6 then 1 else 0 end;$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror capacity anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);

 SELECT pg_get_functiondef('public.igr_v4_choose_random_role(text,uuid)'::regprocedure) INTO fn;
 anchor:=$old$('temoin'),('don'),('bras_droit')) as q(role)$old$;
 replacement:=$new$('temoin'),('don'),('bras_droit'),('officier_liaison')) as q(role)$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'random role anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);
 -- Dossier 027: keep the two axes distinct even with only one investigator.
 SELECT pg_get_functiondef('public.igr_v33_terror_rate(text,uuid,text,text)'::regprocedure) INTO fn;
 anchor:=$old$if p.public_role<>'analyste' then raise exception 'analyste only'; end if;$old$;
 replacement:=$new$if p.public_role<>'analyste' AND NOT (p.public_role='enqueteur' AND NOT EXISTS (SELECT 1 FROM public.igr_v4_players x WHERE x.room_code=r.code AND x.public_role='analyste')) then raise exception 'assessment role only'; end if;$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror sincerity anchor changed'; END IF;
 fn:=replace(fn,anchor,replacement);
 anchor:=$old$actor_label:='L’Analyste';$old$;
 replacement:=$new$actor_label:=CASE WHEN p.public_role='enqueteur' THEN 'L’Enquêteur' ELSE 'L’Analyste' END;$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror assessment label anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);

 -- The current UI grants this abstract recommendation to the Investigator.
 -- Preserve any historical inspector permissions in already-started rooms.
 SELECT pg_get_functiondef('public.igr_v33_terror_decide_027(text,uuid,text)'::regprocedure) INTO fn;
 anchor:=$old$p.public_role<>'inspecteur' or r.phase<>'locking'$old$;
 replacement:=$new$p.public_role NOT IN ('inspecteur','enqueteur') or r.phase<>'locking'$new$;
 IF position(anchor IN fn)=0 THEN RAISE EXCEPTION 'terror recommendation anchor changed'; END IF;
 EXECUTE replace(fn,anchor,replacement);
END $patch$;

DO $verify$
DECLARE sid text; n integer; seat integer; role_name text; expected text[]; actual integer;
BEGIN
 FOREACH sid IN ARRAY ARRAY['026','027','028'] LOOP
  IF public.igr_v4_min_players(sid)<>5 OR public.igr_v4_max_players(sid)<>6 THEN
   RAISE EXCEPTION 'bad bounds: %',sid;
  END IF;
  FOR n IN 5..6 LOOP
   expected:=CASE WHEN n=5 THEN ARRAY['enqueteur','officier_liaison','suspect','suspect','suspect']
    ELSE ARRAY['enqueteur','analyste','officier_liaison','suspect','suspect','suspect'] END;
   FOR seat IN 0..n-1 LOOP
    IF public.igr_v4_role_for_seat(sid,seat,n) IS DISTINCT FROM expected[seat+1] THEN
     RAISE EXCEPTION 'bad roster: % % %',sid,n,seat;
    END IF;
   END LOOP;
   FOREACH role_name IN ARRAY ARRAY['enqueteur','analyste','officier_liaison','suspect','inspecteur','expert','procureur','juge','maitre','temoin','journaliste'] LOOP
    SELECT count(*) INTO actual FROM unnest(expected) AS roles(role) WHERE role=role_name;
    IF public.igr_v4_role_capacity(sid,n,role_name) IS DISTINCT FROM actual THEN
     RAISE EXCEPTION 'bad capacity: % % %',sid,n,role_name;
    END IF;
   END LOOP;
  END LOOP;
 END LOOP;
 IF public.igr_v4_role_capacity('031',6,'maitre')<>1 THEN RAISE EXCEPTION 'Cartel capacity changed'; END IF;
END $verify$;
COMMIT;
