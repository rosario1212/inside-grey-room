-- 004: read-only, never returns private text.
with p as materialized (
  select variant_id, igr_private.igr_v230_004_build_pack(manuscript) as pack,
         manuscript->'v286_investigations'->'optional_investigations' as optional
  from igr_private.igr_v99_variant_manuscripts
  where scenario_id='004' and editorial_status='ready'
), cards as (
  select variant_id,count(*) as cards,
    max(cardinality(regexp_split_to_array(trim(c->>'objective_main'),'\s+'))) as max_goal_words,
    max(cardinality(regexp_split_to_array(trim(concat_ws(' ',c->>'story',c->>'anchors',c->>'hide',c->>'chronology',c->>'objective_main')),'\s+'))) as max_card_words,
    count(*) filter(where nullif(trim(c->>'objective_main'),'') is null or c->>'position' is distinct from c->>'objective_main') as missing_or_divergent
  from p cross join lateral jsonb_array_elements(pack->'suspects') c group by variant_id
), evidence as (
  select variant_id, 'core' as kind, e from p cross join lateral jsonb_array_elements(pack->'investigation_004') e
  union all
  select variant_id, 'optional', e from p cross join lateral jsonb_array_elements(optional) e
), counts as (
  select variant_id,kind,count(*) as clues,
    count(*)-count(distinct nullif(e->>'id','')) as invalid_or_duplicate_ids,
    count(*) filter(where nullif(trim(e->>'result'),'') is null) as empty_results
  from evidence group by variant_id,kind
)
select cards.*, c.clues as core_clues, o.clues as optional_clues,
  c.invalid_or_duplicate_ids+o.invalid_or_duplicate_ids as invalid_or_duplicate_ids,
  c.empty_results+o.empty_results as empty_results
from cards join counts c on c.variant_id=cards.variant_id and c.kind='core'
join counts o on o.variant_id=cards.variant_id and o.kind='optional' order by cards.variant_id;
