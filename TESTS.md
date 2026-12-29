# Change test log

Track every change made in B and whether it has been verified.
"Local check" = compiled / exercised with local tooling. "Dev UI test" = verified
end-to-end by creating a file or filling a form through the deployed resumeg dev site.

At the end of the day: create a new client file in the resumeg online dev
interface (covering Spousal Sponsorship, Express Entry, and a repeatable
questionnaire section) and tick off the Dev UI column for every open item.

| # | Change | File | Local check | Dev UI test | Notes |
|---|--------|------|-------------|-------------|-------|
| 1 | `marriage_type` changed from free-text to `select` with options Love / Arranged / Both | `netlify/functions/questionsRegistry.ts` | Done — esbuild-compiled and `populateSection("Spousal Sponsorship")` returns type `select` with the 3 options | TODO | Existing files keep old definitions until recreated/migrated. Needs a new Spousal Sponsorship file + intake form check that "Wedding & Ceremonies" shows the dropdown. |
| 2 | UCI validation message updated to match 8–10 digit regex (`e.g., 11112222 or 1111222233`) | `netlify/functions/questionsRegistry.ts` | Done — compiled and inspected `QUESTIONS_REGISTRY.uci.validation.message` | TODO | Needs invalid-UCI submit on a new file's intake form to confirm the message text appears. |

## Pending port items (not code changes yet)

See `PORT.md` — remaining B → C sync items are tracked there and are not
started, so they have no test entries yet.

## Test harness notes

- Local dev loop that works today: Vite (repo B) + `/.netlify/functions` proxy to
  `resumeg.netlify.app`; browser loads the dashboard and `get-files` returns data.
  Local Vite does not execute local Netlify functions, so function changes are
  validated with esbuild + Node checks until deployed to resumeg.
- Browser automation in WSL requires the Chromium wrapper
  (`browser.executable_path=/home/mugth/.local/bin/hermes-chromium`).
