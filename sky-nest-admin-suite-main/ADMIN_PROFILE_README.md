# Admin Profile Functionality

## Overview

تم إضافة صفحة بروفايل للمدير تتيح عرض وتعديل المعلومات الشخصية باستخدام API الخاص بـ Spring Boot.

## الميزات

- عرض معلومات البروفايل الحالية
- تعديل الاسم الكامل
- تغيير كلمة المرور (اختياري)
- تعديل إحداثيات الموقع (خط العرض وخط الطول)
- واجهة مستخدم حديثة ومتجاوبة
- رسائل تأكيد للأعمال الناجحة
- معالجة الأخطاء

## الملفات المضافة

### 1. Admin API Service (`src/services/adminApi.ts`)

- `getAdminProfile()`: جلب معلومات البروفايل
- `editAdminProfile()`: تعديل معلومات البروفايل
- تعريف الأنواع TypeScript بناءً على Java DTOs

### 2. Admin Profile Page (`src/pages/AdminProfile.tsx`)

- صفحة كاملة لإدارة البروفايل
- نماذج تعديل مع التحقق من صحة البيانات
- واجهة مستخدم باستخدام shadcn/ui components

### 3. Routing

- تم إضافة مسار `/profile` في `App.tsx`
- تم إضافة رابط "Profile" في `AdminSidebar.tsx`

## API Endpoints المستخدمة

### GET `/admin/profile`

- جلب معلومات البروفايل الحالية
- يتطلب Bearer token في Authorization header

### POST `/admin/editProfile`

- تعديل معلومات البروفايل
- يتطلب Bearer token في Authorization header
- Body: `UserRequestInfo` object

## Types

```typescript
interface UserInfo {
  fullName: string;
  email?: string;
  level?: string;
  latitude: number;
  longitude: number;
}

interface UserRequestInfo {
  password: string;
  fullName: string;
  longitude: number;
  latitude: number;
}
```

## الاستخدام

1. **الوصول للصفحة**: انتقل إلى `/profile` أو اضغط على "Profile" في الشريط الجانبي
2. **عرض المعلومات**: ستظهر معلومات البروفايل الحالية
3. **التعديل**: اضغط على "تعديل البروفايل" لتغيير المعلومات
4. **الحفظ**: اضغط على "حفظ التغييرات" لحفظ التعديلات
5. **الإلغاء**: اضغط على "إلغاء" لإلغاء التعديلات

## المتطلبات

- يجب أن يكون المستخدم مسجل الدخول (token موجود في localStorage)
- يجب أن يكون الخادم يعمل على `http://localhost:8080`
- يجب أن تكون API endpoints متاحة ومُفعّلة

## الأمان

- جميع الطلبات تتطلب Bearer token
- التحقق من صحة البيانات قبل الإرسال
- معالجة آمنة للأخطاء

## التخصيص

يمكن تخصيص:

- تصميم الواجهة
- رسائل الخطأ
- التحقق من صحة البيانات
- إضافة حقول جديدة
- تغيير API endpoints
