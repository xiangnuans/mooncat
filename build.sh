#!/bin/sh
set -eu
cd "$(dirname "$0")"
cat ui.html art.js engine.js tales.js stage.js contest.js relay.js lanterns.js mirror.js mirror-art.js mirror-play.js palm.js palm-scene.js starlight.js pocket/art.js pocket/play.js play.js > mooncat.html
echo '</script></html>' >> mooncat.html
node verify.cjs
node regression.cjs

node bakery/build.cjs
