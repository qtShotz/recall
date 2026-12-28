# Recall: product audit

Prepared so an outside advisor can judge which sector this product should be built for. Everything below describes the app as it exists today (clickable prototype, October 2026), including what is real and what is simulated.

## 1. One-paragraph summary

Recall is a private notebook for the people you meet. Right after meeting someone, you say or type a sentence ("Met Lena at the library, she's into chess and film, Priya introduced us") and the app turns it into a structured record: name, when, where, how you met, who introduced you, interests, and notes. From there it reminds you to reach out on a schedule you choose, drafts what to say based on their interests and what is going on in their life, shows where and when you met everyone, shows how your contacts connect to each other, suggests introductions (only if both people say yes), briefs you before you run into someone, and helps you plan a group get-together. It is deliberately not a social network: no feed, no followers, no public profiles, and the other person never sees your notes.

Positioning in one line: a relationship memory and follow-up tool, built around the moment right after you meet someone.

## 2. Status: what is real and what is simulated

It is a front-end prototype with seeded demo data. There is no backend and no real AI.

| Area | Today | Reality check |
| --- | --- | --- |
| Data | One JSON document in the browser's localStorage, per device | No accounts, no sync, no multi-device, data lost if browser storage is cleared |
| Sign-in | Mock: any email and password, or Apple/Google buttons, "sign in" as the demo user | No real authentication |
| "AI" | Rule-based text parsing and templates | No language model. Parsing, openers, intro reasons and guest ranking are deterministic rules |
| Reminders | In-app only, computed from due dates | No push notifications, email or SMS |
| Messaging | Opens the phone's SMS app with a prefilled text, or copies text | Nothing is sent by the app itself |
| Location | Browser geolocation, falls back to a fixed demo campus | Place names come from a small list of demo places |
| Voice | Browser speech recognition where supported | Works in Chrome/Safari; no custom speech model |
| Calendar | One fixed fake event ("Robotics club, 10 min") | No calendar integration |
| "Add me" link | A local link that writes into the same browser's storage | The other person's phone cannot actually reach it, since there is no server |
| Intros | Double opt-in flow is built, but replies are simulated from a demo box | No messages actually go to the two people |
| Face lock | Mock lock screen with an Unlock button | No biometrics |
| Deployment | Live on Vercel as a static-friendly Next.js app, installable as a PWA, opens offline | Demo only |

Seed data: 6 sample contacts for a college student named Abe (film club, tennis, robotics, investment society, orientation, a dorm mixer). The People header shows a padded "47 met" count (labelled as a mock).

## 3. Who it is built for today

The demo persona is a college student building a network on campus (clubs, mixers, orientation). The copy, seed data and examples all reflect that. Nothing in the data model is student-specific, though: it stores people, places, dates, interests, notes and follow-up cadence.

## 4. Core jobs the product does

1. Capture a person in about ten seconds, by voice or text, while the memory is fresh.
2. Remember context: how you met, who introduced you, what they care about, what you promised ("open loops"), what is happening in their life (an interview Thursday, a sibling starting college).
3. Prompt follow-up: due dates by closeness (close friend, friend, just met), a daily-use home screen of who is due, and drafted messages.
4. Give before you ask: when someone has an upcoming event, the nudge suggests a supportive message rather than a generic catch-up.
5. Prepare for encounters: a "Heads up" brief before an event where you will likely see someone.
6. Reveal structure: see contacts by place (map), by time (timeline), and by how they connect (network graph).
7. Connect people safely: suggest an intro between two contacts who share interests and have never met, only if both opt in.
8. Organize: plan a hangout ("boba after class Thursday"), get the people who would click, and a message to paste in a group chat.
9. Let others add themselves: a QR code or link where the other person enters their own name, interests, bio and links, and chooses what to share.
10. Protect privacy: notes stay private, export everything as JSON, delete a person or everything.

## 5. Screen-by-screen feature inventory

**Launch flow (every launch, by design for demos):** splash animation, four intro cards (what Recall is, capture, reminders, privacy), then a mock sign-in. Can be turned off or replayed from a demo menu.

**People (home):** search by name, place or interest; filter chips (All, This week, interest chips); banner showing who is due to reach out; "Heads up" card for the next likely encounter; "Plan something" card; "Recently met" list with a Due badge or countdown; notifications bell with count; QR icon; settings and demo menu (gear).

**Person profile:** avatar, name, how long ago and where you met. Actions: Reach out, Add note, more menu. Cards: next reach-out with a suggested opener and due state; open loops (things you promised, tap to close); how you met and who introduced you; interests with the ones you share highlighted; private notes; for self-added people, their own bio and links (LinkedIn, Snapchat, TikTok, Instagram, phone, email) with one-tap actions; "also connected to" avatars. More menu: edit, set reminder cadence, add a life event, add an open loop, privacy, delete.

**Capture:** hold-to-record mic or type; a mock "AI" fills name, how you met, introducer, interests and notes; editable form with name, when (defaults to now), where (location button, defaults to a place), how, introduced by (picker from existing contacts), interests, and a reminder cadence; save.

**Mixer mode (events):** a live session with a timer for networking events. Say or type "Name, one thing" repeatedly ("Dana, drums in band") to queue people fast; place and time are stamped on everyone; a 9 PM reminder is scheduled to review. A review screen walks the queue one person at a time to complete and save.

**Reach out (nudge):** suggested messages based on interests, shared interests and recent life events; editable in place; "Send in Messages" opens the SMS app with the text (or copies it); Snooze 3 days; Done resets the next reminder by their cadence; "Next up" link to the next due person. When the person has an upcoming life event, the screen switches to a "nudge that gives" with support-oriented messages and an optional follow-up reminder ("ask how it went").

**Notifications:** list of due reach-outs, upcoming and recent life events, and general reminders (for example "finish your mixer notes at 9 PM").

**Reminder settings:** default cadence for new people; cadence per closeness level (changing it reschedules everyone); toggles for interest-based ideas, weekly digest, quiet hours; live preview of what a reminder would say.

**Map:** OpenStreetMap with pins grouped by place; filters (last 30 days, same day, by interest); search; locate me; tapping a pin shows who you met there and links to their profiles or the place's timeline.

**Timeline:** week, month or semester view grouped by day and place, each entry showing who you met and how.

**Network:** a force-directed graph with you at the center, people coloured by cluster (derived from place and interests), solid lines for people who know each other, dashed "never met" lines for suggested pairs, and a "possible intro" card for the best suggestion with "Suggest an intro" and "Not now".

**Introduce friends:** explains the process (you suggest, each is asked separately, connected only if both say yes), shows the exact message each will read (editable), sends to both, tracks each person's status (waiting, said yes, passed), shows a connected or passed state, and a counter of people you have connected. In the demo, a box simulates their replies.

**Heads up (recap):** before an event, a briefing on the person you are likely to see: what they want to do, shared interests and life events, who introduced you, open loops, and tap-to-copy conversation openers; shows others likely to be there; setting for when to show recaps (before my events, when nearby, never).

**Gather:** type what you want to do; the app ranks contacts who would be a good fit with a reason each ("Loves boba, close friend"; "Interview soon, maybe skip"), shows how many social circles the group mixes, lets you choose group size, and produces an invite message to paste into a group chat. Nothing is sent by the app.

**Add me:** your QR code and link for others to add themselves; shows who added themselves today and earlier. **Public add page** (what the other person sees, no app chrome): name (required), interests chips, 160-character bio, optional links and contact, a privacy note, and after submitting they can edit or remove what they shared.

**Privacy:** the promises (only you see your notes; nobody is told you added them unless they added themselves; intros need two yeses; you dictate your own notes and the app never records other people's conversations), face-lock toggle (mock), export all data as JSON, delete a person or delete everything (type DELETE to confirm).

**Demo menu:** reset demo data, load an empty account, simulate intro replies, jump to the Heads-up state, replay the intro and sign-in, sign out, toggle the launch flow, and a "Show MOCK badges" switch that labels every simulated feature in the UI.

## 6. Data model (what the product can store per person)

Name; when and where met (label plus coordinates); how met; who introduced them; interests (tags); private notes; optional self-written bio; links (LinkedIn, TikTok, Snapchat, Instagram, phone, email, other); source (captured by me or added themselves); closeness (close, friend, new); reminder cadence in days and next due date; life events (text and date, for example "interview Thursday"); open loops (promises with done state); created date.

Also stored: intros between two people with a reason, message and each side's yes/no/pending; gatherings (title and invited people); settings; general reminders; the active mixer session.

## 7. How the logic works (rule-based, no model yet)

- **Due logic:** next reach-out = last contact + cadence. Cadence defaults by closeness (close 14 days, friend 30, new 21) and is editable per person.
- **Capture parsing:** extracts a name from patterns like "Met X", a place after meeting verbs, an introducer after "introduced by / through", interests from a keyword list, and an intent ("wants to start a podcast").
- **Nudge openers:** templates filled from interests, shared interests with the owner and recent life events, in a message-ready style.
- **Cluster and intro suggestions:** clusters from place and interest keywords; suggests pairs who share an interest, are from different circles and have not met, limiting to one suggestion at a time and respecting "Not now".
- **Gather ranking:** scores contacts by overlap between the typed plan and their interests, nudges close friends up only when there is a real match, down-weights someone with an upcoming interview, and counts how many circles the group mixes.
- **Recap candidates:** people whose usual place matches an event or whose interests match its keywords, plus people near your current location.

A real language model would replace all of these behind existing interfaces.

## 8. Architecture and readiness to productize

- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, mobile-first (390 px) with a phone frame on desktop; installable PWA with offline shell.
- Every external dependency is behind an interface with a swappable implementation: data repositories, location, voice, AI, notifications, sharing, messaging, backup, PWA registration and authentication. Switching to a real backend means writing new implementations (Supabase or similar for data and auth; an LLM API for parsing and suggestions; Web Push for reminders; a hosted public page for the add-me link) in one composition file, with no change to screens.
- Quality: 97 unit tests, 5 end-to-end browser tests, CI on every push, accessibility pass (labels, focus, reduced motion, 44 px targets), documented routes and architecture, CI/CD to Vercel with preview URLs.
- Design: premium consumer look (teal brand, soft surfaces, animated launch), all 16 screens fit a phone without scrolling except the long list and the long form.

## 9. Strengths

- Strong moment of value: capture right after meeting someone is a clear, repeatable trigger.
- Privacy-first positioning is a differentiator against social networks and many CRMs.
- Consent-based introductions and self-add via QR are distinctive, low-friction network-effect mechanics.
- Works as a generic "people + context + follow-up" engine: the schema is not tied to students.
- Fully clickable, polished, deployed and installable, so it can be shown to users and investors today.

## 10. Gaps and risks

- No backend, accounts, sync or real notifications, so it cannot yet retain a real user.
- No real AI: the "smart" features are templates. The value of drafting and recall quality depends on adding a model.
- Retention depends on reminders that actually reach the phone (push or SMS), which require a backend.
- Self-add and intros need a hosted server to work between two people's phones.
- No integrations yet: contacts, calendar, email, LinkedIn, CRM.
- Cold start: value comes from entering people; the first week needs a very low-friction path.
- Privacy and compliance obligations grow once real personal data is stored (consent, deletion, regional rules), and recording or note-taking about people has sector-specific rules.

## 11. Candidate sectors to evaluate (for the advisor)

These are hypotheses to test, not conclusions. For each, the same engine (capture, remember, follow up, connect) would be re-skinned and extended.

| Sector | Who the user is | What they would use Recall for | What would need to be added |
| --- | --- | --- | --- |
| Personal and student networking (current) | Students, early-career people | Remember people from clubs, mixers, orientation; follow up; warm intros | Real reminders, contacts import, campus/club integrations |
| Founders, startup and VC networking | Founders, investors, operators | Track people met at events, give-first follow-ups, intro brokering with consent | CRM-style pipeline, email and calendar sync, LinkedIn, team sharing |
| Sales and business development | Reps, account executives | Capture after conferences and meetings, follow-up cadence, open loops | Deal stages, CRM sync (Salesforce, HubSpot), team features, compliance |
| Recruiting and talent | Recruiters, hiring managers | Remember candidates and referrers, timely follow-ups, intros | ATS integration, candidate consent and data retention rules |
| Conference and event organizers | Attendees and organizers | Mixer mode for fast capture, QR add-me as a digital badge swap, post-event follow-up | Event-level accounts, attendee directories, analytics |
| Real estate, wealth and financial advisors | Agents, advisors | Client relationship memory, life-event triggers (new job, new baby) | Regulatory recordkeeping, secure data, CRM integration |
| Alumni, community and chamber managers | Community leads | Know members, facilitate consensual introductions, organize gatherings | Multi-admin, member directories, moderation |
| Healthcare or education relationship teams | Advisors, coaches, tutors | Remember context per person and follow up | Strict privacy and compliance (health and student data), which makes it harder |
| Networking for job seekers and career changers | Individuals in transition | Track informational interviews, follow-ups, thank-you notes | Templates, outreach tracking, job-search integrations |

## 12. Questions to put to the advisor

1. Which sector has the strongest pain around "I met someone and lost the context", and will pay for it (individual, team or organization)?
2. Which of the capabilities above is the wedge (capture, reminders, drafted follow-ups, consensual intros, QR self-add, group planning), and which should be cut for a focused v1?
3. Consumer subscription, team seats, or an event or community licence: which model fits each sector?
4. Which sectors need compliance work early (recording notes about people, retention, consent), and which are lighter?
5. What is the minimum real backend (auth, sync, push, one integration) to retain a first hundred users in the chosen sector?
6. Which integration (contacts, calendar, email, LinkedIn, CRM) should come first?
7. How should the brand and copy change for that sector, since today it speaks to students?

## 13. Links

- Live demo: https://recall-delta-woad.vercel.app (open on a phone; sign in with any email and password)
- Source: https://github.com/qtShotz/startup
