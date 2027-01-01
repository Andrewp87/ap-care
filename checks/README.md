# Screen check

Opens every AP Care screen as each role, using invented data and a stand-in for Supabase. It never contacts the real database. GitHub runs it on every change.

It fails if:
- a heading, label, button, box or column has disappeared, or a different role can now see it
- a screen crashes or goes blank
- the code uses something that does not exist

`screens.json` lists what each role sees. S = site owner, D = DSL, M = manager, F = floor practitioner, P = parent.

**If you meant to remove something**, run `npm run accept` in this folder and commit `screens.json`. The pull request then names each removed item.

New items are reported but do not fail the check. Run `npm run accept` to add them to the list, so that they are protected too.

To run it yourself, from the project folder:

    npm install
    cd checks
    npm install
    npx playwright install chromium
    npm test

It does not check saving, permissions or calculations.
