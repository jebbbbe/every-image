#!/usr/bin/env bash
set -euo pipefail

# Generate b-term offsets before loading the rendering pipeline.
node scripts/cli/imageToStrings.js
# Generate sample positions, scroll pegs, and rendered WebP images.
node scripts/cli/buildStaticAssets.js
