# MCP Video Editor — Parallel Publish Module Design

Status: design + scaffold only (2026-12-19). Nothing connected, no credentials
held, nothing posted. Jojo: "tiktok, threads, youtube, fb, instagram, LinkedIn,
fb. unsa paman? reddit if pwede, apila ang quora. mag entity stacking ta"

## Architecture (anti-bloat)

Core editor stays untouched (59 tools, timeline/render). Publish is a wrapper
module beside it, same pattern as explainer/avatar:

```
rendered MP4 + manifest.json
        |
  publish_plan      -> per-platform caption variants, specs check, approval sheet
  publish_queue     -> parallel fan-out (one adapter per platform, isolated failures)
  publish_status    -> per-platform state: dry_run / blocked_unapproved /
                       not_connected / manual_only / posted / error
  publish_cancel    -> cancel queued items before execute
```

4 proposed MCP tools (59 -> 63): `publish_plan`, `publish_queue`,
`publish_status`, `publish_cancel`. Scaffold CLI mirrors them:
`~/workspace/custom-connectors/custom.mcp-video-editor/publish/publish_ctl.py`
(plan / queue / status / cancel, dry-run default, ThreadPoolExecutor fan-out,
partial-failure isolation, stub-tested).

Manifest: one video, per-platform caption variant, `approved` flag each.
Caption variants matter: Threads/X short hook, LinkedIn professional,
TikTok/IG hashtags, YouTube title+description+tags, Reddit community-first
(no naked self-promo), Quora answer-style with link.

## Approval gate (non-negotiable)

1. Dry-run default: plan printed, nothing sent.
2. Jojo approves the EXACT caption text per platform (`approved=true`).
3. `--execute` still refuses per platform until its adapter is connected.
4. A failed platform never blocks or replays the others; status is recorded
   per platform, retries are explicit.

## Platform matrix

Researched against official developer docs 2026-12-19. Headlines: own-brand
posting is mostly feasible now; client/public posting triggers app reviews.
TikTok unaudited = private-only. Reddit external API effectively closed to
new apps. Quora has no posting API at all.

| Platform | Verdict | Auth / gate | Video | Caption | Quota/cost |
|---|---|---|---|---|---|
| YouTube | ✅ easiest | OAuth `youtube.upload`; since 2026-11-02 unverified projects no longer private-locked; OAuth verification only for public multi-user app (100-user cap unverified, Testing = 7-day refresh tokens) | ≤256GB/12h; Shorts vertical ≤3min | title ≤100, desc ≤5,000 bytes | 100 uploads/day/project, free |
| Facebook Page | ✅ own Page | Page token, `pages_manage_posts`; Standard Access own Pages no review; Advanced (clients) = App Review + Business Verification | Reels 9:16 3–90s per docs; feed video any aspect | ~63,206 | 30 API Reels/Page/24h; native scheduling |
| Instagram Reels | ✅ own pro account | Professional account; Unified Login recommended (`instagram_content_publish`); review only for Advanced | 3s–15min, ≤300MB, 9:16 rec. | 2,200, plan 5 hashtags | plan 50 posts/24h (docs say 50 vs 100); public video_url or resumable upload |
| Threads | ✅ easiest Meta | Own Threads app ID, `threads_content_publish`, testers until App Review; no IG link needed since 2025-09 | ≤5min, ≤1GB, public video_url only | 500 chars, ≤5 links | 250 posts/profile/24h |
| LinkedIn | ✅ personal / ⚠️ Company Page | Personal `w_member_social` self-serve, no review, 60-day re-auth; Page = Community Management API, legal-entity vetting + 2-tier review | MP4 ≤500MB safe target, ≤15min, aspect 1:2.4–2.4:1 | commentary ≤3,000 | unpublished daily limits; free |
| TikTok | ⚠️ audit-gated | Login Kit `video.publish`; unaudited = SELF_ONLY private posts, max 5 users/24h, account must be private; audit rejects internal/team-only and cross-post-copy tools; draft-to-inbox (`video.upload`) needs human finish in app | ≤4GB, ≤10min creator-capped | ≤2,200 | ~15 posts/day/creator; free |
| Reddit | ❌ manual-first | New public Data API requests stopped 2026-10-31, remaining public access ends Mar 2027; Devvit is the sanctioned route; identical cross-subreddit auto-posting prohibited | native video flow poorly documented | title + self text | commercial = negotiated contract |
| Quora | ❌ manual only | No official posting API or developer programme; Spaces/Ads/Poe APIs don't post organic content; session automation = ToS/account risk | n/a | answer-style | n/a |
| X (optional) | ✅ paid | Self-serve pay-per-use since Feb 2026, `media.write` chunked upload | ≤20min/8GB standard | 280 (longer Premium) | $0.015/post, $0.20/post with URL |

Common-denominator export (one file, all platforms): MP4 H.264/AAC, 9:16
1080×1920, 3s–3min, ≤300MB, 24–60fps; plus 16:9 master for YouTube/LinkedIn
long-form. Title ≤100 chars, short caption ≤500 (Threads), long caption
≤2,200 (TikTok/IG).

Sources: developers.tiktok.com/docs/en/content-posting-api-overview;
developers.google.com/youtube/data/guides/quota_and_compliance_audits;
learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api;
developers.facebook.com/docs/video-api/guides/reels-publishing;
developers.facebook.com/docs/instagram-platform/content-publishing;
developers.facebook.com/documentation/threads/posts;
support.reddithelp.com Responsible Builder Policy;
quora.com/about/tos; docs.x.com/x-api/getting-started/pricing

## Entity stacking checklist

Same entity everywhere, all pointing at the MadeForwardCo main site
(docs backlink plan: `~/workspace/proactivity/MCP-VIDEO-EDITOR-DOCS-BACKLINK-PAGE.md`):

- [ ] Same display name: MadeForwardCo (personal profiles: Joseph Rainer Miro,
      role line "CTO, MadeForwardCo")
- [ ] Same handle where available (madeforwardco / madeforward.co variants
      recorded if taken)
- [ ] Same logo (M-arrow, navy #092742 / lime #D7E600) + same banner
- [ ] Same bio line + motto: "We build what makes business move forward"
- [ ] Website link = agency main site on every profile that allows one
- [ ] Cross-links: YouTube About links FB/IG/LinkedIn/TikTok; FB Page links IG;
      LinkedIn company page links site; GitHub org profile links site
- [ ] Agency site schema.org Organization `sameAs` = every profile URL
- [ ] Consistent NAP (name/address/phone) anywhere local listings apply
- [ ] First post on each = same pinned intro video (entity confirmation)

## Rollout order (easiest first)

1. YouTube (public today, 100/day) + Threads (easiest Meta) + LinkedIn
   personal (self-serve) — own-brand, no reviews
2. Facebook Page + Instagram Reels (Standard Access own accounts; start
   Advanced Access/Business Verification early only if client posting planned)
3. LinkedIn Company Page (Community Management vetting) if brand page needed
4. TikTok draft-to-inbox first (human finishes in app); Direct Post audit
   only if positioning as a wide-audience creator tool — internal
   cross-poster is an explicitly rejected use case
5. Reddit manual, community-specific (external API closed to new apps);
   Quora manual answer/Space with link
6. X optional pay-per-use ($0.015/post, $0.20 with URL — keep links out)

## What Jojo must approve/connect first

- Which accounts are the entity profiles (existing personal vs new
  MadeForwardCo brand accounts per platform)
- Meta app creation + app review submissions (FB/IG/Threads scopes)
- Google Cloud project + YouTube API audit for public uploads
- TikTok developer app + Content Posting API audit
- LinkedIn app + posting permissions
- Exact caption approval per post (standing gate, above)
