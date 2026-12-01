-- Customer accounts: each order is linked to the customer who placed it while signed in.
alter table orders add column if not exists user_id uuid references auth.users(id);

-- Fill user_id automatically for orders placed by a signed-in customer.
create or replace function set_order_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists orders_set_owner on orders;
create trigger orders_set_owner before insert on orders
  for each row execute function set_order_owner();

-- A customer can read only their own orders. The admin keeps full access (existing rules).
drop policy if exists "customer reads own orders" on orders;
create policy "customer reads own orders" on orders
  for select to authenticated
  using (user_id = auth.uid());
