# منحنى · Manhana

**كل لقمة لها منحنى** · Every bite has a curve

محاكي تعليمي لسكر الدم بعد الأكل، مصمم للمستخدم السعودي. تكتب أكلك بلهجتك أو تقوله بصوتك، ويرسم لك منحنى السكر المتوقع خلال ٤ ساعات، ويوريك وش يصير لو غيّرت الكمية أو مشيت بعد الأكل. وفيه وضع لرمضان يرسم يوم صيام كامل.

الموقع: **https://manhana.netlify.app** · مشروع مقدم لهاكاثون نُمكّن للذكاء الاصطناعي ٢٠٢٦.

> **تنبيه:** منحنى أداة تعليمية تقريبية، مو بديل عن الطبيب. ما يحسب الأدوية ولا الإنسولين، وما يحسب هبوط السكر، وما يعطي أي جرعات. أي قرار علاجي، خصوصًا الصيام، يكون مع طبيبك.

*English summary at the end.*

## صور

| | فاتح · Light | داكن · Dark |
|---|---|---|
| **عربي · كمبيوتر** | ![عربي فاتح على الكمبيوتر](docs/screens/desktop-ar-light.jpg) | ![عربي داكن على الكمبيوتر](docs/screens/desktop-ar-dark.jpg) |
| **English · desktop** | ![English light, desktop](docs/screens/desktop-en-light.jpg) | ![English dark, desktop](docs/screens/desktop-en-dark.jpg) |

| عربي فاتح | عربي داكن | English light | English dark |
|---|---|---|---|
| <img src="docs/screens/phone-ar-light.jpg" width="200" alt="عربي فاتح على الجوال"> | <img src="docs/screens/phone-ar-dark.jpg" width="200" alt="عربي داكن على الجوال"> | <img src="docs/screens/phone-en-light.jpg" width="200" alt="English light, phone"> | <img src="docs/screens/phone-en-dark.jpg" width="200" alt="English dark, phone"> |

| وضع رمضان | «وش آكل بداله؟» |
|---|---|
| ![يوم رمضان: الفطور والسحور على ٢٤ ساعة](docs/screens/desktop-ar-ramadan.jpg) | <img src="docs/screens/phone-ar-suggestions.jpg" width="260" alt="اقتراحات البدائل وكل واحد بمنحناه"> |

## المزايا

- وصف الوجبة باللهجة السعودية أو بالإنجليزي، والذكاء الاصطناعي يحولها لنشويات ومؤشر سكري. إذا الذكاء الاصطناعي مو متاح، قاموس محلي يقرأ الأكلات المعروفة.
- منحنى سكر متوقع لثلاث ملفات: سليم، بداية سكر، سكري نوع ٢، مع الوزن.
- «لو غيّرت»: نص الكمية، مشي بعد الأكل، تمر سكري بدل غيره.
- «وش آكل بداله؟»: بدائل ونصايح، كل وحدة تنحسب بنفس النموذج وتنرتب حسب كم تنزّل أعلى قراءة، واللي ما ينزّل ما يطلع.
- معايرة شخصية من قراءات جهاز السكر بعد وجبة.
- وضع رمضان: منحنى ٢٤ ساعة من العصر للعصر، ومقارنة تقسيم الفطور ومشي التراويح.
- عربي وإنجليزي، فاتح وداكن، تكبير الخط، إدخال بالصوت وقراءة النتيجة بصوت، ومراعاة تقليل الحركة.

## كيف ينحسب

### امتصاص الأكل (حجرتين)

كل أكلة تدخل بمقدار «جلوكوز فعّال» = النشويات × المؤشر السكري ÷ ١٠٠، وينضاف للحجرة الأولى وقت الأكل:

$$
q = \sum_{\text{items}} 1000 \cdot \text{carbs}_\text{g} \cdot \frac{\text{GI}}{100} \quad [\text{mg}]
$$

$$
\frac{dQ_1}{dt} = -\frac{Q_1}{t_{max}}, \qquad
\frac{dQ_2}{dt} = \frac{Q_1}{t_{max}} - \frac{Q_2}{t_{max}}, \qquad
R_a = A_G \,\frac{Q_2}{t_{max}}
$$

بحيث $t_{max} = 40$ دقيقة و $A_G = 0.9$ (نسبة اللي يوصل الدم). شكل النموذج من Hovorka وزملائه (2004).

### السكر والإنسولين (نموذج Bergman المصغّر)

$$
\frac{dG}{dt} = -\big(S_G + 0.01\,E + X\big)\,G + S_G\,G_b + \frac{R_a}{V}, \qquad V = 1.6\ \text{dL/kg} \times \text{الوزن}
$$

$$
\frac{dX}{dt} = -p_2\,X + p_2\,S_I\,(I - I_b), \qquad
\frac{dI}{dt} = -n\,(I - I_b) + \beta\,\max(G - G_b,\, 0)
$$

- $G$ سكر الدم (ملغ/دل)، و $X$ أثر الإنسولين، و $I$ الإنسولين.
- الإنسولين يرتفع لما يرتفع السكر فوق الصائم ($\beta$)، وهذي أبسط صورة لإفراز البنكرياس.
- الحل بطريقة أويلر بخطوة نص دقيقة، والنقاط كل دقيقة.

### المشي

$$
\frac{dE}{dt} = \frac{u - E}{\tau}, \qquad \tau = 8\ \text{دقائق وقت المشي (يرتفع)}، \quad 30\ \text{بعده (ينزل)}
$$

$u = 1$ وقت المشي بعد الأكل، و $u = 0.6$ لمشي التراويح، وصفر غير كذا. المشي يزيد فعالية الجلوكوز بـ $0.01\,E$.

### الملفات

| | $G_b$ | $S_G$ | $p_2$ | $S_I$ | $I_b$ | $n$ | $\beta$ |
|---|---|---|---|---|---|---|---|
| سليم | 90 | 0.022 | 0.035 | 8×10⁻⁴ | 8 | 0.12 | 0.13 |
| بداية سكر | 108 | 0.016 | 0.025 | 3×10⁻⁴ | 12 | 0.10 | 0.06 |
| سكري نوع ٢ | 140 | 0.012 | 0.020 | 1.5×10⁻⁴ | 14 | 0.09 | 0.035 |

مضبوطة على ٧٠ كغ بحيث قراءة الساعتين بعد ٧٥ غ جلوكوز تطلع في حدودها التشخيصية: أقل من ١٤٠، و١٤٠–١٩٩، و٢٠٠ فأكثر. القيم اللي يطلعها النموذج: **101 و161 و287**، ومثبتة في الاختبارات.

### المعايرة

من قراءات جهاز السكر بعد وجبة (صايم، ٣٠، ٦٠، ١٢٠، ١٨٠ دقيقة)، النموذج يجرب $21 \times 21$ تركيبة من مضاعفات حساسية الإنسولين وإفرازه:

$$
m_1, m_2 \in \{\, 0.25 \cdot 16^{\,i/20} : i = 0..20 \,\} \quad (\text{من } 0.25\times \text{ إلى } 4\times)
$$

مع السكر الصائم من القراءة أو من الملف، ويختار الأقل في متوسط الفرق المطلق. البحث يشمل نقطة البداية، فالنتيجة ما تكون أسوأ من المنحنى بدون معايرة أبد.

## حدود النموذج

بصراحة، هذا اللي ما يسويه:

- **ما يحسب الأدوية ولا الإنسولين المحقون.** فما يقدر يتوقع **هبوط السكر**، وهو الخطر الأهم وقت الصيام لمن ياخذ بعض أدوية السكر أو الإنسولين.
- **المعايرة ما تفصل بين حساسية الإنسولين وإفرازه.** قراءات وجبة وحدة تكفي تضبط شكل منحناك، لكن تركيبات مختلفة من الاثنين تعطي نفس المنحنى تقريبًا. عشان كذا ما نعرض المضاعفات كأرقام طبية.
- **الأكل يمثله رقمين بس:** النشويات والمؤشر السكري. الدهون والبروتين والألياف وترتيب الأكل وطريقة الطبخ تبطّئ الامتصاص، والنموذج ما يحسبها.
- **قيم المؤشر السكري للتمر من دراسات منشورة**، لكن الأصناف اللي ما لها دراسة (مثل الجالكسي) تاخذ المتوسط 55.2، وباقي الأكل تقديرات. كلها معلّمة في الصفحة.
- **الملفات الثلاث متوسطات** مضبوطة على اختبار تحمل الجلوكوز، مو قياسات لشخص معيّن. الجسم يختلف حسب النوم والتوتر والمرض والدورة وغيرها.
- **ما يحسب** السكري من النوع الأول، ولا الحمل، ولا الأطفال.
- **المشي** أثر مبسّط (زيادة فعالية الجلوكوز)، مو نموذج كامل لاستهلاك العضلات.
- **الذكاء الاصطناعي** يقترح، والنموذج يحسب: كل رقم يطلعه الذكاء الاصطناعي ينحصر في حدود معقولة، وكل اقتراح ينعاد حسابه بالنموذج وينحذف إذا ما نزّل أعلى قراءة.

## المصادر

- نموذج Bergman المصغّر: Bergman RN, Ider YZ, Bowden CR, Cobelli C. *Quantitative estimation of insulin sensitivity.* Am J Physiol. 1979;236(6):E667–77. https://doi.org/10.1152/ajpendo.1979.236.6.E667 · https://pubmed.ncbi.nlm.nih.gov/443421/
- امتصاص الأكل وحجم توزع الجلوكوز: Hovorka R, et al. *Nonlinear model predictive control of glucose concentration in subjects with type 1 diabetes.* Physiol Meas. 2004;25(4):905–20. https://doi.org/10.1088/0967-3334/25/4/010
- حدود اختبار تحمل الجلوكوز (١٤٠ و٢٠٠): الجمعية الأمريكية للسكري، معايير التشخيص. https://diabetes.org/about-diabetes/diagnosis
- المؤشر السكري للتمر (الأساس): AlGeffari MA, et al. *Glycemic indices, glycemic load and glycemic response for seventeen varieties of dates grown in Saudi Arabia.* Ann Saudi Med. 2016. https://pubmed.ncbi.nlm.nih.gov/27920411/
- أصناف إماراتية (خلاص، فرض، لولو، دباس، بومعان): Alkaabi JM, et al. *Glycemic indices of five varieties of dates in healthy and diabetic subjects.* Nutr J. 2011;10:59. https://pubmed.ncbi.nlm.nih.gov/21619670/
- البرحي: دراسة إماراتية ٢٠٠٢. https://www.researchgate.net/publication/11303354_Glycemic_index_of_3_varieties_of_dates
- تقييم خطر الصيام (المرتبط في الصفحة): حاسبة IDF-DAR. https://www.mdcalc.com/calc/10522/international-diabetes-federation-diabetes-ramadan-alliance-idf-dar-fasting-risk-assessment

## التشغيل

```
npm start
```

يشغّل `public/` على جهازك. أو `netlify dev` عشان يشتغل خادم الذكاء الاصطناعي معها. فتح `index.html` مباشرة من الملفات ما يشتغل، لأن المتصفحات تمنع الـ modules من `file://`. بدون مفتاح، الموقع يشتغل بالقاموس المحلي والاقتراحات الجاهزة.

## الاختبارات

```
npm test
```

تشتغل تلقائيًا مع كل push عن طريق GitHub Actions:

- خادم الذكاء الاصطناعي مع API وهمي.
- النموذج: ١٤٤ حالة مقارنة بقيم ثابتة (مطابقة تامة)، وقيم ١٠١ و١٦١ و٢٨٧، وإن المعايرة ما تسوء.
- الترجمة: العربي والإنجليزي نفس المفاتيح.

## النشر

على Netlify:

1. Add new site ← Import from Git ← اختر المستودع. الإعدادات تجي من `netlify.toml` (المجلد المنشور `public/`).
2. في Site configuration ← Environment variables أضف `ANTHROPIC_API_KEY` وعلّمه secret.
3. اختياري: `AI_MODEL` لتغيير النموذج (الافتراضي `claude-haiku-5-5`).

Netlify يفحص الأسرار وقت البناء: إذا قيمة المفتاح المحفوظ ظهرت في أي ملف، البناء يفشل. هذا مقصود، لا تطفيه.

## الأمان

- مفتاح الـ API في متغيرات Netlify فقط، وما يوصل للمتصفح ولا للمستودع.
- الخادم ما يقبل نص حر: المتصفح يرسل اسم مهمة (`parse` أو `suggest`) وبيانات محدودة الطول، والخادم يبني الطلب بنفسه.
- الرد يمر على فحص شكل: ما يطلع من الخادم إلا JSON بالحقول المتوقعة، والأرقام محصورة في حدودها.
- حد طلبات لكل زائر، ومهلة للاتصال، ورسائل خطأ بدون تفاصيل.
- رؤوس أمان في `netlify.toml` (Content-Security-Policy وغيرها). الصفحة ما تطلب أي شي من موقع ثاني: الخطوط والسكربتات والصور كلها من نفس الموقع، والـ CSP يمنع غير كذا.
- يُنصح بوضع حد إنفاق شهري للمفتاح من لوحة Anthropic.

## الهيكل

```
public/                     الموقع (Netlify ينشر هذا المجلد بس)
  index.html  404.html      الصفحة وصفحة الخطأ
  css/main.css  css/fonts.css   التنسيق، وتعريف كل الخطوط
  js/model.js               النموذج (بدون DOM، تستخدمه الصفحة والاختبارات)
  js/*.js                   باقي الواجهة، و main.js نقطة البداية
  og.png  icons/            صورة معاينة الرابط والأيقونات
  fonts/  brand/            الخطوط ولوحة الهوية
netlify/functions/ai.mjs    خادم الذكاء الاصطناعي (يحفظ المفتاح)
netlify.toml                إعدادات النشر ورؤوس الأمان
tests/                      اختبارات الخادم والنموذج والترجمة
docs/screens/               صور هذا الملف
```

## الرخصة

**الكود** تحت رخصة MIT، شوف [LICENSE](LICENSE).

**مستثنى من الرخصة:** الخطوط في `public/fonts/`:

- **الخط السعودي (SaudiWeb Bold)** و**حرف النسيب (Alnaseeb)** من وزارة الثقافة السعودية، مجانية من منصة الخطوط: https://engage.moc.gov.sa/fonts. حقوقها للوزارة، والمنصة ما تنشر نص رخصة، فما تنتقل مع رخصة الكود. لو بتستخدمها في مشروعك، حمّلها من المنصة نفسها.
- **IBM Plex Sans Arabic** و**Readex Pro** محفوظة في المستودع (أجزاء woff2 بنفس اللي يقدمه Google Fonts) تحت رخصة SIL Open Font License 1.1، ونص الرخصة جنبها: `public/fonts/OFL-IBMPlexSansArabic.txt` و`public/fonts/OFL-ReadexPro.txt`.

## English summary

Manhana is an educational blood-sugar simulator for Saudi users. You type or say a meal in Saudi dialect (or English); the page draws the expected glucose curve for four hours, shows "what if" changes, ranks swaps and tips (AI proposals are re-simulated and dropped if they do not lower the peak), calibrates to your meter readings, and has a 24-hour Ramadan mode.

The model is a two-compartment gut absorption model (Hovorka et al. 2004) feeding the Bergman minimal model with glucose-driven insulin secretion; equations, parameters and sources are above. It is **not a medical device**: it does not include medicines or insulin, does not model hypoglycaemia, and one meal of readings cannot separate insulin sensitivity from secretion.

Plain HTML, CSS and ES modules (no build step), a Netlify function for the AI, `npm test` with Node's test runner, no third-party requests. Code under MIT. The Saudi Ministry of Culture fonts (SaudiWeb, Alnaseeb) are excluded: they are free from the Ministry's font platform, which publishes no licence text. IBM Plex Sans Arabic and Readex Pro are under the SIL OFL 1.1 (texts in `public/fonts/`).
