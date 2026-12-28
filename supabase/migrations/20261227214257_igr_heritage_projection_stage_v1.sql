create table igr_private.igr_heritage_projection_stage_v1 (
 campaign text not null check(campaign in ('cendres','kuroi','maitre')),
 chapter integer not null check(chapter between 1 and 5),
 kind text not null check(kind in ('role','outcome')),
 subject_id text not null check(subject_id ~ '^[a-z][a-z0-9_]{0,63}$'),
 variant text not null check(variant in ('-','fiscal','blind','link')),
 relation text not null check(relation in ('-','unknown','broken','aligned','conditional','strained')),
 payload jsonb not null check(jsonb_typeof(payload)='object'),
 source_revision text not null check(source_revision ~ '^[a-f0-9]{40}$'),
 primary key(campaign,chapter,kind,subject_id,variant,relation),
 check((campaign='maitre' and kind='role' and variant<>'-') or
       ((campaign<>'maitre' or kind='outcome') and variant='-' and relation='-')),
 check(case when kind='role' then jsonb_typeof(payload->'secret')='string' and jsonb_typeof(payload->'objective')='string'
            else jsonb_typeof(payload->'title')='string' end)
);
alter table igr_private.igr_heritage_projection_stage_v1 enable row level security;
revoke all on table igr_private.igr_heritage_projection_stage_v1 from public,anon,authenticated,service_role;
comment on table igr_private.igr_heritage_projection_stage_v1 is 'Non-live private Heritage role and base outcome projections. No API exposure. Client integration and full dynamic state projection remain separate.';

