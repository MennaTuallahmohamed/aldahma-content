// The company's supplied original media. Filenames are stable for the CMS.
export const real = name => 'real/' + name;
export const tripFilms = [
 ['umrah-02','من رحلات العمرة — رحلة ٢'],
 ['umrah-03','من رحلات العمرة — رحلة ٣'],
 ['makkah-nov','مكة المكرمة — ٢٣ نوفمبر'],
 ['umrah-dec','رحلة العمرة — ٢ ديسمبر'],
 ['uhud','زيارة جبل أحد'],
 ['september','ذكريات رحلة ٢٧ سبتمبر'],
 ['whatsapp-1','لقطات من رحلاتنا']
].map(([key,title])=>({id:'real-film-'+key,title,src:real(key+'.mp4'),poster:real(key+'.jpg')}));
export const tripPhotos = [
 ['p1-01','الكعبة المشرفة'],['p1-03','المسجد الحرام'],['p2-01','برج الساعة والمسجد الحرام'],['p2-02','المسجد النبوي'],
 ['p1-06','المسجد النبوي مساءً'],['p2-03','من ساحات المسجد الحرام'],
 ['p4-01','من زيارات مجموعتنا'],['p4-02','مع مشرف الرحلة'],['p4-03','مجموعة من رحلات الدهمة'],
 ['p4-04','من زيارات المدينة'],['p4-05','من جولات المدينة'],['p4-06','ضيوف الرحمن في مكة'],
 ['p4-07','مجموعة من زوار المدينة'],['p4-08','مع مشرف الرحلة'],['p4-09','من زيارات المجموعة'],
 ['p4-10','من رحلات المدينة'],['p4-11','من زيارات المدينة'],['p4-12','ذكريات العمرة'],['p4-13','من زيارات المدينة']
].map(([key,title])=>({id:'real-photo-'+key,src:real(key+'.jpg'),title}));

export const extraOriginalPhotos = ['p1-02','p1-04','p1-05','p1-07','p1-08','p1-09','p1-10','p3-01','p3-02'].map(k=>real(k+'.jpg'));
const extraTitles = {'p1-02':'برج الساعة','p1-04':'مآذن الحرم ليلًا','p1-05':'الكعبة المشرفة ليلًا','p1-07':'الكعبة من بين الأروقة','p1-08':'من أروقة المسجد الحرام','p1-09':'مظلات المسجد النبوي','p1-10':'المسجد الحرام من أعلى','p3-01':'من ساحات المسجد النبوي','p3-02':'المسجد النبوي'};
tripPhotos.push(...Object.entries(extraTitles).map(([key,title])=>({id:'real-photo-'+key,src:real(key+'.jpg'),title})));
// لقطات ثابتة مأخوذة من فيديوهات رحلات الدهمة نفسها (public/real/*.mp4)، مش صور خارجية
export const scene = name => real('scenes/' + name + '.jpg');
export const sceneNames = ['airport-arrive', 'airport-brief', 'airport-sign', 'airport-talk', 'arrivals-group', 'bus-guide', 'bus-night', 'dua-group', 'group-caps', 'group-haram', 'haram-above', 'hotel-entrance', 'ihram-group', 'jiranah', 'jiranah-group', 'kaaba-close', 'kaaba-day', 'kaaba-door', 'madinah-airport', 'mataf-arches', 'mataf-night', 'museum-talk', 'nabawi-arches', 'nabawi-inside', 'nabawi-minaret', 'nabawi-night', 'nabawi-umbrellas', 'quba-inside', 'saee-lights', 'saee-walk', 'tawaf-flag', 'team-vests', 'team-walk', 'train-escalator', 'train-hall', 'train-inside', 'train-platform', 'train-seats', 'train-side', 'train-window', 'uhud-group', 'uhud-guide', 'uhud-walk', 'wheelchair'];
// ألبومات صفحة «من رحلاتنا»
export const albumOf = id => /^real-photo-p4-/.test(id) ? 'groups' : /^real-photo-p(2-02|1-06|1-09|3-0[12])$/.test(id) ? 'madinah' : /^real-photo-p[123]-/.test(id) ? 'makkah' : 'other';
