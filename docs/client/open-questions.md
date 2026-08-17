# Open questions (archived at handover)

**For:** Erin and Sandra  
**Updated:** August 2026  
**Status:** Client handover is complete (August 2026). Items below reflect pre-handover assumptions; contact Owen only if Sandra/Erin want to reopen a topic.

| Question | What we need from you | What we’re doing for now |
|----------|----------------------|---------------------------|
| Feedback on the site after the video walkthrough | Watch Owen’s update and tell us if anything must change | Keep building as shown unless you flag a blocker |
| Who posts to Instagram if the automatic feed doesn’t work? | Confirm who will post manually | Manual posts are fine for the first release; Studio settings holds the Graph token when the feed is live |
| Help with admin tasks using AI tools | Confirm the Suggest / Summarize / Draft reply helpers are useful; say if any should stay off | Built — artwork Suggest + commission Summarize / Draft reply; needs an OpenRouter key in Studio settings |
| Email when a new commission arrives | Confirm you’re happy getting an email for each new request | Every request is already saved in Requests; email alerts use Gmail SMTP when configured |
| How often you’d like check-ins | Prefer a weekly question window, or as-needed email? | We keep moving on what’s already agreed; Owen raises blockers through Erin |
| Preferred domain name | Which domain Sandra/Erin wants to purchase (e.g. sandrasart.ca) | We configure DNS after production is ready |
| Timing for content/photo session | When Sandra can provide high-quality photos and final written copy | Placeholder copy on site until then |
| Branding sign-off | Feedback on initial palette and logo directions when we share recommendations | Site uses interim umber/ochre + Lora/Source Sans until Erin approves |

---

## Already decided

| Topic | Decision |
|-------|----------|
| Custom site vs hosted website builder | **Custom site with an admin area** — see [How the site is managed…](custom-admin-and-commission-storage.md) |
| Where commissions are stored | **Submitted on the site** → Sandra accepts/declines in admin → **follow-up over email** with client contact info from the request |
| Where prices show | **Shop** shows prices; the **portfolio** does not (showcase only) |
| Online payments | **Stripe** for shop purchases and commission offers; card fees **borne by the buyer** — live charges when Sandra’s Stripe merchant key is configured — see [Paying online](payments-overview.md) |
| Commissions vs ready-made | **Both** — Commission form + Shop for available originals |
| Portfolio size at launch | **No fixed count** — as many high-quality photos as Sandra can provide before go-live |
| Written content | Sandra will provide bio, statement, and descriptions; testimonials later |
| Photo quality | Sandra can supply better images; we swap them in during a content load session |
| Domain ownership | Sandra/Erin **purchase** the domain; team **configures DNS** after go-live |
| Google Business Profile | Team helps with GBP setup and linking the live site URL after go-live |

---

## See also

- [MVP feature list](feature-list.md)
- [Content deadlines](content-deadlines.md)
- [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md)
