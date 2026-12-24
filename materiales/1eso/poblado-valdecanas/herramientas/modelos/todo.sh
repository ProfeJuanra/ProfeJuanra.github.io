#!/bin/bash
cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P4 -I{} ./una.sh {}
