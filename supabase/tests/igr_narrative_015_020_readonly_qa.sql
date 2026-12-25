-- Read-only narrative QA; no story text in output.
WITH cases AS (
 SELECT scenario_id,variant_id,manuscript,
 CASE scenario_id WHEN '015' THEN 'v450' WHEN '016' THEN 'v480' WHEN '017' THEN 'v320' WHEN '018' THEN 'v540' WHEN '019' THEN 'v570' ELSE 'v600' END AS prefix
 FROM igr_private.igr_v99_variant_manuscripts WHERE scenario_id BETWEEN '015' AND '020'
), cards AS (
 SELECT scenario_id,variant_id,
 cardinality(regexp_split_to_array(trim(concat_ws(' ',c->>'identity',c->>'story',c->>'your_chronology',c->>'what_you_know',c->>'what_you_hide',c->>'objective')), '\s+')) AS words
 FROM cases CROSS JOIN LATERAL jsonb_array_elements(manuscript->'private_cards') c
), metrics AS (
 SELECT scenario_id,variant_id,jsonb_array_length(manuscript->(prefix||'_runtime_trames')) AS trames,
 jsonb_array_length(manuscript->(prefix||'_investigations')) AS investigations,
 length(trim(manuscript->>'final_reveal')) AS reveal_chars FROM cases
)
SELECT m.scenario_id,m.variant_id,m.trames,m.investigations,m.reveal_chars,
 count(*) AS cards,max(c.words) AS max_card_words,count(*) FILTER(WHERE c.words>160) AS cards_over_160
FROM metrics m JOIN cards c USING(scenario_id,variant_id)
GROUP BY m.scenario_id,m.variant_id,m.trames,m.investigations,m.reveal_chars ORDER BY m.scenario_id,m.variant_id;
