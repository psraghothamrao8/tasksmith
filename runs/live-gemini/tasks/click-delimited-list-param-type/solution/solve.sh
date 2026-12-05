#!/bin/bash
# Reference solution: apply the patch produced and validated by the Tasksmith pipeline.
set -e
cd /app
git apply --whitespace=nowarn /solution/solution.patch
