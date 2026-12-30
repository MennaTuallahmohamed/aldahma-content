-- ============ تحديث إعادة التصميم (ديسمبر 2026) ============
-- آمن وغير مدمّر: لا يحذف أي جدول أو صف أو ملف، ولا يغيّر bucket الصور الحالي (dahma-media).
-- يُشغَّل مرة واحدة من SQL Editor في مشروع Supabase الحالي، ويمكن إعادة تشغيله بلا ضرر.

-- 1) bucket خاص لصور تقييمات العملاء قبل الاعتماد.
--    خاص (public=false): لا يمكن فتح أي صورة منه برابط مباشر. السيرفر وحده (service role) يقرأ ويكتب.
--    عند اعتماد مريم للتقييم، السيرفر ينسخ الصورة إلى dahma-media العام.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('dahma-review-media','dahma-review-media',false,3145728,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=3145728,allowed_mime_types=excluded.allowed_mime_types;

-- 2) التأكيد على أن جداول الموقع مقفولة أمام المتصفح (anon / authenticated).
--    حسابات العملاء تستخدم Supabase Auth، لكن العميل لا يصل لأي جدول مباشرة:
--    كل قراءة وكتابة تمر عبر السيرفر، والسيرفر يحدد بيانات العميل من جلسته فقط (customerId).
alter table public.dahma_state enable row level security;
revoke all on table public.dahma_state from anon, authenticated;
do $$ begin
  if to_regclass('public.dahma_sessions') is not null then
    execute 'alter table public.dahma_sessions enable row level security';
    execute 'revoke all on table public.dahma_sessions from anon, authenticated';
  end if;
  if to_regclass('public.dahma_limits') is not null then
    execute 'alter table public.dahma_limits enable row level security';
    execute 'revoke all on table public.dahma_limits from anon, authenticated';
  end if;
end $$;

-- 3) سجل التقييمات (kind = 'reviews') يُنشأ تلقائيًا في dahma_state عند أول تقييم. لا يلزم جدول جديد.
--    حسابات العملاء: موجودة في auth.users الخاص بـ Supabase (الاسم والهاتف والمفضلة في user_metadata).

-- 4) لا توجد سياسات storage.objects للعامة على dahma-review-media عن قصد:
--    بدون سياسة، لا anon ولا authenticated يقدرون يقرأوا أو يرفعوا. service role يتجاوز RLS.
