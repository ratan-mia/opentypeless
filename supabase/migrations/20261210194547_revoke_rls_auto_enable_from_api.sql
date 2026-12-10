-- Event-trigger helper; it never needs to be callable through the REST API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
