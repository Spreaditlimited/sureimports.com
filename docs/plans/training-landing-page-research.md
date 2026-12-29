# Training registration landing page

## Research and decisions

Sources reviewed for the public `/register` redesign:

- [Unbounce webinar landing-page examples](https://unbounce.com/landing-page-examples/webinar-landing-page-examples/): communicate the benefit, speaker and event logistics, with a clear registration action.
- [HubSpot landing-page best practices](https://blog.hubspot.com/marketing/landing-page-best-practices): make the offer specific and limit competing navigation and form requirements.
- [HubSpot webinar landing-page examples](https://blog.hubspot.com/website/webinar-landing-page-examples): put speaker credibility and session details near registration.
- [Nielsen Norman Group: Placeholders in Form Fields Are Harmful](https://www.nngroup.com/articles/form-design-placeholders/): retain visible field labels; examples supplement them.

These are design inputs, not evidence that this particular page will achieve a conversion uplift.

## Local implementation

Focused header, clear China-to-Nigeria training offer, real host portrait, existing business trust information, short labelled form, practical agenda and expandable FAQs. The page uses the shared content width. On desktop the form is 540px wide with a smaller gap to its left, following owner feedback; narrower breakpoints retain their own responsive layout. Mobile has an early link to the form.

The Google rating describes business reviews, and the account count describes registered accounts, not training participants. No artificial urgency or unsupported attendance claims were added. Registration, CAPTCHA, account setup and reminder behavior are preserved.

## Verification and release

Inspected the local desktop view and 393px mobile layout, including the host, trust information and form. Corrected logo intrinsic dimensions to match the source files. The shared design-foundation check passed. No production deployment or live training emails were triggered by this design work.

After launch, evaluate successful registrations against form visits and investigate validation, CAPTCHA and submission failures before drawing conclusions about conversion performance.
