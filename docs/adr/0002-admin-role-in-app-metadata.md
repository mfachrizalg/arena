# 0002: Admin role in app_metadata

Status: accepted (2026-12-08)

## Context
Only staff may read and update Pendaftaran. Participants never sign in. Public forms must write without an account.

## Decision
Admins are invite-only Supabase Auth users with `app_metadata.role = 'admin'`, enforced by RLS. Sign-ups are off. Public forms insert anonymously with insert-only column grants; `status` is not granted to anon.

## Consequences
- `app_metadata` is not user-editable, so the JWT claim is trustworthy in policies.
- No admins table and no participant accounts to maintain.
- Creating an admin needs the secret key (`scripts/create-admin.mts`).
