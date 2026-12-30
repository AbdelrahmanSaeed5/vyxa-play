# VYXA PLAY — طريقة تشغيل المشروع

المشروع عبارة عن 7 ألعاب و21 مرحلة لتعلّم Digital Image Processing عمليًا.

## تشغيل الموقع على جهازك

1. فك ضغط الملف وافتح مجلد VYXA_PLAY داخل VS Code.
2. ثبّت Node.js إصدار 22.13 أو أحدث، وPython 3.10 أو أحدث.
3. افتح Terminal داخل مجلد المشروع.

```bash
npm ci
npm run dev
```

افتح الرابط الذي يظهر في الـTerminal (عادة http://localhost:5173). أول تشغيل للألعاب يحتاج إنترنت لتحميل Pyodide وNumPy. الصور والفيديوهات وملفات الألعاب موجودة داخل المشروع. بيانات الحسابات في وضع التشغيل المحلي مؤقتة، أما تقدّم الزائر فيُحفظ في المتصفح. بيانات مستخدمي الموقع المنشور ليست داخل الملف.

## مذاكرة كود الألعاب

افتح `public/python/`، ستجد ملف Python مستقل لكل لعبة. جميع خوارزميات معالجة الصور مكتوبة باستخدام Python وNumPy، بدون نماذج Computer Vision أو Machine Learning أو Deep Learning. الواجهة نفسها مكتوبة بتقنيات الويب للحفاظ على التصميم الاحترافي.

## تشغيل اختبارات Python

```bash
python -m pip install -r public/python/requirements.txt
python python-check.py
python QA/reference_checks.py
```

الملف `QA/TEST_REPORT.md` يحتوي على نتيجة اختبار الألعاب بعد النشر. 
