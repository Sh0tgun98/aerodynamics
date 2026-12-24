#!/bin/sh
# Stock aircraft must match the saved results exactly. Run after any physics change.
export STD=1; bad=0
for p in val cubval catval pawval; do
  node $p.js </dev/null > /tmp/$p.now 2>&1
  if cmp -s /tmp/$p.now baseline/$p.txt; then echo "$p same"; else echo "$p CHANGED"; diff baseline/$p.txt /tmp/$p.now; bad=1; fi
done
exit $bad
