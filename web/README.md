# Supplyline website

Next.js app that reads the results the pipeline writes to `data/`. See the [main README](../README.md) for what it does.

```bash
npm install && npm run dev
```

It runs with no settings. These optional environment variables turn on extras:

| Variable | Turns on |
|---|---|
| `BLOB_READ_WRITE_TOKEN`, `NOTIFY_SECRET` | Saving notification sign-ups |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Phone notifications |
| `RESEND_API_KEY` and `ALERT_FROM` (both) | Email. `ALERT_FROM` must be on a domain verified with Resend |
| `ANTHROPIC_API_KEY` | AI rewording of patient notes, checked before use |
