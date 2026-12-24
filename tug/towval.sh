#!/bin/sh
# Rope, glider and tow checks, run side by side. Any FAIL is a failure.
D=$(mktemp -d); for k in rope towdead glide tow1 climb heat rough upset signal soar fence; do (timeout 110 node towval.js $k </dev/null >$D/$k 2>&1 || echo "FAIL $k exit" >>$D/$k) & done; wait
if [ "$1" = -v ]; then cat $D/*; else grep -h -E "^ok|^FAIL|Error" $D/*; fi; ! grep -q FAIL $D/*
