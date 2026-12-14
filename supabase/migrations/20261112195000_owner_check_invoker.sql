alter function public.is_owner() security invoker;
revoke execute on function public.is_owner() from public, anon;
