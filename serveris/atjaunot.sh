#!/bin/bash
# Uzbūvē jaunāko main un pārslēdz lapu; ja būvējums neizdodas, darbojas iepriekšējā versija.
set -euo pipefail
cd /srv/physix
repo=https://github.com/nestorskrumins93-cell/physix-01
sha=$(git ls-remote "$repo" refs/heads/main | cut -f1)
[ -n "$sha" ]
if [ "$(readlink tagad)" = "$sha" ]; then exit; fi

rm -rf "$sha"
git clone -q --depth 1 --branch main "$repo" "$sha"
(cd "$sha" && npm ci --no-audit --no-fund && npm run build)
ln -sfn "$sha" tagad
pkill -xf '/usr/bin/node server.ts' || true # systemd to palaiž no jauna
find . -mindepth 1 -maxdepth 1 -type d ! -name "$sha" ! -name '.*' -exec rm -rf {} +
