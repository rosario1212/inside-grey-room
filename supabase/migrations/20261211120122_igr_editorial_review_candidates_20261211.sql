-- Private editorial staging only. No live manuscript, room, scoring or RPC changes.
create table igr_private.igr_editorial_card_proposals_20261211 (
 source text not null check(source in ('v99','omerta')),
 scenario_id text not null,
 variant_id text not null,
 slot text not null,
 field text not null check(field in ('what_you_know','story','your_chronology','what_you_hide','objective')),
 source_md5 text not null,
 original_text text not null,
 proposed_text text not null check(length(trim(proposed_text))>0),
 reason text not null,
 status text not null default 'candidate' check(status in ('candidate','accepted','rejected')),
 created_at timestamptz not null default now(),
 primary key(source,scenario_id,variant_id,slot,field),
 check(original_text<>proposed_text)
);
alter table igr_private.igr_editorial_card_proposals_20261211 enable row level security;
revoke all on table igr_private.igr_editorial_card_proposals_20261211 from public, anon, authenticated, service_role;
comment on table igr_private.igr_editorial_card_proposals_20261211 is 'Internal editorial proposals only; not used by game runtime. Never publish source or candidate text in GitHub.';
