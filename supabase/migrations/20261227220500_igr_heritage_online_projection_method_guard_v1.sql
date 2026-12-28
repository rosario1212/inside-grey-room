-- Defense in depth against PostgREST schema-cache lag or GET-capable clients.
-- Direct SQL test callers set request.method=POST for the fixture transaction.
create or replace function public.igr_heritage_online_projection_v1(p_code text,p_player_token uuid)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $projection$
begin
  perform pg_catalog.set_config('response.headers','[{"Cache-Control":"private, no-store, max-age=0"}]',true);
  if pg_catalog.current_setting('request.method',true) is distinct from 'POST' then
    perform pg_catalog.set_config('response.status','405',true);
    return pg_catalog.jsonb_build_object('ok',false,'error','unavailable');
  end if;
  return igr_private.igr_heritage_static_view_v1(p_code,p_player_token);
end;
$projection$;
revoke all on function public.igr_heritage_online_projection_v1(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.igr_heritage_online_projection_v1(text,uuid) to anon,authenticated;
notify pgrst,'reload schema';
