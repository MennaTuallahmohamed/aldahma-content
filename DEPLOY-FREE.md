# نشر الدهمة: تجربة أونلاين بتكلفة صفر

**هذه خطوات نشر، وليست روابط موقع تم نشره بالفعل.** لا تحتاج إلى شراء دومين: Render يعطي رابط HTTPS مجانيًا. إذا طلب أي مزود وسيلة دفع للتحقق، توقفي ولا تدخلي بطاقة. اخترنا Free فقط. Render يذكر أن استضافته المجانية لا تصلح للإنتاج الدائم، ويمكن أن تنام بعد 15 دقيقة من عدم النشاط ويستغرق إيقاظها نحو دقيقة. Supabase Free يسمح بـ500 MB لقاعدة البيانات و1 GB للوسائط، وقد يوقف المشروع بعد أسبوع من قلة النشاط. لا توجد ضمانات استمرارية؛ راقبي الاستخدام والحدود. هذه بيئة تسليم وتجربة، وليست استضافة مدفوعة مضمونة.

## 1. إعداد قاعدة البيانات والتخزين
- افتحي https://supabase.com/dashboard وسجلي بحساب GitHub أو البريد الخاص بالمشروع، وأنشئي Project على Free.
- من SQL Editor اختاري New query، وافتحي ملف deploy/supabase.sql من المشروع والصقي محتواه واضغطي Run.
- من Project Settings / Data API أو Connect، انسخي Project URL بصيغة https://....supabase.co.
- من API Keys انسخي مفتاح **legacy service_role** فقط إلى مدير أسرار الحساب أو PowerShell الآمن. ليس anon أو publishable. لا تنشري هذا المفتاح في GitHub أو الشات أو React. مفتاح service_role يمنح صلاحيات واسعة داخل المشروع، فاستخدمي مشروعًا منفصلًا للدهمة.

## 2. نقل الحساب الحالي والبيانات (إذا عندك نسخة قديمة)
يفضل إنهاء تحديث الكود من UPDATE-EXISTING.ps1 أولًا. أوقفي السيرفر الحالي لحماية البيانات من التغير أثناء النسخ.
افتحي PowerShell من داخل المجلد **القديم بعد التحديث** الذي يوجد به storage.
```powershell
$env:SUPABASE_URL = Read-Host "Supabase Project URL"
$secret = Read-Host "Supabase service_role key" -AsSecureString
$env:SUPABASE_SERVICE_ROLE_KEY = [System.Net.NetworkCredential]::new("",$secret).Password
node scripts/migrate-cloud.mjs
```
هذا ينقل المسودة والمحتوى المنشور وطلبات التواصل وملفات الوسائط وحساب مريم المشفر، بدون معرفة أو نسخ كلمة المرور الأصلية، وبلا حذف للبيانات المحلية. لن يكتب فوق سجلات موجودة في Supabase. نفذي هذا **قبل** بدء خادم Render. السكريبت يرفض ملفًا محليًا أكبر من 45 MB. لا تنشري المشروع حتى يظهر اكتمال النقل. عند حدوث خطأ لا تعيدي تشغيله على قاعدة فيها سجلات قبل مراجعة السبب. إذا كان Supabase جديدًا ولم يسبق لك إعداد محتوى، تخطي خطوة النقل وأعدي الحساب كما يلي.

### إنشاء حساب المدير الأعلى (اختياري لكن موصى به)
أنتِ أو مالك الشركة تديرون حساب Super Admin، ومريم Content Creator. باستخدام نفس جلسة PowerShell التي بها مفتاح Supabase:
```powershell
$env:DAHMA_ADMIN_EMAIL = Read-Host "Super admin email (different from Mariam)"
$secret2 = Read-Host "New super admin password (12+ chars)" -AsSecureString
$env:DAHMA_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("",$secret2).Password
npm.cmd run setup-superadmin
Remove-Item Env:\DAHMA_ADMIN_EMAIL,Env:\DAHMA_ADMIN_PASSWORD -ErrorAction SilentlyContinue
```
لو لم تنقلي حساب مريم، نفذي نفس الأوامر ببريدها وكلمة مرور جديدة، واستبدلي setup-superadmin بـ setup-admin. ثم امسحي متغيرات كلمة المرور في النهاية.
```powershell
Remove-Item Env:\SUPABASE_SERVICE_ROLE_KEY,Env:\SUPABASE_URL -ErrorAction SilentlyContinue
Remove-Variable secret,secret2 -ErrorAction SilentlyContinue
```

## 3. GitHub (الكود فقط)
استخدمي Repo خاص بالشركة/المشروع. لا تشاركي مجلد storage (فيه بيانات خاصة وحسابات)، ولا أي backup أو .env أو مفاتيح. الملف .gitignore معد لمنع أهم هذه الملفات لكن راجعي git status قبل الرفع.
- افتحي https://github.com/new وأنشئي Private repository باسم aldahma-content-studio.
- يفضل رفع الكود من المجلد الجديد المستخرج من ZIP، بدون storage؛ البيانات انتقلت إلى Supabase بالفعل.
- من PowerShell داخل المجلد الجديد:
```powershell
git init
git add .
git status
git commit -m "Dahma content studio and cloud backend"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/aldahma-content-studio.git
git push -u origin main
```
استبدلي YOUR-USERNAME بالاسم الحقيقي. لو git remote موجود بالفعل افحصيه ولا تغيريه تلقائيًا.

## 4. Render: تشغيل الباك إند والموقع معًا
- افتحي https://dashboard.render.com/ وسجلي بالحساب المالك للمشروع. New > Web Service ثم وصلي Repo GitHub الخاص.
- Name: aldahma-content-studio (أو اسم متاح).
- Runtime: Node، Region: الأقرب إلى Supabase، Instance: Free.
- Build Command: npm ci --include=dev && npm run build
- Start Command: npm start
- Environment variables (داخل Render، وليس في ملفات الكود):
  - SUPABASE_URL = رابط مشروع Supabase
  - SUPABASE_SERVICE_ROLE_KEY = مفتاح legacy service_role
  - NODE_VERSION = 22
  - DAHMA_SECURE_COOKIE = 1
  - DAHMA_PUBLIC_ORIGIN = رابط HTTPS النهائي الذي يعطيه Render (اختياري أثناء الإعداد الأولي، يستخدم الباك إند RENDER_EXTERNAL_URL تلقائيًا).
- Health Check Path: /api/health
- Deploy Web Service.
- يمكن استخدام render.yaml كذلك، لكن الإعداد اليدوي يضمن مراجعة اختيار Free.
- بعد حالة Live: افتحي رابط الخدمة > /#/ (الموقع) و /#/admin (لوحة مريم). مثال افتراضي فقط: https://YOUR-SERVICE.onrender.com/#/admin
- راجعي اللوج: يجب ألا يكون هناك خطأ في الاتصال بقاعدة البيانات. /api/health يعرض storage: cloud. لا تعتمدي على هذه الحالة وحدها بل اختبري الحفظ والنشر.

## 5. اختبار تسليم حقيقي
1. سجلي دخول مريم من جهاز آخر، وارفعي صورة اختبار غير حساسة.
2. أضيفي رحلة تجريبية، احفظي مسودة؛ تأكدي أنها لا تظهر للعامة.
3. انشريها ثم افتحي الموقع من متصفح مختلف أو موبايل.
4. أعيدي تشغيل الخدمة من Render ثم تحققي أن الرحلة والصورة والحساب باقون.
5. أخفي رحلة الاختبار وانشري مجددًا. جربي تسجيل دخول Super Admin وحساب مريم وصلاحياتهما.
6. قبل استقبال بيانات فعلية أضيفي سياسة خصوصية معتمدة من الشركة وحددي فترة حذف الطلبات وقواعد الوصول والنسخ الاحتياطي. لا ترفعي بيانات حساسة ضمن مكتبة الوسائط العامة.

## النسخ الاحتياطي من السحابة
أعيدي ضبط متغيرات Supabase في PowerShell بشكل آمن كما في الخطوة 2 ثم:
```powershell
node scripts/export-cloud.mjs
```
يحفظ بيانات المحتوى والحسابات المشفرة والملفات المشار إليها في نسخة محلية خاصة. راجعي نجاح العملية واحفظي النسخة في مكان آمن بعيدًا عن GitHub. هذا ليس snapshot متزامنًا أثناء الكتابة؛ أوقفي التحرير مؤقتًا أثناء النسخ. لا يشمل ملفات غير مرتبطة بأي محتوى محفوظ. احذفي المتغيرات بعد الانتهاء.

ملاحظات: النشر المجدول على Free إذا الخدمة نائمة يتم عند أول طلب بعد الموعد أو استيقاظ الخادم. الحد الأقصى للصورة 12 MB والفيديو 45 MB؛ يفضل ضغط الصور والفيديوهات. الصور المرفوعة عامة وليست سرية. لا يوجد دفع إلكتروني أو تأكيد حجز رسمي. لم يتم اختبار الحسابات السحابية الحقيقية في هذا المشروع بعد؛ نفذي اختبار التسليم أعلاه.
