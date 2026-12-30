/* تقييمات Google الحية لفرع مدينة نصر، من Google Places API الرسمية.
   Google بتقفل قراءة التقييمات الآلية من صفحة الخرائط، فالطريق المسموح هو المفتاح الرسمي:
     GOOGLE_PLACES_API_KEY  مفتاح من Google Cloud (Places API (New) مفعّلة)
     GOOGLE_PLACE_ID        اختياري. لو فاضي بندوّر على المكان بالاسم والعنوان مرة واحدة ونحفظه في الذاكرة
   من غير المفتاح الرد {configured:false} والموقع بيعرض التقييم العام وروابط Google بس.
   Google بترجع لحد 5 تقييمات لكل طلب (الأكثر صلة)، وبنعرض اسم صاحب التقييم ورابطه زي ما شروط Google بتطلب. */

const SEARCH = 'الدهمة للسياحة مدينة نصر 56 مصطفى النحاس القاهرة';
const TTL = 60 * 60 * 1000; // ساعة: يكفي عشان الصفحة سريعة وما نستهلكش الحصة
let cache = null, cachedAt = 0, placeId = process.env.GOOGLE_PLACE_ID || '', inflight = null;

const send = (res, status, data, maxAge = 0) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(data));
};

async function call(url, key, fields, body) {
  const r = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': fields, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw new Error('Google Places ' + r.status);
  return r.json();
}

async function load(key) {
  if (!placeId) {
    const found = await call('https://places.googleapis.com/v1/places:searchText', key, 'places.id', { textQuery: SEARCH, languageCode: 'ar', regionCode: 'EG' });
    placeId = found.places?.[0]?.id || '';
    if (!placeId) throw new Error('Google Places: place not found');
  }
  const p = await call(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=ar&regionCode=EG`, key, 'id,displayName,rating,userRatingCount,googleMapsUri,reviews');
  const clean = s => String(s || '').slice(0, 2000);
  return {
    configured: true,
    placeId: p.id || placeId,
    name: p.displayName?.text || '',
    rating: Number(p.rating) || null,
    count: Number(p.userRatingCount) || 0,
    mapsUri: p.googleMapsUri || '',
    writeUri: 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(p.id || placeId),
    reviews: (p.reviews || []).map(r => ({
      author: clean(r.authorAttribution?.displayName) || 'ضيف على Google',
      profile: /^https:\/\//.test(r.authorAttribution?.uri || '') ? r.authorAttribution.uri : '',
      photo: /^https:\/\//.test(r.authorAttribution?.photoUri || '') ? r.authorAttribution.photoUri : '',
      rating: Math.max(0, Math.min(5, Number(r.rating) || 0)),
      when: clean(r.relativePublishTimeDescription),
      time: r.publishTime || '',
      text: clean(r.originalText?.text || r.text?.text),
      link: /^https:\/\//.test(r.googleMapsUri || '') ? r.googleMapsUri : '',
    })).filter(r => r.text),
    fetchedAt: new Date().toISOString(),
  };
}

export async function handleGoogleReviews(res) {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return send(res, 200, { configured: false }, 300);
  if (cache && Date.now() - cachedAt < TTL) return send(res, 200, cache, 900);
  try {
    inflight ||= load(key).finally(() => { inflight = null; });
    cache = await inflight; cachedAt = Date.now();
    return send(res, 200, cache, 900);
  } catch (err) {
    console.error('[google-reviews]', err.message);
    // آخر نسخة سليمة أحسن من قسم فاضي لو Google وقعت لحظيًا
    if (cache) return send(res, 200, { ...cache, stale: true }, 120);
    return send(res, 200, { configured: true, error: true }, 60);
  }
}
