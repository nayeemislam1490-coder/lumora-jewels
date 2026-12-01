-- Track an order: returns the order only when BOTH the order code and the phone number match.
create or replace function track_order(p_id text, p_phone text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object('id', o.id, 'status', coalesce(o.status, 'Processing'), 'item_text', o.item_text, 'total', o.total, 'created_at', o.created_at)
  from orders o
  where o.id = upper(trim(p_id))
    and length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 7
    and right(regexp_replace(o.phone, '\D', '', 'g'), 10) = right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10)
  limit 1;
$$;

revoke all on function track_order(text, text) from public;
grant execute on function track_order(text, text) to anon, authenticated;
