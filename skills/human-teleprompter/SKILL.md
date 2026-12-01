---
name: human-teleprompter
description: Build or revise a branded meeting presentation and iPad speaking guide with personal photos, an opening icebreaker, section navigation, auto-scroll, and an independent countdown. Use for call preparation, pitches, talks, and teleprompters.
---

# Human Teleprompter

Help a person have a real conversation while keeping their place. Produce a client-facing page and a separate speaking guide. Do not turn the guide into a wall of sales copy.

## Learn the person before writing

Use their supplied context first. When a phrase, song, metaphor, or personal reference matters to the story, do not assume its meaning. Ask one normal contextual question about what it means to this person. Credit the source accurately, distinguish inspiration from invention, and do not add an undisclosed personal backstory. If they want to be interviewed or preferences are missing, read [the branding interview](references/branding-interview.md). Ask in small batches, then summarize the decisions. Do not repeatedly ask questions the materials already answer. If they want to move quickly, state reasonable defaults and build.

Offer the local [branding workbook](assets/brand-workbook.html) for colors, logo, photos, voice, audience, proof, deliverables, and price. It exports JSON for the builder; its text is a draft brief for the agent to refine, not a finished script. It has no uploads to a server.

Include a brief audience-appropriate icebreaker or dad joke at the beginning by default. Respect an explicit request to omit it. Make room for a response. Let the person's background, personal connection, and actual work earn trust. Use only supplied or verified claims and work samples. Do not invent results, family relationships, rankings, endorsements, or discounts. Ask which people may be named when that matters. Include approved personal/family images in the client story and corresponding guide cue. Never infer who someone is from a photo.

## Build

1. Prepare a private JSON config from [the fictional example](assets/example.json), keeping the speaker's own voice. Use `paragraphs` strings for spoken words and `{ "cue": "..." }` objects for private directions. `client_copy` alone becomes public section text. Put only deliberate client-facing text there. Keep the commercial offer compact relative to the story, proof, discussion, and work sample.
2. Use `brand` for six-digit hex colors, `font` (`system`, `serif`, `mono`), and optional `logo`. Use `photos` with `src`, `alt`, and `caption`. Image files must be PNG/JPEG/WebP beside the config or below it; data URLs also work. No real client or personal content belongs in the reusable skill repository.
3. Run `python3 scripts/build.py --config /path/to/private-config.json --out /path/to/output` from this skill folder. Output includes `index.html` (client), `guide.html` (speaker), local CSS/JS and embedded images. Python 3.10+ is required. No package install, analytics, external fonts, or AI service is needed for generated pages.
4. If updating an existing project, adapt its actual pages instead of replacing them wholesale. Reuse [guide controls](assets/guide.js), [countdown](assets/timer.js), and [styles](assets/style.css) as needed. Match documented element IDs. Load scripts from separate files for restrictive hosting policies.

The countdown has its own Start/Pause/Reset and editable minutes (1–240). It uses an absolute deadline so backgrounding does not stall it, and restores within the same tab using session storage where available. Pausing scrolling, navigating sections, or hiding the tab does not pause the meeting clock. Expiry shows 00:00 and pauses scrolling through the `meeting-time-up` event; it does not play sound. Never share the speaker tab during the call.

## Verify and deliver

Check iPad portrait/landscape and a small phone. Confirm photos load, text stays readable, no horizontal page overflow, section changes work, scroll pause works, countdown passes elapsed wall time correctly and resets, and printable notes include every section. Keep timer announcements to state changes, not every second. Check text and accent contrast after rebranding.

Use permanent hosting only when requested and available; retain existing domains and paths. Verify the actual served pages and assets after deployment. A different URL or `noindex` does not make a guide private: use access control for confidential material. Never publish a user's personal content as an example package. Explain which requested parts remain unfinished rather than claiming uploads or installs that did not occur.

Deliver separate labeled links/files for the presentation and speaker guide. Offer rehearsal after the user reviews the client experience. For platform-specific setup, see [installation](references/installation.md); feature availability varies by product and account.
