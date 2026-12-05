#!/usr/bin/env bash
set -euo pipefail

# Generate b-term offsets from street.jpg using the inverse pixel-only bijection.
node scripts/cli/imageToStrings.js
# Convert sample images into positions under each configured bijection.
node scripts/cli/imageToBigInt.js
# Generate scroll pegs and update the default scroll data and manifest.
node scripts/cli/imageToScrollPos.js
