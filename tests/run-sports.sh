#!/bin/bash
# اختبارات «تمريني»: كل رياضة (فاتح/داكن) + نقاط وسيتات الطائرة
cd "$(dirname "$0")/.." || exit 1
W=$PWD/tests/.work; mkdir -p "$W"
curl -s -o /dev/null http://127.0.0.1:8765/sports.html || { python3 -m http.server 8765 >/dev/null 2>&1 & timeout 1 true; }
fail=0
for sp in football volleyball padel; do for th in light dark; do
  o=$(timeout 200 node tests/test_sports.js "$W" $sp $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "sports $sp $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done; done
for th in light dark; do
  o=$(timeout 250 node tests/test_volleyball.js "$W" $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "volleyball-match $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done
for th in light dark; do
  o=$(timeout 250 node tests/test_padel.js "$W" $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "padel-match $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done
for th in light dark; do
  o=$(SHOT=$W/vbc_$th.png timeout 150 node tests/test_vb_custom.js $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH\|Error')
  echo "vb-custom $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH\|Error'|head -3; [ "$f" -gt 0 ] && fail=1
done
o=$(timeout 100 node tests/test_mirror.js 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH'); echo "mirror ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
for sp in volleyball padel; do for th in light dark; do
  o=$(timeout 150 node tests/test_sports_ui.js $sp $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "sports-ui $sp $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done; done
for th in light dark; do
  o=$(timeout 150 node tests/test_groups.js "$W" $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "groups $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done
for sp in football volleyball padel; do for th in light dark; do
  o=$(timeout 150 node tests/test_selfreg.js $sp $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "selfreg $sp $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done; done
o=$(timeout 150 node tests/test_selfreg_cloud.js 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH'); echo "selfreg-cloud ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
exit $fail
