# Return bookings for missed training

An existing registrant can reserve the next available Saturday after their current class ends, or if the session is cancelled. Confirmed attendance prevents a return reservation; a Zoom click is not treated as attendance. Registration must be enabled and the account active. The person explicitly agrees to fresh email and WhatsApp reminders in a confirmation modal.

The initial `training_registrations` row stays unchanged. `training_rebookings` records each subsequent session, its previous date, source, consent, reminder preferences and join click. Referrals, rewards, source attribution and the public all-time unique registration count continue to use the original registration. Returning never creates a new conversion event or referral credit.

The existing outbox gains a non-null `bookingKey`, empty for original bookings and the return booking's ID for later classes. Its uniqueness constraint includes that key. Delivery workers resolve the session belonging to each notice; a new reservation cannot rewrite old reminder dates or receipts. Only unsent pending notices for the previous booking are cancelled. Uncertain sends retain their existing review rules. Calendar identities include the return booking ID.

The reservation transaction serializes on the existing programme lock. It checks the previous date to reject stale changes, and repeated clicks against an already-reserved future class return the existing reservation. There is no automatic weekly enrolment. Both authenticated My Training and signed joining links expose the same flow. Previously emailed links remain usable for accessing the current booking and reserving another class after it ends.

Admin Training shows original and return bookings separately, counts reservations for their respective sessions, and records attendance against the selected booking. Cancelling a class stops and queues cancellation messages only for bookings in that session. Existing Training access rules are unchanged.

Apply `scripts/training/migrate-rebookings.cjs --apply` only to a guarded local target while reviewing. Production additionally requires `--production` and the owner's release approval. Run this targeted migration before releasing either application; do not run the historical migration chain. Older deployed code remains compatible with the empty default booking key while the code release is being prepared. No production migration or code push is part of local implementation.

Checks: `tests/training-rebooking.test.cjs`, the guarded `tests/training-rebooking.database.cjs`, existing training tests, and `tests/training-whatsapp.database.cjs`. Integration senders are injected recorders; no real messages are sent locally.
