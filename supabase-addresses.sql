-- Saved addresses for each customer. A customer sees and changes only their own addresses.
create table if not exists customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,
  name text not null,
  phone text not null,
  district text not null,
  address text not null,
  created_at timestamptz default now()
);

alter table customer_addresses enable row level security;

drop policy if exists "own addresses read" on customer_addresses;
drop policy if exists "own addresses write" on customer_addresses;
drop policy if exists "own addresses delete" on customer_addresses;
create policy "own addresses read" on customer_addresses for select to authenticated using (user_id = auth.uid());
create policy "own addresses write" on customer_addresses for insert to authenticated with check (user_id = auth.uid());
create policy "own addresses delete" on customer_addresses for delete to authenticated using (user_id = auth.uid());
