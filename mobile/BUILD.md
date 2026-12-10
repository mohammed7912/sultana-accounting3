# بناء تطبيق أندرويد — السلطنة للحسابات

هذا مشروع Capacitor جاهز لتحويل برنامج السلطنة (ملف HTML) إلى تطبيق أندرويد (APK).
نسخة البرنامج: 4.1.0 — معرّف التطبيق: com.abualbanat.sultana

## المتطلبات (على جهازك)
- Node.js (nodejs.org)
- Android Studio (developer.android.com/studio) — يثبّت Android SDK تلقائياً
- JDK 17 أو أحدث (يأتي مع Android Studio)

## خطوات البناء

```bash
# 1) داخل مجلد المشروع:
npm install
npx cap sync android

# 2) الطريقة الأسهل — افتح في Android Studio:
npx cap open android
#   ثم من القائمة: Build > Build Bundle(s)/APK(s) > Build APK(s)
#   يخرج الملف في: android/app/build/outputs/apk/debug/app-debug.apk

# أو عبر سطر الأوامر مباشرة:
cd android
./gradlew assembleDebug      # على ويندوز: gradlew.bat assembleDebug
#   الناتج: android/app/build/outputs/apk/debug/app-debug.apk
```

## تحديث محتوى البرنامج لاحقاً
استبدل `www/index.html` بأحدث نسخة، ثم:
```bash
npx cap sync android
```
وأعد البناء.

## ملاحظات
- التطبيق يعمل أوفلاين بالكامل، والبيانات تُحفظ داخل التطبيق (WebView localStorage).
- النسخ الاحتياطي وملفات PDF وExcel تُحفظ في مجلد "التنزيلات" بالهاتف (مُفعّل في MainActivity).
- لإصدار نسخة موقّعة للنشر على Google Play: Build > Generate Signed Bundle / APK.

© أبو البانات للبرمجية — 0916380075 — elrasheedmohammed@gmail.com
