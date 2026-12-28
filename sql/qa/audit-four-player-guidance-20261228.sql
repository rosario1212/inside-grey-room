-- Read-only checks on generated packs: aggregate outputs, no private text.
with m as (select scenario_id,variant_id,manuscript from igr_private.igr_v99_variant_manuscripts where scenario_id in ('001','003','004','005','006','009') and editorial_status='ready'), p as materialized (select scenario_id,variant_id,case scenario_id when '001' then igr_private.igr_v181_001_build_pack(manuscript) when '003' then igr_private.igr_v220_003_build_pack(manuscript) when '004' then igr_private.igr_v230_004_build_pack(manuscript) when '005' then igr_private.igr_v250_005_build_pack(manuscript) when '006' then igr_private.igr_v260_006_build_pack(manuscript) when '009' then igr_private.igr_v330_009_build_pack(variant_id) end pack from m), c as (
 select scenario_id,variant_id,x
 from p cross join lateral jsonb_array_elements(pack->'suspects') x
), w as (
 select *,cardinality(regexp_split_to_array(trim(x->>'objective_main'),'\s+')) as goal_words,
 cardinality(regexp_split_to_array(trim(concat_ws(' ',x->>'story',x->>'anchors',x->>'hide',x->>'chronology',x->>'objective_main')),'\s+')) as card_words
 from c
)
select scenario_id,count(*) as cards,max(goal_words) as max_goal_words,max(card_words) as max_card_words,
 count(*) filter(where nullif(trim(x->>'objective_main'),'') is null) as missing_goal,
 count(*) filter(where goal_words>25) as long_goal,
 count(*) filter(where x->>'position' is distinct from x->>'objective_main') as divergent_goal,
 count(*) filter(where concat_ws(' ',x->>'story',x->>'anchors',x->>'hide',x->>'chronology') ~* '(tu ignores que\M|tu ne sais pas que\M|sans savoir que\M)') as review_unknown_fact
from w group by scenario_id order by scenario_id;

with m as (select scenario_id,variant_id,manuscript from igr_private.igr_v99_variant_manuscripts where scenario_id in ('001','003','004','005','006','009') and editorial_status='ready'), p as materialized (select scenario_id,variant_id,case scenario_id when '001' then igr_private.igr_v181_001_build_pack(manuscript) when '003' then igr_private.igr_v220_003_build_pack(manuscript) when '004' then igr_private.igr_v230_004_build_pack(manuscript) when '005' then igr_private.igr_v250_005_build_pack(manuscript) when '006' then igr_private.igr_v260_006_build_pack(manuscript) when '009' then igr_private.igr_v330_009_build_pack(variant_id) end pack from m) select scenario_id,count(*) filter(where relation->>'text' ~* '(tu ignores que\M|tu ne sais pas que\M|sans savoir que\M)') as review_unknown_fact_in_relationships from p cross join lateral jsonb_each(pack->'relations') cross join lateral jsonb_array_elements(value) relation group by scenario_id order by scenario_id;
