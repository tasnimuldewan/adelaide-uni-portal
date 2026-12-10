# settle — student community redesign

A warm, responsive redesign of the existing Adelaide university portal. “settle” is a working product name, not an assertion of university endorsement.

## Run locally

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open the printed local URL and choose **Explore the student demo** or **Preview as a club organiser**. The demo works without Supabase. Demo people, rooms, membership counts, prices, and events are fictional; photos are illustrative. Demo writes only affect this browser's local storage, even when live environment variables exist.

## Existing integration

Copy `.env.example` to `.env.local` and provide the existing project's `VITE_SUPABASE_URL` and public `VITE_SUPABASE_ANON_KEY`. Never put a Supabase service-role key in frontend configuration.

Live magic-link authentication uses existing Supabase Auth accounts (`shouldCreateUser: false`) and requires an existing `profiles` row for the authenticated email. Provision incoming students through the university's trusted invitation process. Personal email addresses can sign in if they have been provisioned; the frontend no longer assumes students already have a university email. Supabase redirect URLs must include the chosen local or production origin.

The existing table interfaces are retained: `profiles`, `degree_rooms`, `degree_posts`, `clubs`, `club_members`, `housing_listings`, `roommate_profiles`, and `direct_messages`. No database migrations or remote data changes were made. Save errors are surfaced before the UI claims success. Club membership totals should be maintained by the database, not writable client-side counters.

`wrangler.jsonc` retains the existing Cloudflare Worker name and static assets output. Run `npm run build` to generate `dist/`. Deploy through your existing Cloudflare workflow after configuring and validating the live project. The GitHub `main` branch is connected to Cloudflare Workers Builds; pushing to `main` triggers the existing deployment workflow.

## Included

- Student home with next steps, housing, people, and conversations.
- Room search, suburb and budget filters, room details, saved rooms, housemate contact.
- Peer search, course and mentor filters, messages and conversation inbox.
- Course posts and replies using the existing schema.
- Club categories, membership, organiser contact, and organiser event editing.
- Arrival checklist and links to authoritative external guidance.
- Responsive layouts, keyboard focus styles, modal focus containment, Escape to close, and reduced-motion support.
- Saved rooms and arrival progress are stored per user on this device only. Demo conversations and memberships persist locally.

## Verification and remaining work

Production build passes. Browser checks cover room bookmarking and search, club joining, demo messaging, creating a course conversation, checklist updates, demo persistence, organiser event editing, desktop layout, and mobile layout/navigation. No live Supabase credentials or schema/policy export were present in the repository, so live login, database authorization, and Cloudflare deployment have not been validated.

Before a real student pilot, validate server-enforced row-level security for every table. In particular, message access must be limited to participants, membership writes to the signed-in student, and event edits to authorised club organisers. Roles come from existing profiles, not email substrings. UI visibility is not authorization. Confirm profile fields are appropriate to expose in the peer directory.

The current database interface has no proven tenant boundary, moderation/report workflow, invitation provisioning, housing approval workflow, or university help-ticket workflow. These require backend work and should not be represented as complete. There are no claimed security certifications or invented institutional outcome metrics.

Replies retain the existing JSON-array schema; concurrent updates can overwrite each other. Move replies to a separate table or transactional RPC for production. Messages load on sign-in and after local sends; incoming real-time delivery remains to implement. Saved rooms/checklists do not sync across devices. External photos and Google Fonts require network access; system fonts and coloured media backgrounds provide fallbacks. Housing supply, current event information, and community moderation require named operators.

## Source layout

- `src/App.jsx`: interface and feature workflows.
- `src/usePortal.js`: authentication, loading, safe demo/live mutation boundary.
- `src/data.js`: fictional preview fixtures and arrival guidance.
- `src/index.css`: responsive visual system.
- `src/supabase.js`: retained environment-based client.
