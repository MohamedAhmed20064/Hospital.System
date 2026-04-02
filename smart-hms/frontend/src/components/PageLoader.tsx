
// استيراد مكون الهيكل العظمي (Skeleton) لعرض عناصر وهمية أثناء التحميل
import Skeleton from './ui/Skeleton';

// مكون يعرض عناصر وهمية (skeleton) أثناء تحميل الصفحة
export default function PageLoader() {
  return (
    <div className="space-y-4">
      {/* شريط عنوان وهمي */}
      <Skeleton className="h-8 w-40" />
      {/* شبكة من البطاقات الوهمية */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
      {/* عنصر كبير وهمي يمثل محتوى الصفحة */}
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
