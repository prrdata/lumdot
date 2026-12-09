import { Article, RegionalEvent } from '../types/news';

export const FALLBACK_ARTICLES: Article[] = [
  {
    id: '1',
    source_url: 'https://www.wamda.com',
    source_name: 'Wamda',
    image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    region: 'Middle East',
    category: 'AI Infra',
    published_at: '2026-12-09T10:30:00Z',
    translations: {
      en: {
        headline: 'Abu Dhabi Expands Sovereign AI Compute Clusters Across Stargate & Khazna Campuses',
        brief_p1:
          'Abu Dhabi technology leaders unveiled a multi-gigawatt expansion of liquid-cooled AI data centers designed to host next-generation foundation models locally. The new capacity pairs renewable baseload power with high-density GPU fabrics.',
        brief_p2:
          'Regional enterprises, sovereign funds, and global model labs gain low-latency inference corridors linking MENA to Europe and South Asia while keeping sensitive training datasets under UAE data residency.',
        more: {
          technical: 'Deploys direct-to-chip liquid cooling and 800G optical interconnects for cluster scaling.',
          business: 'Lowers inference unit economics for Gulf banks, logistics, and telecom operators.',
          mena_impact: 'Cements Abu Dhabi as a primary sovereign compute hub between East and West.',
        },
      },
      ar: {
        headline: 'أبوظبي توسّع مجمّعات الحوسبة السيادية للذكاء الاصطناعي في مراكز بيانات متطورة',
        brief_p1:
          'أعلن قادة التكنولوجيا في أبوظبي عن توسعة متعددة الجيجاواط لمراكز بيانات الذكاء الاصطناعي المبرّدة بالسوائل لاستضافة النماذج التأسيسية محلياً، مع ربطها بمصادر طاقة نظيفة عالية الكفاءة.',
        brief_p2:
          'تمنح هذه السعة الجديدة المؤسسات الإقليمية ومختبرات النماذج العالمية ممرات استدلال منخفضة الكمون تربط الشرق الأوسط بأوروبا وجنوب آسيا مع ضمان سيادة البيانات داخل الإمارات.',
        more: {
          technical: 'تعتمد التبريد المباشر بالمعالجات وربطاً بصرياً بسرعة 800 جيجابت لتوسيع العناقيد.',
          business: 'تخفض تكلفة الاستدلال التشغيلي للبنوك وشركات الاتصالات والخدمات اللوجستية في الخليج.',
          mena_impact: 'ترسّخ مكانة أبوظبي كمركز حوسبة سيادي رئيسي يربط الشرق بالغرب.',
        },
      },
      fr: {
        headline: 'Abou Dabi étend ses clusters de calcul IA souverains avec refroidissement liquide',
        brief_p1:
          'Les leaders technologiques d’Abou Dabi ont dévoilé une extension multi-gigawatts de centres de données IA conçus pour héberger localement les modèles de fondation de nouvelle génération.',
        brief_p2:
          'Les entreprises régionales et les laboratoires mondiaux bénéficient d’une latence réduite entre la région MENA, l’Europe et l’Asie du Sud tout en garantissant la résidence des données aux Émirats.',
        more: {
          technical: 'Déploie un refroidissement liquide direct sur puce et des interconnexions optiques 800G.',
          business: 'Réduit le coût unitaire d’inférence pour les banques et opérateurs télécoms du Golfe.',
          mena_impact: 'Confirme Abou Dabi comme pôle majeur de calcul souverain entre l’Est et l’Ouest.',
        },
      },
      hi: {
        headline: 'अबू धाबी ने लिक्विड-कूल्ड सॉवरेन AI कंप्यूट क्लस्टर्स का बड़ा विस्तार किया',
        brief_p1:
          'अबू धाबी के टेक नेतृत्व ने अगली पीढ़ी के फाउंडेशन मॉडल्स को स्थानीय स्तर पर होस्ट करने के लिए मल्टी-गीगावाट लिक्विड-कूल्ड AI डेटा सेंटर्स के विस्तार की घोषणा की है।',
        brief_p2:
          'इससे क्षेत्रीय उद्यमों और वैश्विक AI लैब्स को UAE डेटा रेजिडेंसी के भीतर रहते हुए MENA, यूरोप और दक्षिण एशिया के बीच कम-लेटेंसी इंफरेंस क्षमता मिलेगी।',
        more: {
          technical: 'डायरेक्ट-टू-चिप लिक्विड कूलिंग और 800G ऑप्टिकल इंटरकनेक्ट का उपयोग।',
          business: 'खाड़ी क्षेत्र के बैंकों और टेलीकॉम कंपनियों के लिए इंफरेंस लागत में कमी।',
          mena_impact: 'अबू धाबी को पूर्व और पश्चिम के बीच प्रमुख सॉवरेन AI हब बनाता है।',
        },
      },
    },
  },
  {
    id: '2',
    source_url: 'https://techcrunch.com/category/artificial-intelligence/',
    source_name: 'TechCrunch AI',
    image_url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    region: 'Global',
    category: 'Foundation Models',
    published_at: '2026-12-09T09:15:00Z',
    translations: {
      en: {
        headline: 'Reasoning Models Shift Enterprise Spend From Prompt Wrappers to Agentic Verification',
        brief_p1:
          'Enterprise software teams are retiring brittle single-turn prompt chains in favor of test-time reasoning models that verify code, SQL, and financial outputs before returning answers.',
        brief_p2:
          'Benchmarks across Fortune 500 pilots show automated critic loops cut silent hallucinations by more than half, though latency budgets require careful model tiering.',
        more: {
          technical: 'Combines fast router models with structured verifier passes at inference time.',
          business: 'Shifts AI SaaS pricing toward outcome-verified workflows rather than raw token volume.',
          mena_impact: 'Accelerates compliance-ready AI adoption across regulated Gulf banking and energy sectors.',
        },
      },
      ar: {
        headline: 'نماذج الاستدلال تحوّل إنفاق المؤسسات نحو التحقق الذاتي للوكلاء الأذكياء',
        brief_p1:
          'تستغني فرق البرمجيات في المؤسسات عن سلاسل الأوامر الهشة لصالح نماذج استدلال تتحقق من الأكواد والاستعلامات والنتائج المالية قبل تسليم الإجابة النهائية.',
        brief_p2:
          'تُظهر الاختبارات في كبرى الشركات أن حلقات المراجعة الآلية تقلص الهلوسة بأكثر من النصف، مما يتطلب موازنة ذكية بين الدقة وزمن الاستجابة.',
        more: {
          technical: 'تجمع بين نماذج توجيه سريعة ومرحلة تدقيق مهيكلة أثناء وقت الاستدلال.',
          business: 'تنقل تسعير برمجيات الذكاء الاصطناعي نحو النتائج الموثقة بدلاً من عدد الرموز.',
          mena_impact: 'تسرّع اعتماد الذكاء الاصطناعي الموثوق في قطاعات البنوك والطاقة المنظمة بالخليج.',
        },
      },
      fr: {
        headline: 'Les modèles de raisonnement déplacent les budgets vers la vérification agentique',
        brief_p1:
          'Les équipes d’entreprise abandonnent les chaînes de prompts fragiles au profit de modèles capables de vérifier code, requêtes SQL et calculs financiers avant réponse.',
        brief_p2:
          'Les pilotes montrent que les boucles critiques automatisées réduisent de moitié les hallucinations silencieuses, au prix d’un routage attentif de la latence.',
        more: {
          technical: 'Associe routeurs rapides et passes de vérification structurées à l’inférence.',
          business: 'Oriente la tarification SaaS IA vers des résultats vérifiés plutôt que les jetons.',
          mena_impact: 'Accélère l’adoption conforme dans la banque et l’énergie réglementées du Golfe.',
        },
      },
      hi: {
        headline: 'एंटरप्राइज AI खर्च अब प्रॉम्प्ट रैपर्स से एजेंटिक वेरिफिकेशन की ओर बढ़ रहा है',
        brief_p1:
          'एंटरप्राइज सॉफ्टवेयर टीमें अब साधारण प्रॉम्प्ट चेन की जगह ऐसे रीजनिंग मॉडल्स अपना रही हैं जो उत्तर देने से पहले कोड, SQL और वित्तीय डेटा को स्वतः सत्यापित करते हैं।',
        brief_p2:
          'पायलट परीक्षणों से पता चला है कि स्वचालित क्रिटिक लूप भ्रम (hallucinations) को आधे से अधिक कम करते हैं, हालांकि लेटेंसी प्रबंधन के लिए स्मार्ट मॉडल टियरिंग जरूरी है।',
        more: {
          technical: 'इंफरेंस के समय तेज़ राउटर मॉडल और स्ट्रक्चर्ड वेरिफायर पास का संयोजन।',
          business: 'AI SaaS कीमतें अब रॉ टोकन के बजाय सत्यापित परिणामों पर आधारित हो रही हैं।',
          mena_impact: 'खाड़ी के विनियमित बैंकिंग और ऊर्जा क्षेत्रों में सुरक्षित AI को गति देता है।',
        },
      },
    },
  },
  {
    id: '3',
    source_url: 'https://www.technologyreview.com',
    source_name: 'MIT Tech Review',
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    region: 'Middle East',
    category: 'Policy',
    published_at: '2026-12-09T07:45:00Z',
    translations: {
      en: {
        headline: 'Riyadh & Dubai Align Cross-Border AI Safety Frameworks for Multilingual Models',
        brief_p1:
          'Digital regulators in Riyadh and Dubai have published interoperable evaluation benchmarks for Arabic-first and multilingual AI systems deployed in public services.',
        brief_p2:
          'The shared framework tests dialectal accuracy, cultural grounding, and PII redaction, enabling startups certified in one hub to scale across GCC ministries faster.',
        more: {
          technical: 'Standardizes red-teaming suites for Modern Standard Arabic and Gulf dialects.',
          business: 'Cuts duplicate compliance audits for regional AI vendors expanding across borders.',
          mena_impact: 'Creates a unified GCC trust baseline for public-sector AI procurement.',
        },
      },
      ar: {
        headline: 'الرياض ودبي توحّدان أطر سلامة الذكاء الاصطناعي للنماذج متعددة اللغات',
        brief_p1:
          'أصدرت الجهات التنظيمية الرقمية في الرياض ودبي معايير تقييم متوافقة لأنظمة الذكاء الاصطناعي العربية ومتعددة اللغات المستخدمة في الخدمات الحكومية.',
        brief_p2:
          'يختبر الإطار المشترك دقة اللهجات والمواءمة الثقافية وحماية البيانات الشخصية، مما يتيح للشركات الناشئة التوسع بسلاسة عبر أسواق مجلس التعاون الخليجي.',
        more: {
          technical: 'يوحّد اختبارات الأمان اللغوي للفصحى واللهجات الخليجية.',
          business: 'يقلص تكاليف الامتثال المكررة لشركات الذكاء الاصطناعي العابرة للحدود.',
          mena_impact: 'يؤسس معيار ثقة خليجياً موحداً لمشتريات الذكاء الاصطناعي الحكومية.',
        },
      },
      fr: {
        headline: 'Riyad et Dubaï harmonisent leurs cadres de sécurité IA multilingues',
        brief_p1:
          'Les régulateurs numériques de Riyad et Dubaï ont publié des référentiels d’évaluation interopérables pour les systèmes IA arabophones déployés dans les services publics.',
        brief_p2:
          'Le cadre commun évalue la maîtrise des dialectes et l’anonymisation des données personnelles, accélérant l’expansion des startups à travers le CCG.',
        more: {
          technical: 'Standardise les tests de robustesse pour l’arabe standard et les dialectes du Golfe.',
          business: 'Réduit les audits de conformité redondants pour les éditeurs IA régionaux.',
          mena_impact: 'Établit une base de confiance unifiée pour la commande publique IA du CCG.',
        },
      },
      hi: {
        headline: 'रियाद और दुबई ने बहुभाषी AI सुरक्षा मानकों को एकीकृत किया',
        brief_p1:
          'रियाद और दुबई के डिजिटल नियामकों ने सार्वजनिक सेवाओं में उपयोग होने वाले अरबी और बहुभाषी AI सिस्टम के लिए साझा मूल्यांकन मानक जारी किए हैं।',
        brief_p2:
          'यह ढांचा बोली की सटीकता और डेटा गोपनीयता की जांच करता है, जिससे एक हब में प्रमाणित स्टार्टअप्स पूरे GCC में तेजी से विस्तार कर सकें।',
        more: {
          technical: 'आधुनिक मानक अरबी और खाड़ी बोलियों के लिए मानकीकृत रेड-टीमिंग परीक्षण।',
          business: 'क्षेत्रीय AI विक्रेताओं के लिए दोहरे अनुपालन ऑडिट की लागत घटाता है।',
          mena_impact: 'सरकारी AI खरीद के लिए एकीकृत GCC विश्वास मानक तैयार करता है।',
        },
      },
    },
  },
];

export const FALLBACK_EVENTS: RegionalEvent[] = [
  {
    id: 'evt-1',
    title: 'Abu Dhabi Global AI Summit',
    title_ar: 'قمة أبوظبي العالمية للذكاء الاصطناعي',
    city: 'Abu Dhabi',
    country: 'UAE',
    venue: 'ADNEC Centre',
    start_date: '2026-12-16',
    end_date: '2026-12-18',
    category: 'Sovereign AI',
    registration_url: 'https://www.adnec.ae',
    is_featured: true,
  },
  {
    id: 'evt-2',
    title: 'LEAP AI & DeepTech Forum',
    title_ar: 'منتدى ليب للذكاء الاصطناعي والتقنية العميقة',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    venue: 'Riyadh Front Exhibition',
    start_date: '2027-01-12',
    end_date: '2027-01-15',
    category: 'Enterprise AI',
    registration_url: 'https://onegiantleap.com',
    is_featured: true,
  },
  {
    id: 'evt-3',
    title: 'Dubai AI & Web3 Engineering Week',
    title_ar: 'أسبوع دبي لهندسة الذكاء الاصطناعي',
    city: 'Dubai',
    country: 'UAE',
    venue: 'Museum of the Future & DIFC',
    start_date: '2027-01-25',
    end_date: '2027-01-28',
    category: 'Developer Summit',
    registration_url: 'https://www.dubaifuture.ae',
    is_featured: false,
  },
  {
    id: 'evt-4',
    title: 'Doha Arabic LLM Symposium',
    title_ar: 'ندوة الدوحة للنماذج اللغوية العربية',
    city: 'Doha',
    country: 'Qatar',
    venue: 'QNCC',
    start_date: '2027-02-04',
    end_date: '2027-02-05',
    category: 'Research',
    registration_url: 'https://www.qncc.qa',
    is_featured: false,
  },
];
