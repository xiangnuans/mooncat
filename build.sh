#!/bin/sh
set -eu
cd "$(dirname "$0")"
cat ui.html art.js engine.js stage.js contest.js relay.js lanterns.js play.js > mooncat.html
echo '</script></html>' >> mooncat.html
node verify.cjs
node regression.cjs
