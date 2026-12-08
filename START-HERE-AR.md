# ابدأ من هنا — بورتفوليو زياد

دي نسخة جديدة كاملة من البورتفوليو. الملفات موجودة في جذر المجلد مباشرة، ومفيش مجلد `dist` أو نسخ مكررة.

## 1) فك الضغط وافتح المشروع

1. فك ضغط `Ziad-Portfolio-Fresh.zip` في مكان واضح، مثل:
   `C:\Users\PC\Pictures\Ziad-Portfolio-Fresh`
2. افتح فولدر `Ziad-Portfolio-Fresh` نفسه في VS Code عن طريق **File → Open Folder**.
3. المفروض تشوف الملفات دي مباشرة في Explorer:
   - `index.html`
   - `styles.css`
   - `content.js`
   - `app.js`
   - `assets`

مهم: متفتحش مجلد فرعي اسمه `dist`؛ النسخة دي مش محتاجاه.

## 2) شغّل الموقع على جهازك

افتح Terminal من VS Code، وتأكد إن المسار الحالي هو جذر فولدر المشروع، ثم نفّذ:

```powershell
py -m http.server 5500
```

افتح Chrome على:

`http://127.0.0.1:5500`

لو أمر `py` مش شغال، جرّب:

```powershell
python -m http.server 5500
```

لإيقاف السيرفر ارجع للتيرمنال واضغط `Ctrl + C`.

الموقع Static HTML/CSS/JavaScript، لذلك مش محتاج `npm install` أو Virtual Environment.

## 3) الملفات والصور

- `index.html`: هيكل الصفحة والأقسام.
- `styles.css`: الألوان والتصميم والاستجابة للموبايل.
- `content.js`: بياناتك، المهارات، الشهادات، والمشاريع.
- `app.js`: الفلاتر، عرض كروت المشاريع، نافذة تفاصيل المشروع، وقائمة الموبايل.
- `assets/`: صور المشاريع وملف الـCV.

كل الصور المستخدمة موجودة بالفعل داخل `assets`، وأسماء الملفات في الكود موحدة بدون مسافات لتجنب أخطاء المسارات.

## 4) رفع النسخة الجديدة على GitHub بعد مراجعتها

عشان الريبو الحالي موجود بالفعل، الأفضل نحتفظ بتاريخ Git الموجود بدل ما نبدأ بتاريخ منفصل:

1. اعمل Clone للريبو الحالي في فولدر جديد:

```powershell
cd C:\Users\PC\Pictures
git clone https://github.com/ziad25506/portfolio.git portfolio-clean
```

2. انسخ محتويات فولدر `Ziad-Portfolio-Fresh` إلى `portfolio-clean`، ووافق على استبدال الملفات. انسخ الملفات والمجلد `assets`، وليس فولدر المشروع الخارجي نفسه.
3. افتح Terminal داخل `portfolio-clean` ونفّذ:

```powershell
git status
git add .
git commit -m "Rebuild portfolio website"
git push origin main
```

4. في GitHub افتح **Settings → Pages** وتأكد أن النشر من Branch `main` ومجلد `/ (root)`.
5. بعد انتهاء النشر افتح:

`https://ziad25506.github.io/portfolio/`

مهم: متستخدمش `git push --force`، ومتعملش `git init` داخل نسخة جديدة متصلة بريبو قديم. طريقة الـClone فوق بتحافظ على اتصال Git الصحيح.

## 5) تعديل البيانات بعد كده

لو عايز تغيّر مهارة أو شهادة أو وصف مشروع، افتح `content.js` وعدّل البيانات هناك. لو هتضيف صورة جديدة، حطها داخل `assets` واكتب مسارها في المشروع بنفس الاسم والامتداد.

ملف الـCV الحالي موجود باسم `assets/Ziad-Bassem-CV.pdf`. لاستبداله، استخدم نفس الاسم.
