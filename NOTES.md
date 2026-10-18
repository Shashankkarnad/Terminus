# Mini SaaS 5-hour experiment — running notes
Start: 2026-10-18 04:16 UTC (15:16 AEDT)

## Environment facts (verified)
- No Stripe/Vercel/Supabase creds in session. GH token present (scope: shashankkarnad/terminus).
- Payment link must be created by user in their Stripe dashboard.

## 0:00 Research
### Research method + limits (verified)
- reddit.com, old.reddit.com, hn.algolia.com, api.pullpush.io: blocked by environment network policy (CONNECT 403).
- WebFetch of any page failed (DNS ENOTFOUND), incl. consumer.vic.gov.au, collings.com.au, choice.community, foodlabelmaker.com.
- Only working channel: web search. Evidence below = search-result excerpts + their URLs. I could NOT open the pages to re-check wording.
- No direct "I'd pay for X" posts were surfaced. Willingness-to-pay evidence is INDIRECT (adjacent tools charging money).
- Scores are my judgement (estimates), 1-5. P=pain, W=willingness to pay, R=reachability, B=buildable in 3h.

### 20 candidates
| # | Niche | Who pays | What they pay now / current solution | Source(s) | P | W | R | B | Total |
|---|---|---|---|---|---|---|---|---|---|
| 1 | VIC rental safety-check tracker (gas+electrical every 2y, smoke alarms yearly, records) for self-managing landlords | Self-managing VIC rental providers (~18% of private rentals, 2021) | Calendar/spreadsheet; or all-in-one landlord apps: Landlord Wise ~A$50/mo, propkt US$49/yr–$12/mo, Collings platform | energysafe.vic.gov.au/community-safety/energy-safety-guides/home-safety/tenants-and-renting-laws ; consumer.vic.gov.au/.../rental-providers-gas-and-electrical-safety ; vic.gov.au/sites/default/files/2026-04/CRT-Diagram-of-Victorian-rented-sector-2021.pdf ; capterra.com/p/10039696/Landlord-Wise/ ; g2.com/sellers/propkt ; collings.com.au/?p=31893 | 3 | 2 | 3 | 5 | 13 |
| 2 | Sports club WWCC register + expiry | Club secretaries/registrars | State toolkits tell clubs to keep a spreadsheet; PlayHQ PlaySafe (Oho) automates verification | wa.gov.au/media/39473/download ; vic.gov.au/sites/default/files/2023-05/RecordKeepingSheet.pdf ; get.playhq.com/features/play-safe | 3 | 1 | 4 | 5 | 13 |
| 3 | WWCC tracking for churches/other child-related orgs | Org admins | ChurchSuite custom fields; Safe Ministry Check auto-verify | support.churchsuite.com/article/703-case-study-managing-wwcc-checks ; safeministrycheck.com.au/automatic-working-with-children-checks/ | 3 | 2 | 3 | 5 | 13 |
| 4 | NSW Food Safety Supervisor certificate expiry (5y) | Cafe owners | Training providers' recert reminders; certificate on wall | service.nsw.gov.au/node/74576 ; foodauthority.nsw.gov.au/node/3186 ; foodsafety.com.au/courses/nsw-recertification | 2 | 1 | 4 | 5 | 12 |
| 5 | NSW AFSS due-date tracker for small/self-managed strata | Strata committees | Council courtesy letters (not guaranteed); strata manager. Late fines e.g. Burwood $1,000/wk | burwood.nsw.gov.au/Planning-Building/Fire-Safety/Annual-Fire-Safety-Statement-AFSS ; stratachoice.com.au/wp-content/uploads/2022/11/Annual-Fire-Safety-Fact-sheet-0722.pdf | 4 | 2 | 2 | 5 | 13 |
| 6 | Subcontractor insurance/licence expiry chaser | Small builders | CertCove, TrackMyVendor, Novato, LinkSafe, Archdesk (from ~$19/mo) | getapp.com.au/software/2113807/certcove ; getapp.com.au/software/2084046/trackmyvendor ; slashdot.org/software/comparison/LinkSafe-vs-Novato/ | 4 | 4 | 3 | 3 | 14 (crowded) |
| 7 | Generic staff certificate expiry tracker | SMB ops | Expiration Reminder (from $49/mo), Lido, Excel templates on Fiverr | expirationreminder.com ; lido.app/expiration-reminders | 3 | 3 | 2 | 4 | 12 (crowded) |
| 8 | Tradie quote follow-up | Tradies | QuoteMate (free/$49/mo), Tradify, Hovea (A$10/user/mo) | peerlist.io/thomas_andrew/project/quotemate ; tradifyhq.com/au/features/quoting-software ; capterra.com/p/10048964/Hovea-Quotes-for-Tradies/ | 3 | 3 | 3 | 2 | 11 |
| 9 | Bookkeeper client-document chasing | Bookkeepers | Content Snare, SharpFiles, Collectizi, FluidForms | alternativeto.net/software/content-snare | 3 | 3 | 3 | 2 | 11 |
| 10 | Music teacher studio admin | Private teachers | My Music Staff $16.95/mo, ~98% positive reviews (low pain) | capterra.com/p/148451/My-Music-Staff/pricing/ | 2 | 3 | 3 | 1 | 9 |
| 11 | Small cafe rostering | Cafe owners | Deputy (price complaints in reviews), Planday, When I Work | capterra.com/p/167811/Deputy/reviews/?page=4 | 3 | 3 | 3 | 1 | 10 |
| 12 | Airbnb turnover cleaning schedule | STR hosts | Turno software free (5% marketplace fee), WhatsApp | turno.com | 3 | 1 | 3 | 2 | 9 |
| 13 | NDIS sole-trader invoicing | Support workers | Astalty, Kygra Care, ShiftCare ($8–50/user/mo) | astalty.com.au/ndis-software-for-sole-traders ; shiftcare.com/blog/how-much-does-it-cost-to-register-as-an-ndis-provider | 4 | 3 | 3 | 1 | 11 |
| 14 | Tutor term invoicing | Tutors | Free templates, Tutorbase | enerpize.com/templates/tutoring-invoice-template ; getapp.com.au/software/2081267/tutorbase | 2 | 2 | 3 | 3 | 10 |
| 15 | Etsy AU fee + GST calculator | Etsy sellers | Many free calculators | globalfeecalculator.com/etsy-fee-australia/ | 2 | 1 | 4 | 5 | 12 |
| 16 | Open home sign-in | Agents | Open Home Pro, OpenSign, paper | apps.apple.com/app/id899726785 | 2 | 2 | 4 | 3 | 11 |
| 17 | PEAL allergen label generator for small producers | Bakeries/market makers | Nutritics, FoodWorks online, Food Label Maker; FSANZ est. $2–4k per SKU to relabel | nutritics.com/en/blog/what-is-the-new-plain-english-allergen-labelling-peal-legislation/ ; foodworks.online/nutrition-labelling/peal-and-foodworks | 4 | 3 | 3 | 3 | 13 (allergen-safety liability risk) |
| 18 | Cafe allergen matrix for unpackaged food (display/on-request duty) | Cafe owners | Paper, staff memory | foodauthority.nsw.gov.au/node/34080 ; sahealth.sa.gov.au (food labelling guide) | 3 | 2 | 4 | 4 | 13 (same liability risk) |
| 19 | Junior club canteen/volunteer roster | Club volunteers | TeamApp (free), ClubVolunteer A$15/mo | capterra.com/p/172000/Team-App/reviews/ ; capterra.com/p/253159/Club-Volunteer/ | 2 | 2 | 4 | 3 | 11 |
| 20 | Mobile dog groomer booking | Groomers | My Pet Groomer from $108/mo, Groomer.io US$79 | getapp.com/sales-software/a/my-pet-groomer/ ; capterra.com.au/software/1038007/groomerio | 3 | 3 | 3 | 1 | 10 |

### Honest read
- Nothing scored a clear winner. Highest raw score (#6) is crowded with funded AU tools.
- No candidate has verified direct "I'd pay" evidence. This is a cheap WTP smoke test, not a validated business.

## 1:00 Decide — one-page spec
**Product:** CheckDue VIC — safety-check tracker for self-managing Victorian rental providers.
**Why this one:** legal obligation with records + disclosure duties (energysafe.vic.gov.au, consumer.vic.gov.au); incumbents are all-in-one landlord suites (Landlord Wise ~A$50/mo; propkt) — nobody sells *just this* cheaply; buildable with zero backend; ~18% of VIC private rentals self-managed (2021, vic.gov.au CRT diagram). Weakness: a free calendar entry is a real substitute.
**Single core feature:** enter each property's last gas / electrical / smoke-alarm check (+ tradie name, licence no., outstanding recommendations) → see what is overdue / due soon, and add every due date to your calendar (.ics with 30-day and 7-day alerts).
**Free:** 1 property, dashboard + calendar file. Data stays in the browser (no account, no personal data sent anywhere).
**Pro A$29/year:** unlimited properties + printable safety-check record per property (the records you must keep and produce on request) + JSON backup/CSV export.
**Payment:** Stripe Payment Link (user creates; recurring A$29/yr). Success URL unlocks Pro in that browser (client-side; bypassable — acceptable for a WTP test).
**Kill criterion:** within 14 days of the first posts, if ≥150 visitors from landlord communities produce **<2 paid** and **<10 waitlist sign-ups**, stop. Also stop if 5 of the first 10 landlords spoken to say their gasfitter/electrician already reminds them and they would not pay.
**Out of scope:** email/SMS reminders, accounts, other states, tradie booking.
**Legal guardrails:** not legal advice; links to CAV/ESV; waitlist uses explicit opt-in (Spam Act), privacy notice, no tracking cookies (GoatCounter is cookieless).
