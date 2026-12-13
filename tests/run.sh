#!/bin/bash
# الاختبارات الكاملة للتطبيقين: كل تطبيق في 4 أوضاع (بدون إنترنت/قاعدة بيانات × فاتح/داكن)
# الاستخدام:  bash tests/run.sh            ← الكل
#             bash tests/run.sh training   ← تمرين ساف بس
#             bash tests/run.sh elite      ← نخبة السبت بس
cd "$(dirname "$0")/.." || exit 1
ROOT=$PWD; W=$ROOT/tests/.work; mkdir -p "$W"
# مكتبة التعرّف على الوجوه (لاختبار رفع الصور) — تنزل مرة وحدة
if [ ! -d "$W/fa/package" ]; then (cd "$W" && mkdir -p fa && cd fa && npm pack @vladmandic/face-api@1.7.13 --silent >/dev/null 2>&1 && tar xzf vladmandic-face-api-1.7.13.tgz && rm -f *.tgz) || echo "⚠️ ما قدرت أنزّل face-api (اختبار رفع الصور ممكن يفشل)"; fi
# سيرفر محلي على 8765
curl -s -o /dev/null http://127.0.0.1:8765/training.html || { python3 -m http.server 8765 >/dev/null 2>&1 & timeout 1 true; }
case "$1" in training) T="test_training.js";; elite) T="test_elite.js";; *) T="test_training.js test_elite.js";; esac
fail=0
for t in $T; do for m in "local light" "cloud dark" "local dark" "cloud light"; do
  o=$(timeout 280 node "tests/$t" "$W" $m 2>&1)
  n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH\|ERRORS')
  echo "$t $m ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH\|PAGEERR\|CONSOLE'|head -3
  [ "$f" -gt 0 ] && fail=1
done; done
# لاعب الشهر: الفائز مخفي عن اللاعبين
for app in training elite; do case "$1" in ""|$app)
  o=$(timeout 120 node tests/test_potm_hidden.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "potm-hidden $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
  o=$(timeout 200 node tests/test_potm_expire.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "potm-expire $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
  o=$(timeout 200 node tests/test_potm_archive.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "potm-archive $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1;; esac
done
# القطة تبقى مفتوحة بعد نهاية التمرين + نتيجة اللي تبدّل بين الشوطين
for app in training elite; do for th in light dark; do
  o=$(timeout 150 node tests/test_kitty_open.js $app $th 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH\|Error')
  echo "kitty-open $app $th ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH\|Error'|head -3; [ "$f" -gt 0 ] && fail=1
done; done
# اللاعب يغيّر صورته بنفسه
for app in training elite; do case "$1" in ""|$app) for m in local cloud; do
  o=$(timeout 150 node tests/test_myphoto.js $app $m 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "myphoto $app $m ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1
done;; esac; done
# مؤشرات الطاقات: السحب سلس (ما يعيد ترتيب العناصر)
for app in training elite; do case "$1" in ""|$app)
  o=$(timeout 100 node tests/test_attr_slider.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "attr-slider $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1;; esac
done
# تقييم اللاعبين: كتابة الرقم مباشرة
for app in training elite; do case "$1" in ""|$app)
  o=$(timeout 100 node tests/test_rate_input.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "rate-input $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1;; esac
done
# الشريط السفلي بعد إغلاق لوحة المفاتيح/القائمة
for app in training elite; do case "$1" in ""|$app)
  o=$(timeout 100 node tests/test_tabbar_blur.js $app 2>&1); n=$(echo "$o"|grep -c '^✓'); f=$(echo "$o"|grep -c 'FAIL\|CRASH')
  echo "tabbar-blur $app ok=$n fail=$f"; echo "$o"|grep 'FAIL\|CRASH'|head -3; [ "$f" -gt 0 ] && fail=1;; esac
done
exit $fail
