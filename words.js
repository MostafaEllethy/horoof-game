/* بنك الكلمات.
   w     الكلمة مشكّلة (من غير حركة على آخر حرف)
   img   اسم الصورة في assets/img
   group كلمات صورها قريبة من بعض: ما بتظهرش مع بعض في نفس السؤال (ممكن أكتر من مجموعة، بينهم مسافة)
   alt   أول حرف من اسم تاني ممكن الطفلة تقوله للصورة: ما بيظهرش كاختيار غلط */
(function (root) {
  'use strict';
  var W = [];
  function add(w, img, group, alt) {
    W.push({ w: w, img: img, group: group || '', alt: alt || '' });
  }

  // أ
  add('أَسَد', 'lion', 'cat');
  add('أَرْنَب', 'rabbit');
  add('أَنْف', 'nose', 'face', 'م');
  add('أُذُن', 'ear', 'face', 'و');
  add('أُخْطُبُوط', 'octopus');
  add('إِبْرَة', 'needle', '', 'خ');
  // ب
  add('بَيْت', 'house');
  add('بَطَّة', 'duck', 'bird', 'و');
  add('بَقَرَة', 'cow');
  add('بُومَة', 'owl', 'bird');
  add('بُرْتُقَال', 'orange', 'orange', 'ي');
  add('بِطِّيخ', 'watermelon');
  add('بِطْرِيق', 'penguin', 'bird');
  add('بَبَّغَاء', 'parrot', 'bird');
  add('بَيْضَة', 'egg', 'egg');
  // ت
  add('تُفَّاحَة', 'apple', 'redfruit');
  add('تِمْسَاح', 'crocodile');
  add('تَاج', 'crown');
  add('تِنِّين', 'dragon', '', 'د');
  // ث
  add('ثَعْلَب', 'fox', 'dog');
  add('ثُعْبَان', 'snake', 'worm', 'ح');
  add('ثَلْج', 'ice', '', 'م');
  add('ثُوم', 'garlic');
  // ج
  add('جَمَل', 'camel');
  add('جَزَر', 'carrot');
  add('جُبْن', 'cheese');
  add('جِسْر', 'bridge', '', 'ك');
  add('جَرَس', 'bell');
  // ح
  add('حِصَان', 'horse', '', 'ف');
  add('حُوت', 'whale', 'sea', 'س');
  add('حَلَزُون', 'snail', 'worm', 'ق');
  add('حِذَاء', 'shoe', 'shoe', 'جك');
  add('حَقِيبَة', 'backpack', '', 'ش');
  add('حَمَامَة', 'dove', 'bird', 'طع');
  // خ
  add('خَرُوف', 'sheep');
  add('خُبْز', 'bread', '', 'عت');
  add('خِيَار', 'cucumber');
  add('خَيْمَة', 'tent', 'triangle');
  add('خُفَّاش', 'bat', '', 'و');
  // د
  add('دُبّ', 'bear');
  add('دِيك', 'rooster', 'bird', 'ف');
  add('دَجَاجَة', 'hen', 'bird', 'ف');
  add('دَلْو', 'bucket', '', 'ج');
  add('دَرَّاجَة', 'bicycle', '', 'ع');
  add('دُلْفِين', 'dolphin', 'sea', 'س');
  // ذ
  add('ذُرَة', 'corn');
  add('ذِئْب', 'wolf', 'dog', 'ك');
  add('ذُبَابَة', 'fly', 'bug', 'ن');
  add('ذِرَاع', 'arm', 'hand', 'يعإ');
  // ر
  add('رَجُل', 'man', 'person', 'بأوع');
  add('رِيشَة', 'feather');
  add('رُوبُوت', 'robot', '', 'إ');
  add('رُمَّان', 'pomegranate', 'redfruit');
  // ز
  add('زَرَافَة', 'giraffe');
  add('زَهْرَة', 'flower', 'flower', 'وع');
  add('زَيْتُون', 'olive');
  add('زُجَاجَة', 'bottle', '', 'قمأ');
  add('زِرّ', 'button');
  // س
  add('سَمَكَة', 'fish', 'sea');
  add('سَيَّارَة', 'car', '', 'ع');
  add('سَرِير', 'bed');
  add('سُلَحْفَاة', 'turtle');
  add('سُلَّم', 'ladder');
  add('سِنْجَاب', 'squirrel');
  add('سَهْم', 'arrow', 'arrow');
  // ش
  add('شَمْس', 'sun', 'sun');
  add('شَجَرَة', 'tree', 'tree');
  add('شَمْعَة', 'candle');
  add('شُبَّاك', 'window', 'frame', 'ن');
  add('شِبْشِب', 'slipper', 'shoe', 'ح');
  // ص
  add('صَارُوخ', 'rocket');
  add('صَابُون', 'soap');
  add('صَبَّار', 'cactus');
  add('صُنْدُوق', 'box', 'box', 'كع');
  add('صُورَة', 'picture', 'frame', 'لبم');
  // ض
  add('ضِفْدَع', 'frog');
  add('ضِرْس', 'tooth', '', 'س');
  add('ضَابِط', 'officer', 'person', 'شبع');
  add('ضِمَادَة', 'bandage', '', 'لب');
  // ط
  add('طَائِرَة', 'airplane');
  add('طَمَاطِم', 'tomato', 'redfruit', 'ق');
  add('طَبْلَة', 'drum');
  add('طَاوُوس', 'peacock', 'bird');
  add('طُوب', 'bricks', '', 'حجس');
  add('طِفْل', 'baby', 'person', 'برنو');
  // ظ
  add('ظَرْف', 'envelope', '', 'جر');
  add('ظُفْر', 'nail', 'hand arrow', 'إص');
  add('ظِلّ', 'shadow', 'person sun arrow', 'وخ');
  // ع
  add('عَيْن', 'eye', 'face');
  add('عَنْكَبُوت', 'spider', 'bug');
  add('عَسَل', 'honey');
  add('عُصْفُور', 'bird', 'bird', 'ط');
  add('عُشّ', 'nest', 'egg', 'ب');
  add('عِنَب', 'grapes');
  // غ
  add('غَيْمَة', 'cloud', '', 'س');
  add('غَزَال', 'deer');
  add('غَسَّالَة', 'washer');
  add('غُرَاب', 'crow', 'bird', 'طع');
  // ف
  add('فَرَاشَة', 'butterfly', 'bug');
  add('فَأْر', 'mouse');
  add('فُلْفُل', 'pepper');
  add('فُسْتَان', 'dress');
  add('فِيل', 'elephant');
  add('فِنْجَان', 'cup', '', 'قكشم');
  // ق
  add('قَمَر', 'moon', 'moon', 'ب');
  add('قَلَم', 'pencil');
  add('قُفْل', 'lock');
  add('قُنْفُذ', 'hedgehog');
  add('قِرْد', 'monkey');
  add('قِطَّة', 'cat', 'cat', 'ب');
  // ك
  add('كَلْب', 'dog', 'dog');
  add('كَعْكَة', 'cake', '', 'تج');
  add('كُرَة', 'ball');
  add('كُرْسِيّ', 'chair');
  add('كِتَاب', 'book');
  // ل
  add('لَيْمُون', 'lemon');
  add('لَحْم', 'meat');
  add('لَمْبَة', 'bulb', '', 'من');
  add('لِسَان', 'tongue', 'face', 'فب');
  // م
  add('مَوْز', 'banana');
  add('مَسْجِد', 'mosque', '', 'ج');
  add('مُثَلَّث', 'triangle', 'triangle');
  add('مُرَبَّع', 'square');
  add('مِلْح', 'salt');
  add('مِفْتَاح', 'key');
  add('مِقَصّ', 'scissors');
  add('مِظَلَّة', 'umbrella', '', 'ش');
  // ن
  add('نَحْلَة', 'bee', 'bug', 'د');
  add('نَجْمَة', 'star');
  add('نَمِر', 'tiger', 'cat');
  add('نَخْلَة', 'palm', 'tree', 'ش');
  add('نَظَّارَة', 'glasses');
  add('نُقُود', 'money', '', 'فد');
  // ه
  add('هِلَال', 'crescent', 'moon', 'ق');
  add('هَدِيَّة', 'gift', 'box');
  add('هَاتِف', 'phone', '', 'متج');
  add('هَرَم', 'pyramid', 'triangle sun');
  // و
  add('وَرْدَة', 'rose', 'flower', 'ز');
  add('وَلَد', 'boy', 'person', 'ط');
  add('وَجْه', 'face', 'person', 'س');
  add('وَرَقَة', 'leaf', '', 'ش');
  add('وِشَاح', 'scarf', '', 'كشطس');
  // ي
  add('يَد', 'hand', 'hand', 'إك');
  add('يَرَقَة', 'caterpillar', 'worm', 'د');
  add('يَخْت', 'yacht', '', 'مقسل');
  add('يُوسُفِيّ', 'tangerine', 'orange', 'ب');

  root.Horoof = root.Horoof || {};
  root.Horoof.WORDS = W;
  if (typeof module !== 'undefined') module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
