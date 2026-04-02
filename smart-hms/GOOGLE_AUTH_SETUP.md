# دليل إعداد تسجيل الدخول بجوجل - Ivora Hospital System

## 📋 المتطلبات الأساسية

### 1. تثبيت المكتبات المطلوبة

#### Frontend:
```bash
cd frontend
npm install @react-oauth/google
```

#### Backend:
لا توجد مكتبات إضافية مطلوبة - نستخدم Google Token Verification API مباشرة.

---

## 🔑 الحصول على Google OAuth Credentials

### الخطوة 1: إنشاء مشروع في Google Cloud Console

1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com/)
2. أنشئ مشروع جديد أو اختر مشروع موجود
3. انقر على "Select Project" ثم "New Project"
4. أدخل اسم المشروع: `Ivora Hospital System`
5. انقر على "Create"

### الخطوة 2: تفعيل Google+ API

1. في القائمة الجانبية، اذهب إلى "APIs & Services"
2. انقر على "Enable APIs and Services"
3. ابحث عن "Google+ API"
4. انقر على "Enable"

### الخطوة 3: إنشاء OAuth 2.0 Client ID

1. اذهب إلى "APIs & Services" > "Credentials"
2. انقر على "Create Credentials" ثم "OAuth 2.0 Client ID"
3. إذا طُلب منك، قم بتكوين شاشة الموافقة (OAuth consent screen):
   - اختر "External"
   - املأ المعلومات الأساسية:
     - App name: `Ivora Hospital System`
     - User support email: بريدك الإلكتروني
     - Developer contact: بريدك الإلكتروني
   - انقر على "Save and Continue"
   - في "Scopes"، أضف: `email`, `profile`, `openid`
   - في "Test users"، أضف بريدك الإلكتروني للاختبار
   - انقر على "Save and Continue"

4. ارجع إلى "Credentials" وانقر على "Create Credentials" > "OAuth 2.0 Client ID"
5. اختر Application type: **Web application**
6. أدخل Name: `Ivora Web Client`
7. في **Authorized JavaScript origins**، أضف:
   ```
   http://localhost:5173
   http://localhost:3000
   ```
8. في **Authorized redirect URIs**، أضف:
   ```
   http://localhost:5173
   http://localhost:4000/api/auth/google/callback
   ```
9. انقر على "Create"
10. ستظهر نافذة بها **Client ID** و **Client Secret** - احتفظ بهما!

---

## ⚙️ تكوين البيئة (Environment Variables)

### Frontend (.env)

أنشئ أو حدّث ملف `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000/api

# Google OAuth Client ID
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

**مثال:**
```env
VITE_GOOGLE_CLIENT_ID=123456789-abcdefghijk.apps.googleusercontent.com
```

### Backend (.env)

حدّث ملف `backend/.env`:

```env
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="24h"
PORT=4000
AI_SERVICE_URL="http://localhost:8000"
NODE_ENV="development"

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
```

---

## 🚀 تشغيل المشروع

### 1. تشغيل Backend:
```bash
cd backend
npm run dev
```

### 2. تشغيل Frontend:
```bash
cd frontend
npm run dev
```

---

## ✅ اختبار تسجيل الدخول بجوجل

1. افتح المتصفح على `http://localhost:5173`
2. اذهب إلى صفحة تسجيل الدخول
3. انقر على زر "Sign in with Google"
4. اختر حساب جوجل واسمح بالوصول
5. سيتم توجيهك تلقائياً إلى Dashboard

---

## 🔒 الأمان والخصوصية

### ما يتم حفظه:
- البريد الإلكتروني
- الاسم
- صورة الملف الشخصي (اختيارية)

### ما لا يتم حفظه:
- كلمة المرور (لا توجد، لأنه تسجيل دخول بجوجل)
- معلومات حساسة من جوجل

### الأذونات المطلوبة:
- `email`: قراءة البريد الإلكتروني
- `profile`: قراءة الاسم والصورة الشخصية
- `openid`: التحقق من الهوية

---

## 🐛 حل المشاكل الشائعة

### المشكلة: "Invalid Client ID"
**الحل:** 
- تأكد من نسخ Client ID بشكل صحيح في ملف `.env`
- تأكد من إعادة تشغيل خادم Frontend بعد تحديث `.env`

### المشكلة: "Origin not allowed"
**الحل:**
- تأكد من إضافة `http://localhost:5173` في Authorized JavaScript origins في Google Console
- انتظر 5-10 دقائق حتى تنتشر التغييرات

### المشكلة: "Google API not enabled"
**الحل:**
- تأكد من تفعيل Google+ API في Google Cloud Console

### المشكلة: "User not found after Google login"
**الحل:**
- تأكد من تشغيل Backend server
- تحقق من أن endpoint `/api/auth/google-login` يعمل بشكل صحيح

---

## 📝 ملاحظات مهمة

1. **للإنتاج (Production):**
   - احصل على Domain حقيقي
   - أضف Domain في Authorized JavaScript origins
   - حدّث Authorized redirect URIs
   - غيّر OAuth consent screen من "Testing" إلى "Production"

2. **حدود الاختبار:**
   - في وضع Testing، يمكن فقط لـ 100 مستخدم اختباري الدخول
   - أضف المستخدمين في "Test users" في OAuth consent screen

3. **الأمان:**
   - لا تشارك Client Secret مع أي شخص
   - لا تضع Client Secret في Git
   - استخدم `.gitignore` لملفات `.env`

---

## 📚 المراجع

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [@react-oauth/google Documentation](https://www.npmjs.com/package/@react-oauth/google)
- [Google Cloud Console](https://console.cloud.google.com/)

---

## 💡 نصائح إضافية

1. استخدم Google Sign-In للتسجيل السريع للمرضى
2. يمكن للمستخدمين ربط حسابات متعددة (Google + Email/Password)
3. احتفظ بنسخة احتياطية من Client ID و Secret في مكان آمن

---

تم إعداد التكامل بواسطة Ivora Development Team 🏥
