#!/usr/bin/env bash
# Decides whether a commit may go to production. release.yml runs it before anyone is asked to
# approve. Any answer that is missing or unclear counts as "no".
#
# Reads:  COMMIT, GITHUB_REF, GITHUB_REPOSITORY, GH_TOKEN
# Prints: "image=<name>@<digest>", the exact image that was checked
set -euo pipefail

# Stops the release with a reason.
refuse() {
  echo "REFUSED: $1" >&2
  exit 1
}

repo="$GITHUB_REPOSITORY"
name="ghcr.io/$(tr '[:upper:]' '[:lower:]' <<<"$repo")"

# 1. The rules themselves must come from main, not from a changed copy on another branch.
[ "$GITHUB_REF" = refs/heads/main ] || refuse "Start this workflow from main."
[[ "$COMMIT" =~ ^[0-9a-f]{40}$ ]] || refuse "Give the full commit id, 40 characters."

# 2. GitHub creates a missing environment without any protection, so approval would be skipped.
environment="$(gh api "repos/$repo/environments/production")" ||
  refuse "The environment \"production\" does not exist. DEPLOYMENT.md explains how to create it."
reviewers="$(jq '[.protection_rules[]? | select(.type == "required_reviewers") | .reviewers[]?] | length' <<<"$environment")"
[ "${reviewers:-0}" -ge 1 ] || refuse "The environment \"production\" has no required reviewer."
[ "$(jq '.deployment_branch_policy != null' <<<"$environment")" = true ] ||
  refuse "The environment \"production\" must allow only the branch main."

# 3. The commit must be part of main.
position="$(gh api "repos/$repo/compare/$COMMIT...main" --jq .status)" || refuse "The commit was not found."
[ "$position" = ahead ] || [ "$position" = identical ] || refuse "The commit is not on main."

# 4. Every check must have passed for exactly this commit.
passed="$(gh api "repos/$repo/actions/workflows/checks.yml/runs?head_sha=$COMMIT&branch=main&event=push&status=success" --jq .total_count)" ||
  refuse "The checks could not be read."
[ "${passed:-0}" -ge 1 ] || refuse "The checks have not passed for this commit."

# 5. From here on only the digest is used. It is a fingerprint, so the image cannot be swapped.
digest="$(docker buildx imagetools inspect "$name:$COMMIT" --format '{{.Manifest.Digest}}')" ||
  refuse "There is no image for this commit."
[[ "$digest" =~ ^sha256:[0-9a-f]{64}$ ]] || refuse "The image has no valid digest."

# 6. GitHub's signature must say that checks.yml built this image from this commit on main.
gh attestation verify "oci://$name@$digest" --repo "$repo" \
  --signer-workflow "$repo/.github/workflows/checks.yml" \
  --source-ref refs/heads/main --source-digest "$COMMIT" >&2 ||
  refuse "The signature of the image is missing or wrong."

echo "image=$name@$digest"
