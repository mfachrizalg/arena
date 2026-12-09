create schema if not exists private;
create function private.lock_demo_credentials() returns trigger
language plpgsql set search_path = '' as $$
begin raise exception 'demo account credentials are read-only'; end $$;
create trigger lock_demo_credentials
  before update of encrypted_password, email, phone on auth.users
  for each row when (old.raw_app_meta_data ->> 'demo' = 'true' and (
    new.encrypted_password is distinct from old.encrypted_password
    or new.email is distinct from old.email or new.phone is distinct from old.phone))
  execute function private.lock_demo_credentials();
