#!/usr/bin/env bash
# Fails if a saved Docker image holds a secret, or a high or critical problem that has a fix.
# Trivy reads only the file. It gets no access to Docker, the code or any login.
#
#   scripts/scan-image.sh image.tar
set -euo pipefail

file="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
trivy="$(sed -n 's/^FROM //p' "$(dirname "$0")/../.github/trivy/Dockerfile")"

docker run --rm --volume "$file:/image.tar:ro" "$trivy" image --input /image.tar \
  --scanners vuln,secret --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 --no-progress --quiet
echo "Image scan passed."
