-- A player token must never be put into a URL or be usable through a GET RPC.
-- VOLATILE intentionally makes PostgREST reject GET; the function does not change game state.
create or replace function public.igr_heritage_online_projection_v1(p_code text,p_player_token uuid)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $projection$
begin
  perform pg_catalog.set_config('response.headers','[{"Cache-Control":"private, no-store, max-age=0"}]',true);
  return igr_private.igr_heritage_static_view_v1(p_code,p_player_token);
end;
$projection$;
revoke all on function public.igr_heritage_online_projection_v1(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.igr_heritage_online_projection_v1(text,uuid) to anon,authenticated;
