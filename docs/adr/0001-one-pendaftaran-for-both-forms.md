# 0001: One Pendaftaran for both forms

Status: accepted (2026-12-08)

## Context
The detail-page sidebar form and the 3-step wizard both collect leads. Two entities would mean two admin queues and two follow-up lifecycles.

## Decision
Both forms create one `registrations` row (a Pendaftaran). Link `training_id` (and `schedule_id`) when a catalog Pelatihan is known; otherwise store free-text `training_title`. `source` records `detail` or `wizard`.

## Consequences
- One admin queue and one Status Pendaftaran lifecycle.
- A Pendaftaran is a lead, not a confirmed seat.
- Free-text titles have no foreign key; admins read them as typed.
