# لعبة الحروف

تدريبات عربي بالصور لأطفال الحضانة: https://mostafaellethy.github.io/horoof-game/

اختاري الحروف والتدريبات، وكل جولة لحد ١٠ أسئلة. مفيش تسجيل ولا إعلانات ولا تتبّع، والاختيارات بتتحفظ على الجهاز نفسه بس.

## الملفات

- `words.js`: بنك الكلمات المشكّلة وصورها.
- `exercises.js`: توليد الأسئلة.
- `app.js` و`style.css`: الشاشات.
- `assets/audio/`: ملف صوت لكل كلمة، باسم صورتها.
- `tests/`: الاختبارات.

مفيش build ولا مكتبات. للتشغيل محليًا افتحي `index.html`، وللاختبار: `node --test tests/` (محتاج Chrome أو Edge على الجهاز)

لما أي ملف يتغيّر، زوّدي رقم النسخة `?v=` في `index.html` و`VERSION` في `app.js` عشان الأجهزة تاخد الجديد.

## الرخص

- الصور من [Noto Emoji](https://github.com/googlefonts/noto-emoji) (Apache 2.0)، ما عدا دي مرسومة للمشروع: `button`، `bottle`، `pomegranate`، `nail`، `shadow`، `washer`، `pyramid`، `tangerine`، `arrow`، وأيقونة اللعبة `icon`.
- خط الحروف «Horoof Naskh» معدّل من [Amiri Bold](https://github.com/aliftype/amiri) (SIL OFL 1.1): شلنا منه تركيب الحروف فوق بعضها عشان كل حرف يفضل شكله واضح. خط الواجهة Baloo Bhaijaan 2 (SIL OFL 1.1).
- الأصوات متولّدة بـ[Piper](https://github.com/OHF-Voice/piper1-gpl) وصوت [ar_JO-clartts-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/clartts/medium)، المبني على تسجيلات [ClArTTS](https://www.clartts.com/) (CC BY 4.0). التفاصيل في `assets/licenses/VOICE.txt`.
- نصوص الرخص في `assets/licenses/`.
