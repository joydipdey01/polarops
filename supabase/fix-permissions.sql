-- PolarOps: table permissions for signed-in users (Row Level Security still restricts rows to each organisation)
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.expeditions, public.personnel, public.movements, public.cargo_items,
  public.inventory_items, public.incidents, public.reports
to authenticated;

grant select on public.organizations, public.profiles to authenticated;
grant update (name) on public.organizations to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

grant execute on function public.current_org_id() to authenticated;
grant execute on function public.is_org_admin() to authenticated;
grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to anon, authenticated;
