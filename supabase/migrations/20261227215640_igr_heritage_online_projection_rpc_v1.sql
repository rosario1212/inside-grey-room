-- Additive read-only, player-token authenticated projection.
-- No existing RPC is replaced, no role or outcome can be specified by the caller.
create function public.igr_heritage_online_projection_v1(p_code text,p_player_token uuid)
returns jsonb language sql stable security definer set search_path to ''
as $projection$
  select igr_private.igr_heritage_static_view_v1(p_code,p_player_token);
$projection$;
revoke all on function public.igr_heritage_online_projection_v1(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.igr_heritage_online_projection_v1(text,uuid) to anon,authenticated;
comment on function public.igr_heritage_online_projection_v1(text,uuid) is 'Read-only Heritage projection; validates unique player token and room membership, uses authoritative role and stage. No cache. Does not replace legacy sync or enable billing.';
