# Teacher email

The teacher signup is the existing form whose button says "Join the teacher list". It is one component, used after the pack list on `/classroom`, after the pack on every `/classroom/week/{YYYY-MM-DD}` page, and on the morning-announcements pages. The same form is also on `/kids` and Kindness Ambassadors. There is no second signup.

The date in `/classroom/week/{YYYY-MM-DD}` is the Monday the week starts. There is no separate current-week address. The week still in progress is that same page.

## Tags

The form posts to `POST /api/subscribe`, then to Buttondown `POST https://api.buttondown.com/v1/subscribers`, the same path as the daily Top 5. Buttondown's embed form is a different endpoint (`POST https://buttondown.com/api/emails/embed-subscribe/{username}`) and takes a hidden field named `tag`, repeated once per tag. This site does not use that embed. It sends a `tags` array on the API body. No metadata and no referrer are sent.

Before this change, the teacher form sent one tag:

`teachers`

After, it still sends that tag and adds one:

`teachers`, `classroom-weekly`

```json
{ "email_address": "teacher@example.com", "tags": ["teachers", "classroom-weekly"] }
```

Daily still sends only `daily`. Membership still sends only `membership`.

## Sending the Monday note

The site does not send the email. Write it in Buttondown on Monday. A subject such as "Your classroom pack is ready" fits. Link to that week's pack:

`/classroom/week/2026-10-05`

Replace `2026-10-05` with the Monday that starts the week. The host is the one in `site.config.ts`. Every pack is listed at `/classroom`.

Subscribers from this form have the `teachers` tag, so a Buttondown audience filtered to `teachers` includes them. They also have `classroom-weekly`. Filter to `classroom-weekly` when the note should skip anyone who subscribed before this tag existed.
