# لوحة تحكم تداول مربوطة بـ MT5

## 1) جهّز MetaApi
1. سجّل في https://metaapi.cloud وأنشئ حساب MT5 (أدخل رقم الحساب والسيرفر).
   **استخدم كلمة مرور المستثمر (Investor/Read-only)** حتى تكون الصفحة للعرض فقط ولا يمكن لأحد التداول من خلالها.
2. انسخ **API token** و **Account ID**.

## 2) جرّب محلياً
```
npm install
cp .env.example .env   # عدّل القيم
node --env-file=.env server.js
```
افتح http://localhost:3000

## 3) انشره على رابط (Railway)
1. ارفع المجلد على GitHub.
2. في railway.app اختر New Project ثم Deploy from GitHub.
3. من Variables أضف: METAAPI_TOKEN و METAAPI_ACCOUNT_ID و DISPLAY_NAME و BRAND_NAME.
4. من Settings ثم Networking اضغط Generate Domain، وهذا رابطك.

## ملاحظات
- الصفحة عامة: أي شخص معه الرابط يرى الرصيد والأرباح. إن أردت حمايتها أضف كلمة سر أو تسجيل دخول.
- رقم الحساب مخفي جزئياً.
- ميتا ايبي لها خطة مجانية محدودة وأسعار حسب عدد الحسابات، راجع موقعهم.
- يعرض الأرقام الحقيقية فقط. لا تعدّل الأرقام يدوياً لعرض أرباح غير حقيقية.
