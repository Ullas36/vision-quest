#!/bin/sh
# Vision Quest terminal dashboard. Run from anywhere: it finds its own folder.
exec node "$(dirname "$0")/dashboard.js" "$@"
