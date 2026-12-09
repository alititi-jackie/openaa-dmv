#!/usr/bin/env bash
# Runs the full browser test suite against the built site in out/.
# Invoked from the publish workflow right after scripts/test-shell.mjs,
# so a failure here blocks the deploy.
set -e
npx playwright install --with-deps chromium
python3 -m http.server 3100 --directory out >/dev/null 2>&1 &
sleep 1
npm run test:browser
