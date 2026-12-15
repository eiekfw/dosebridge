import {
  AlertCategory,
  AlertSeverity,
  FoodRequirement,
  MedicationFrequency,
  SupportedLanguage,
} from "./types";

export interface DrugProfile {
  canonicalName: string;
  aliases: string[];
  activeIngredients: string[];
  drugClass: string;
  defaultFood: FoodRequirement;
  defaultFrequency: MedicationFrequency;
  isOTC?: boolean;
  purpose: Record<SupportedLanguage, string>;
  howToTake: Record<SupportedLanguage, string>;
  watchFor: Record<SupportedLanguage, string>;
}

export interface ClinicalInteractionRule {
  id: string;
  ingredientA: string; // lowercase canonical active ingredient or lifestyle factor (e.g. "grapefruit", "alcohol")
  ingredientB: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  titleI18n?: Record<SupportedLanguage, string>;
  mechanism: string;
  minSeparationHours?: number;
  citationLabel: string;
  plainSummary: Record<SupportedLanguage, string>;
  actionableStep: Record<SupportedLanguage, string>;
}

export const DRUG_PROFILES: Record<string, DrugProfile> = {
  warfarin: {
    canonicalName: "Warfarin",
    aliases: ["warfarin", "coumadin", "jantoven", "warfarin sodium"],
    activeIngredients: ["warfarin"],
    drugClass: "Vitamin K Antagonist (Blood Thinner)",
    defaultFood: "any",
    defaultFrequency: "once-daily-evening",
    purpose: {
      en: "Prevents dangerous blood clots in veins, lungs, or heart valves.",
      "zh-TW": "抗凝血劑（薄血藥），預防血管、肺部或心臟形成危險血栓。",
      es: "Anticoagulante que previene coágulos sanguíneos peligrosos.",
    },
    howToTake: {
      en: "Take at the same time every day (often early evening). Keep daily vitamin K greens consistent.",
      "zh-TW": "每天固定時間服用（常於傍晚）。深綠色蔬菜攝取量請保持穩定，勿忽多忽少。",
      es: "Tómelo a la misma hora cada día y mantenga constante el consumo de verduras verdes.",
    },
    watchFor: {
      en: "Unusual bruising, pink/dark urine, black stools, or bleeding gums that will not stop.",
      "zh-TW": "異常瘀青、血尿、黑便、牙齦或流鼻血不止，請立刻聯繫醫師。",
      es: "Moretones inusuales, orina oscura, heces negras o sangrado persistente.",
    },
  },
  ibuprofen: {
    canonicalName: "Ibuprofen",
    aliases: ["ibuprofen", "advil", "motrin", "nuprin", "brufen"],
    activeIngredients: ["ibuprofen"],
    drugClass: "NSAID Pain Reliever",
    defaultFood: "with-food",
    defaultFrequency: "as-needed",
    isOTC: true,
    purpose: {
      en: "Over-the-counter pain, swelling, and fever reliever (NSAID).",
      "zh-TW": "非類固醇消炎止痛藥（NSAID），用於緩解疼痛、發炎或發燒。",
      es: "Analgésico antiinflamatorio de venta libre (AINE) para dolor o fiebre.",
    },
    howToTake: {
      en: "Take with food or milk to protect the stomach lining.",
      "zh-TW": "建議飯後或搭配食物服用，減少胃部刺激。",
      es: "Tómelo con comida o leche para proteger el estómago.",
    },
    watchFor: {
      en: "Stomach pain, heartburn, dark stools, or ankle swelling.",
      "zh-TW": "胃痛、胃灼熱、黑便或腳踝水腫。",
      es: "Dolor estomacal, acidez, heces oscuras o hinchazón en tobillos.",
    },
  },
  levothyroxine: {
    canonicalName: "Levothyroxine",
    aliases: ["levothyroxine", "synthroid", "levoxyl", "tirosint", "eltroxin"],
    activeIngredients: ["levothyroxine"],
    drugClass: "Thyroid Hormone Replacement",
    defaultFood: "empty-stomach",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: "Replaces thyroid hormone to regulate energy, heart rate, and metabolism.",
      "zh-TW": "甲狀腺素補充劑，維持正常新陳代謝、體力與心律。",
      es: "Reemplaza la hormona tiroidea para regular energía y metabolismo.",
    },
    howToTake: {
      en: "Take first thing in the morning on an empty stomach with plain water, 30–60 minutes before breakfast. Keep 4 hours away from calcium or iron.",
      "zh-TW": "清晨空腹配白開水服用，至少等 30–60 分鐘再吃早餐；務必與鈣片或鐵劑間隔 4 小時以上。",
      es: "Tómelo en ayunas con agua 30–60 minutos antes del desayuno, separado 4 horas del calcio o hierro.",
    },
    watchFor: {
      en: "Racing heartbeat, tremors, unexplained sweating, or persistent fatigue.",
      "zh-TW": "心悸、手抖、異常冒汗，或長期疲倦未改善。",
      es: "Palpitaciones, temblores, sudoración excesiva o fatiga persistente.",
    },
  },
  calcium: {
    canonicalName: "Calcium Carbonate",
    aliases: ["calcium", "calcium carbonate", "caltrate", "tums", "citracal", "calcium citrate", "calcium + vitamin d"],
    activeIngredients: ["calcium"],
    drugClass: "Mineral Supplement / Bone Health",
    defaultFood: "with-food",
    defaultFrequency: "once-daily-morning",
    isOTC: true,
    purpose: {
      en: "Supports bone strength and helps prevent osteoporosis fractures.",
      "zh-TW": "補充鈣質，維持骨密度並預防骨質疏鬆骨折。",
      es: "Fortalece los huesos y ayuda a prevenir la osteoporosis.",
    },
    howToTake: {
      en: "Calcium carbonate absorbs best with a meal. Separate from thyroid meds and certain antibiotics by 4+ hours.",
      "zh-TW": "碳酸鈣隨餐服用吸收最佳；請與甲狀腺藥及部分抗生素錯開 4 小時以上。",
      es: "El carbonato de calcio se absorbe mejor con comida; sepárelo 4 horas de la tiroides o antibióticos.",
    },
    watchFor: {
      en: "Constipation or bloating; drink adequate water.",
      "zh-TW": "輕微便秘或腹脹，可多補充水分。",
      es: "Estreñimiento o distensión abdominal; beba suficiente agua.",
    },
  },
  lisinopril: {
    canonicalName: "Lisinopril",
    aliases: ["lisinopril", "prinivil", "zestril"],
    activeIngredients: ["lisinopril"],
    drugClass: "ACE Inhibitor (Blood Pressure)",
    defaultFood: "any",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: "Lowers blood pressure and protects heart and kidney function.",
      "zh-TW": "降血壓藥物（ACE 抑制劑），保護心臟與腎臟功能。",
      es: "Reduce la presión arterial y protege el corazón y los riñones.",
    },
    howToTake: {
      en: "Take once daily at the same time with or without food.",
      "zh-TW": "每日固定時間服用一次，飯前飯後皆可。",
      es: "Tómelo una vez al día a la misma hora, con o sin comida.",
    },
    watchFor: {
      en: "Persistent dry cough, dizziness when standing up, or swelling of lips/face (urgent).",
      "zh-TW": "持續乾咳、起身頭暈，若出現嘴唇或臉部腫脹請立刻就醫。",
      es: "Tos seca persistente, mareo al ponerse de pie o hinchazón facial (urgente).",
    },
  },
  metformin: {
    canonicalName: "Metformin",
    aliases: ["metformin", "glucophage", "glumetza", "fortamet", "metformin hcl"],
    activeIngredients: ["metformin"],
    drugClass: "Biguanide (Blood Sugar)",
    defaultFood: "with-food",
    defaultFrequency: "twice-daily",
    purpose: {
      en: "Helps control blood sugar levels in type 2 diabetes.",
      "zh-TW": "第二型糖尿病第一線控糖藥物，協助穩定血糖。",
      es: "Controla el nivel de azúcar en sangre en la diabetes tipo 2.",
    },
    howToTake: {
      en: "Always take with meals to prevent nausea or stomach upset.",
      "zh-TW": "請務必隨餐或飯後立刻服用，可大幅減少噁心與腸胃不適。",
      es: "Tómelo siempre con las comidas para evitar malestar estomacal.",
    },
    watchFor: {
      en: "Unusual muscle pain, extreme fatigue, rapid breathing, or dizziness.",
      "zh-TW": "異常肌肉痠痛、極度倦怠、呼吸急促或低血糖頭暈。",
      es: "Dolor muscular inusual, fatiga extrema o mareos por baja glucosa.",
    },
  },
  ciprofloxacin: {
    canonicalName: "Ciprofloxacin",
    aliases: ["ciprofloxacin", "cipro", "ciprofloxacin hcl"],
    activeIngredients: ["ciprofloxacin"],
    drugClass: "Fluoroquinolone Antibiotic",
    defaultFood: "any",
    defaultFrequency: "twice-daily",
    purpose: {
      en: "Prescription antibiotic used to treat bacterial infections.",
      "zh-TW": "處方抗生素（喹諾酮類），用於治療細菌感染。",
      es: "Antibiótico recetado para tratar infecciones bacterianas.",
    },
    howToTake: {
      en: "Take every 12 hours with plenty of water. Keep at least 2 hours before or 6 hours after magnesium, calcium, iron, or dairy alone.",
      "zh-TW": "每 12 小時搭配足量白開水服用。與鎂、鈣、鐵補充劑或制酸劑需間隔至少 2 小時（補品在後）或 6 小時（補品在前）。",
      es: "Tómelo cada 12 horas con agua; sepárelo 2–6 horas de magnesio, calcio o antiácidos.",
    },
    watchFor: {
      en: "Ankle/Achilles tendon pain, sudden blood sugar swings, or tingling in hands/feet.",
      "zh-TW": "腳踝或阿基里斯腱疼痛、血糖劇烈波動、手腳刺痛麻木，請立刻告知醫師。",
      es: "Dolor de tendón (tobillo), cambios bruscos de azúcar o entumecimiento.",
    },
  },
  simvastatin: {
    canonicalName: "Simvastatin",
    aliases: ["simvastatin", "zocor"],
    activeIngredients: ["simvastatin"],
    drugClass: "Statin (Cholesterol)",
    defaultFood: "bedtime",
    defaultFrequency: "once-daily-bedtime",
    purpose: {
      en: "Lowers LDL cholesterol to reduce heart attack and stroke risk.",
      "zh-TW": "降血脂藥物（史他汀類），降低心肌梗塞與中風風險。",
      es: "Reduce el colesterol LDL para prevenir infartos y derrames cerebrales.",
    },
    howToTake: {
      en: "Take in the evening or at bedtime when the liver makes the most cholesterol. Avoid grapefruit juice.",
      "zh-TW": "睡前或晚間服用效果最佳（肝臟夜間合成膽固醇較活躍），服藥期間請避免葡萄柚汁。",
      es: "Tómelo por la noche o al acostarse; evite completamente el jugo de toronja.",
    },
    watchFor: {
      en: "Unexplained muscle soreness, weakness, or dark tea-colored urine.",
      "zh-TW": "不明原因肌肉痠痛無力或茶色深尿。",
      es: "Dolor o debilidad muscular inexplicable u orina color té oscuro.",
    },
  },
  magnesium: {
    canonicalName: "Magnesium Oxide",
    aliases: ["magnesium", "magnesium oxide", "magnesium citrate", "magnesium glycinate", "milk of magnesia"],
    activeIngredients: ["magnesium"],
    drugClass: "Mineral Supplement / Antacid",
    defaultFood: "with-food",
    defaultFrequency: "once-daily-morning",
    isOTC: true,
    purpose: {
      en: "Supplement for muscle/nerve support or gentle digestive relief.",
      "zh-TW": "鎂補充劑，協助肌肉神經放鬆或緩解輕微便秘／胃酸。",
      es: "Suplemento mineral para músculos, nervios o digestión.",
    },
    howToTake: {
      en: "Take with a meal, spaced well away from antibiotics like ciprofloxacin.",
      "zh-TW": "隨餐服用，並務必與抗生素（如 Ciprofloxacin）錯開數小時。",
      es: "Tómelo con comida, bien separado de antibióticos como ciprofloxacino.",
    },
    watchFor: {
      en: "Loose stools or stomach cramping.",
      "zh-TW": "腹瀉或輕微腹部絞痛。",
      es: "Diarrea leve o cólicos abdominales.",
    },
  },
  sertraline: {
    canonicalName: "Sertraline",
    aliases: ["sertraline", "zoloft", "sertraline hcl"],
    activeIngredients: ["sertraline"],
    drugClass: "SSRI Antidepressant",
    defaultFood: "with-food",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: "Supports mood balance and reduces anxiety or depression symptoms.",
      "zh-TW": "血清素調節藥物（SSRI），用於穩定情緒與緩解焦慮或憂鬱。",
      es: "Medicamento ISRS que ayuda a equilibrar el ánimo y reducir la ansiedad.",
    },
    howToTake: {
      en: "Take once daily at the same time (morning with breakfast often avoids sleep disruption).",
      "zh-TW": "每日固定時間服用（早晨隨餐服用通常較不影響夜間睡眠）。",
      es: "Tómelo una vez al día a la misma hora, preferiblemente en el desayuno.",
    },
    watchFor: {
      en: "Agitation, sweating, rapid heartbeat, confusion, or muscle twitching if combined with cough medicines.",
      "zh-TW": "若併用含止咳成分藥品出現躁動、盜汗、心跳加快或肌肉抽動，請立即就醫。",
      es: "Agitación, sudoración, latidos rápidos o temblores al combinarse con jarabes para la tos.",
    },
  },
  dextromethorphan: {
    canonicalName: "Dextromethorphan (Cough Syrup)",
    aliases: ["dextromethorphan", "robitussin dm", "delsym", "mucinex dm", "cough syrup", "dxm"],
    activeIngredients: ["dextromethorphan"],
    drugClass: "OTC Cough Suppressant",
    defaultFood: "any",
    defaultFrequency: "as-needed",
    isOTC: true,
    purpose: {
      en: "Over-the-counter dry cough suppressant found in many cold syrups.",
      "zh-TW": "常見於市售感冒止咳糖漿的鎮咳成分（右美沙芬）。",
      es: "Supresor de la tos de venta libre presente en muchos jarabes.",
    },
    howToTake: {
      en: "Use the included dosing cup. Always check for antidepressant interactions first.",
      "zh-TW": "請使用附贈量杯量取，服用前務必確認是否與身心科藥物衝突。",
      es: "Use el vasito medidor y verifique interacciones con antidepresivos antes de tomarlo.",
    },
    watchFor: {
      en: "Drowsiness, dizziness, confusion, or racing heart.",
      "zh-TW": "嗜睡、頭暈、意識混亂或心跳過快。",
      es: "Somnolencia, mareos, confusión o taquicardia.",
    },
  },
  acetaminophen: {
    canonicalName: "Acetaminophen",
    aliases: ["acetaminophen", "tylenol", "paracetamol", "panadol", "apap"],
    activeIngredients: ["acetaminophen"],
    drugClass: "Analgesic / Antipyretic",
    defaultFood: "any",
    defaultFrequency: "twice-daily",
    isOTC: true,
    purpose: {
      en: "Relieves pain and fever without irritating the stomach.",
      "zh-TW": "止痛退燒藥（乙醯胺酚），較不傷胃，但須留意每日總劑量上限。",
      es: "Alivia el dolor y la fiebre; vigile el límite diario para proteger el hígado.",
    },
    howToTake: {
      en: "Never exceed 3,000–4,000 mg total per day across ALL medicines (including cold/migraine combos).",
      "zh-TW": "所有含此成分的藥品加總（含複方感冒／偏頭痛藥）每日切勿超過 3,000–4,000 mg。",
      es: "No supere 3,000–4,000 mg al día sumando todos los medicamentos combinados.",
    },
    watchFor: {
      en: "Nausea, upper-right abdominal pain, or yellowing skin/eyes (signs of liver stress).",
      "zh-TW": "噁心、右上腹痛或皮膚眼白發黃（肝臟過載警訊）。",
      es: "Náuseas, dolor abdominal superior derecho o coloración amarillenta.",
    },
  },
  excedrin: {
    canonicalName: "Excedrin Extra Strength",
    aliases: ["excedrin", "excedrin extra strength", "excedrin migraine"],
    activeIngredients: ["acetaminophen", "aspirin", "caffeine"],
    drugClass: "Combination OTC Pain Reliever (Acetaminophen + Aspirin + Caffeine)",
    defaultFood: "with-food",
    defaultFrequency: "as-needed",
    isOTC: true,
    purpose: {
      en: "Combination headache/migraine tablet containing THREE active drugs: Acetaminophen 250mg + Aspirin 250mg + Caffeine 65mg.",
      "zh-TW": "複方止痛藥，內含三種有效成分：乙醯胺酚 250mg ＋ 阿斯匹靈 250mg ＋ 咖啡因 65mg。",
      es: "Analgésico combinado con tres ingredientes activos: acetaminofén, aspirina y cafeína.",
    },
    howToTake: {
      en: "Take with food and water. Count its acetaminophen toward your daily liver safety limit.",
      "zh-TW": "飯後配水服用，並務必將內含的乙醯胺酚計入每日總量，避免與其他止痛藥重複。",
      es: "Tómelo con comida y sume su acetaminofén al total diario.",
    },
    watchFor: {
      en: "Stomach upset, jitteriness, or accidental double-dosing of acetaminophen.",
      "zh-TW": "胃部不適、心悸失眠，以及與其他止痛藥重複攝取乙醯胺酚導致傷肝。",
      es: "Malestar estomacal, nerviosismo o sobredosis accidental de acetaminofén.",
    },
  },
  aspirin: {
    canonicalName: "Aspirin",
    aliases: ["aspirin", "bayer", "ecotrin", "low-dose aspirin", "baby aspirin"],
    activeIngredients: ["aspirin"],
    drugClass: "Antiplatelet / NSAID",
    defaultFood: "with-food",
    defaultFrequency: "once-daily-morning",
    isOTC: true,
    purpose: {
      en: "Prevents blood clots (low dose) or relieves pain and inflammation.",
      "zh-TW": "低劑量用於預防血栓，高劑量用於止痛消炎。",
      es: "Previene coágulos (dosis baja) o alivia dolor e inflamación.",
    },
    howToTake: {
      en: "Take with food and a full glass of water.",
      "zh-TW": "建議飯後搭配一杯開水服用。",
      es: "Tómelo con comida y un vaso lleno de agua.",
    },
    watchFor: {
      en: "Easy bruising, ringing in ears, or stomach pain.",
      "zh-TW": "容易瘀青、耳鳴或胃部疼痛。",
      es: "Moretones fáciles, zumbido en los oídos o dolor de estómago.",
    },
  },
  omeprazole: {
    canonicalName: "Omeprazole",
    aliases: ["omeprazole", "prilosec"],
    activeIngredients: ["omeprazole"],
    drugClass: "Proton Pump Inhibitor (Acid Reflux)",
    defaultFood: "empty-stomach",
    defaultFrequency: "once-daily-morning",
    isOTC: true,
    purpose: {
      en: "Reduces stomach acid to treat heartburn, GERD, or ulcers.",
      "zh-TW": "胃酸抑制劑（PPI），治療胃食道逆流與胃潰瘍。",
      es: "Reduce el ácido estomacal para aliviar el reflujo o úlceras.",
    },
    howToTake: {
      en: "Take 30–60 minutes before breakfast. Do not crush delayed-release capsules.",
      "zh-TW": "早餐前 30–60 分鐘空腹整顆吞服，切勿咬碎或磨粉。",
      es: "Tómelo 30–60 minutos antes del desayuno sin triturar la cápsula.",
    },
    watchFor: {
      en: "Long-term use may lower magnesium or vitamin B12.",
      "zh-TW": "長期服用可能影響鎂或維生素 B12 吸收，定期追蹤即可。",
      es: "El uso prolongado puede reducir magnesio o vitamina B12.",
    },
  },
  clopidogrel: {
    canonicalName: "Clopidogrel",
    aliases: ["clopidogrel", "plavix"],
    activeIngredients: ["clopidogrel"],
    drugClass: "Antiplatelet (Blood Thinner)",
    defaultFood: "any",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: "Keeps platelets from clumping after stents, heart attack, or stroke.",
      "zh-TW": "抗血小板藥物，預防心臟支架術後或中風後血栓形成。",
      es: "Evita coágulos tras stents cardíacos, infarto o derrame.",
    },
    howToTake: {
      en: "Take once daily at the same time every day. Never stop abruptly without cardiology approval.",
      "zh-TW": "每日固定時間服用一次；未經心臟科醫師同意切勿自行停藥。",
      es: "Tómelo una vez al día; nunca lo suspenda sin aprobación médica.",
    },
    watchFor: {
      en: "Unusual bleeding, dark stools, or purple skin spots.",
      "zh-TW": "異常出血、黑便或皮膚紫斑。",
      es: "Sangrado inusual, heces oscuras o manchas moradas en la piel.",
    },
  },
  atorvastatin: {
    canonicalName: "Atorvastatin",
    aliases: ["atorvastatin", "lipitor"],
    activeIngredients: ["atorvastatin"],
    drugClass: "Statin (Cholesterol)",
    defaultFood: "any",
    defaultFrequency: "once-daily-evening",
    purpose: {
      en: "Lowers cholesterol and protects cardiovascular health.",
      "zh-TW": "降血脂藥物（史他汀類），保護心血管健康。",
      es: "Reduce el colesterol y protege el sistema cardiovascular.",
    },
    howToTake: {
      en: "Can be taken any time of day consistently; limit large amounts of grapefruit juice.",
      "zh-TW": "每日固定時間服用即可；請避免大量飲用葡萄柚汁。",
      es: "Puede tomarse a cualquier hora fija; evite grandes cantidades de toronja.",
    },
    watchFor: {
      en: "Muscle aches, tenderness, or unusual fatigue.",
      "zh-TW": "肌肉痠痛無力或異常疲勞。",
      es: "Dolor muscular persistente o debilidad.",
    },
  },
  amlodipine: {
    canonicalName: "Amlodipine",
    aliases: ["amlodipine", "norvasc"],
    activeIngredients: ["amlodipine"],
    drugClass: "Calcium Channel Blocker (Blood Pressure)",
    defaultFood: "any",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: "Relaxes blood vessels to lower blood pressure and prevent chest pain.",
      "zh-TW": "鈣離子通道阻斷劑，放鬆血管以控制血壓與預防心絞痛。",
      es: "Relaja los vasos sanguíneos para bajar la presión arterial.",
    },
    howToTake: {
      en: "Take once daily with or without food.",
      "zh-TW": "每日固定時間服用一次，飯前飯後皆可。",
      es: "Tómelo una vez al día con o sin alimentos.",
    },
    watchFor: {
      en: "Ankle swelling, flushing, or lightheadedness.",
      "zh-TW": "腳踝水腫、臉部潮紅或頭暈。",
      es: "Hinchazón en tobillos, enrojecimiento o mareo leve.",
    },
  },
  iron: {
    canonicalName: "Ferrous Sulfate (Iron)",
    aliases: ["iron", "ferrous sulfate", "ferrous gluconate", "iron supplement", "slow fe"],
    activeIngredients: ["iron"],
    drugClass: "Mineral Supplement (Anemia)",
    defaultFood: "empty-stomach",
    defaultFrequency: "once-daily-morning",
    isOTC: true,
    purpose: {
      en: "Treats or prevents iron-deficiency anemia.",
      "zh-TW": "鐵劑補充品，治療或預防缺鐵性貧血。",
      es: "Trata o previene la anemia por deficiencia de hierro.",
    },
    howToTake: {
      en: "Best absorbed away from calcium, tea/coffee, and thyroid medication (keep 4 hours apart from levothyroxine).",
      "zh-TW": "避免與鈣片、茶／咖啡併用，與甲狀腺素務必間隔 4 小時以上。",
      es: "Sepárelo del calcio, café/té y 4 horas de la levotiroxina.",
    },
    watchFor: {
      en: "Dark green/black stools (normal with iron) or mild constipation.",
      "zh-TW": "糞便呈深綠或黑色屬正常現象，若嚴重便秘可詢問藥師調整劑型。",
      es: "Heces oscuras (normal con hierro) o estreñimiento leve.",
    },
  },
};

export const CLINICAL_INTERACTION_RULES: ClinicalInteractionRule[] = [
  {
    id: "ddi-warfarin-ibuprofen",
    ingredientA: "warfarin",
    ingredientB: "ibuprofen",
    severity: "critical",
    category: "drug-drug",
    title: "Major Bleeding Risk: Warfarin + Ibuprofen (NSAID)",
    titleI18n: {
      en: "Major Bleeding Risk: Warfarin + Ibuprofen (NSAID)",
      "zh-TW": "重大出血風險：Warfarin + Ibuprofen（消炎止痛藥）",
      es: "Riesgo Mayor de Hemorragia: Warfarina + Ibuprofeno (AINE)",
    },
    mechanism:
      "NSAIDs irritate the gastric mucosa and impair platelet aggregation while warfarin inhibits clotting factors (II, VII, IX, X), compounding GI hemorrhage risk 3–6x.",
    citationLabel: "FDA Boxed Warning & Drug Interactions (Warfarin / NSAIDs)",
    plainSummary: {
      en: "Taking over-the-counter Ibuprofen together with Warfarin sharply raises the risk of serious stomach or internal bleeding.",
      "zh-TW": "將市售消炎止痛藥 Ibuprofen 與處方抗凝血藥 Warfarin 併用，會讓胃出血或體內嚴重出血風險大幅攀升。",
      es: "Combinar ibuprofeno de venta libre con warfarina aumenta gravemente el riesgo de hemorragia estomacal o interna.",
    },
    actionableStep: {
      en: "Do NOT stop Warfarin on your own. Hold OTC Ibuprofen and ask your pharmacist or prescriber about a safer pain-relief option.",
      "zh-TW": "請勿自行停用 Warfarin！先暫停非處方 Ibuprofen，並立刻詢問藥師或醫師更安全的替代止痛方式。",
      es: "NO suspenda la warfarina por su cuenta. Evite el ibuprofeno y consulte a su farmacéutico por una alternativa segura.",
    },
  },
  {
    id: "ddi-warfarin-aspirin",
    ingredientA: "warfarin",
    ingredientB: "aspirin",
    severity: "critical",
    category: "drug-drug",
    title: "Elevated Bleeding Risk: Warfarin + Aspirin",
    titleI18n: {
      en: "Elevated Bleeding Risk: Warfarin + Aspirin",
      "zh-TW": "出血風險升高：Warfarin + 阿斯匹靈",
      es: "Mayor Riesgo de Sangrado: Warfarina + Aspirina",
    },
    mechanism:
      "Dual antithrombotic therapy (anticoagulant + antiplatelet) significantly increases major bleeding unless explicitly co-prescribed and INR-monitored by cardiology.",
    citationLabel: "OpenFDA Warfarin Label — Anticoagulant/Antiplatelet Warning",
    plainSummary: {
      en: "Both Warfarin and Aspirin thin the blood; combining them without explicit doctor approval increases bruising and bleeding danger.",
      "zh-TW": "Warfarin 與阿斯匹靈皆具抗凝血／抗血小板作用，未經醫師明確指示併用會提高出血風險。",
      es: "Tanto la warfarina como la aspirina diluyen la sangre; combinarlas sin supervisión eleva el riesgo de sangrado.",
    },
    actionableStep: {
      en: "Confirm with the prescribing doctor whether Aspirin was intentionally co-prescribed or hidden inside an OTC combo tablet.",
      "zh-TW": "請向開藥醫師確認是否刻意併用阿斯匹靈，或是不小心吃到含阿斯匹靈的市售複方藥。",
      es: "Confirme con su médico si la aspirina fue recetada intencionalmente o proviene de un producto combinado.",
    },
  },
  {
    id: "ddi-levothyroxine-calcium",
    ingredientA: "levothyroxine",
    ingredientB: "calcium",
    severity: "timing",
    category: "food-timing",
    title: "Absorption Block: Separate Levothyroxine & Calcium by ≥ 4 Hours",
    titleI18n: {
      en: "Absorption Block: Separate Levothyroxine & Calcium by ≥ 4 Hours",
      "zh-TW": "吸收阻斷警示：Levothyroxine 與鈣片須間隔 ≥ 4 小時",
      es: "Bloqueo de Absorción: Separe Levotiroxina y Calcio ≥ 4 Horas",
    },
    mechanism:
      "Calcium cations bind directly to levothyroxine in the gastrointestinal tract (chelation), cutting thyroid hormone absorption by up to 20–40%.",
    minSeparationHours: 4,
    citationLabel: "FDA Levothyroxine Label — Section 7 (Drug Interactions: ≥ 4h gap)",
    plainSummary: {
      en: "Calcium binds to Levothyroxine in the stomach, blocking your body from absorbing the thyroid medication properly.",
      "zh-TW": "鈣片會在腸胃道與甲狀腺素結合，導致甲狀腺藥吸收率大幅下降，影響療效。",
      es: "El calcio bloquea la absorción de levotiroxina en el estómago si se toman cerca uno del otro.",
    },
    actionableStep: {
      en: "DoseBridge automatically separated Levothyroxine (early fasting morning) and Calcium (midday meal) by at least 4 hours in your 24h plan.",
      "zh-TW": "DoseBridge 已自動在 24 小時排程中將甲狀腺素（清晨空腹）與鈣片（午餐隨餐）錯開至少 4 小時。",
      es: "DoseBridge separó automáticamente la levotiroxina (en ayunas) y el calcio (almuerzo) por al menos 4 horas.",
    },
  },
  {
    id: "ddi-levothyroxine-iron",
    ingredientA: "levothyroxine",
    ingredientB: "iron",
    severity: "timing",
    category: "food-timing",
    title: "Absorption Block: Separate Levothyroxine & Iron by ≥ 4 Hours",
    titleI18n: {
      en: "Absorption Block: Separate Levothyroxine & Iron by ≥ 4 Hours",
      "zh-TW": "吸收阻斷警示：Levothyroxine 與鐵劑須間隔 ≥ 4 小時",
      es: "Bloqueo de Absorción: Separe Levotiroxina y Hierro ≥ 4 Horas",
    },
    mechanism:
      "Ferrous salts form insoluble ferric-thyroxine complexes in the gut, significantly lowering serum T4 levels.",
    minSeparationHours: 4,
    citationLabel: "FDA Levothyroxine Label — Polyvalent Cation Separation (≥ 4h)",
    plainSummary: {
      en: "Iron supplements bind to Levothyroxine and prevent it from working properly if taken too close together.",
      "zh-TW": "鐵劑會與甲狀腺素產生螯合反應，同時服用會讓甲狀腺藥物失效。",
      es: "El hierro impide la correcta absorción de levotiroxina si no se separan por 4 horas.",
    },
    actionableStep: {
      en: "Keep Iron at least 4 hours after morning Levothyroxine; our schedule enforces this gap automatically.",
      "zh-TW": "請確保鐵劑在甲狀腺素服用至少 4 小時後再吃（排程已自動避開）。",
      es: "Tome el hierro al menos 4 horas después de la levotiroxina; el horario ya aplica esta separación.",
    },
  },
  {
    id: "ddi-lisinopril-ibuprofen",
    ingredientA: "lisinopril",
    ingredientB: "ibuprofen",
    severity: "moderate",
    category: "drug-drug",
    title: "Kidney & Blood Pressure Conflict: Lisinopril + Ibuprofen",
    titleI18n: {
      en: "Kidney & Blood Pressure Conflict: Lisinopril + Ibuprofen",
      "zh-TW": "腎臟與血壓衝突：Lisinopril + Ibuprofen",
      es: "Conflicto Renal y de Presión: Lisinopril + Ibuprofeno",
    },
    mechanism:
      "NSAIDs inhibit renal prostaglandins needed for afferent arteriolar dilation while ACE inhibitors dilate efferent arterioles, reducing GFR and blunting antihypertensive control.",
    citationLabel: "FDA Lisinopril Label — Section 7 (NSAIDs / Renal Function)",
    plainSummary: {
      en: "Ibuprofen can make Lisinopril less effective at lowering blood pressure and put extra strain on the kidneys, especially in older adults.",
      "zh-TW": "Ibuprofen 會削弱 Lisinopril 的降血壓效果，並增加年長者腎臟負擔。",
      es: "El ibuprofeno reduce el efecto antihipertensivo del lisinopril y puede sobrecargar los riñones.",
    },
    actionableStep: {
      en: "Ask your pharmacist for a kidney-safe pain reliever and monitor blood pressure if you recently took NSAIDs.",
      "zh-TW": "請諮詢藥師改用不影響血壓與腎臟的止痛替代方案，並留意血壓變化。",
      es: "Consulte a su farmacéutico por un analgésico seguro para los riñones y controle su presión.",
    },
  },
  {
    id: "ddi-cipro-magnesium",
    ingredientA: "ciprofloxacin",
    ingredientB: "magnesium",
    severity: "timing",
    category: "food-timing",
    title: "Antibiotic Failure Risk: Separate Ciprofloxacin & Magnesium (≥ 4h)",
    titleI18n: {
      en: "Antibiotic Failure Risk: Separate Ciprofloxacin & Magnesium (≥ 4h)",
      "zh-TW": "抗生素失效風險：Ciprofloxacin 與鎂劑須間隔 ≥ 4 小時",
      es: "Riesgo de Falla Antibiótica: Separe Ciprofloxacino y Magnesio (≥ 4h)",
    },
    mechanism:
      "Divalent magnesium ions chelate fluoroquinolones in the GI tract, reducing ciprofloxacin bioavailability by up to 90% and risking treatment failure.",
    minSeparationHours: 4,
    citationLabel: "FDA Ciprofloxacin Label — Multivalent Cation Chelation Rule",
    plainSummary: {
      en: "Taking Magnesium near Ciprofloxacin can block up to 90% of the antibiotic from entering your bloodstream, allowing the infection to persist.",
      "zh-TW": "鎂離子會與抗生素 Ciprofloxacin 結合，可能導致高達 90% 的抗生素無法吸收，使細菌感染治療失敗。",
      es: "El magnesio puede bloquear hasta el 90% de la absorción de ciprofloxacino y hacer fallar el tratamiento.",
    },
    actionableStep: {
      en: "Take Ciprofloxacin at least 2 hours BEFORE or 6 hours AFTER magnesium/antacids. DoseBridge placed Magnesium at midday to create a safe buffer.",
      "zh-TW": "抗生素必須在鎂劑前至少 2 小時或後至少 6 小時服用。DoseBridge 已自動將鎂劑移至安全時段。",
      es: "Separe el magnesio de ciprofloxacino (2 h antes o 6 h después); nuestro horario ya ajustó la separación.",
    },
  },
  {
    id: "ddi-cipro-calcium",
    ingredientA: "ciprofloxacin",
    ingredientB: "calcium",
    severity: "timing",
    category: "food-timing",
    title: "Antibiotic Absorption Block: Separate Ciprofloxacin & Calcium",
    titleI18n: {
      en: "Antibiotic Absorption Block: Separate Ciprofloxacin & Calcium",
      "zh-TW": "抗生素吸收受阻：Ciprofloxacin 與鈣片須間隔 ≥ 4 小時",
      es: "Bloqueo de Absorción: Separe Ciprofloxacino y Calcio",
    },
    mechanism:
      "Calcium supplements chelate ciprofloxacin in the digestive tract, lowering antibiotic blood levels.",
    minSeparationHours: 4,
    citationLabel: "FDA Ciprofloxacin Label — Section 2 & 7 (Calcium/Dairy Spacing)",
    plainSummary: {
      en: "Calcium supplements taken close to Ciprofloxacin block the antibiotic from absorbing properly.",
      "zh-TW": "鈣片會干擾 Ciprofloxacin 抗生素吸收，導致藥效不足。",
      es: "Los suplementos de calcio reducen la absorción de ciprofloxacino si se toman juntos.",
    },
    actionableStep: {
      en: "Keep Calcium separated by at least 2 hours after or 6 hours before Ciprofloxacin.",
      "zh-TW": "請將鈣片與 Ciprofloxacin 錯開至少 4 小時以上。",
      es: "Separe el calcio al menos 4 horas de cada dosis de ciprofloxacino.",
    },
  },
  {
    id: "ddi-cipro-metformin",
    ingredientA: "ciprofloxacin",
    ingredientB: "metformin",
    severity: "moderate",
    category: "drug-drug",
    title: "Blood Sugar Swing Alert: Ciprofloxacin + Metformin",
    titleI18n: {
      en: "Blood Sugar Swing Alert: Ciprofloxacin + Metformin",
      "zh-TW": "血糖劇烈波動警示：Ciprofloxacin + Metformin",
      es: "Alerta de Fluctuación de Glucosa: Ciprofloxacino + Metformina",
    },
    mechanism:
      "Fluoroquinolones can disturb glucose homeostasis (both severe hypoglycemia and hyperglycemia) in patients taking oral antidiabetic agents.",
    citationLabel: "FDA Fluoroquinolone Class Safety Communication (Dysglycemia)",
    plainSummary: {
      en: "Ciprofloxacin can occasionally cause sudden drops or spikes in blood sugar when taken alongside diabetes medicine like Metformin.",
      "zh-TW": "Ciprofloxacin 與降血糖藥 Metformin 併用時，少數患者會出現血糖驟降或劇烈波動。",
      es: "Ciprofloxacino junto con metformina puede provocar subidas o bajadas bruscas de azúcar en sangre.",
    },
    actionableStep: {
      en: "Check blood glucose more frequently during the antibiotic course and watch for shakiness, sweating, or confusion.",
      "zh-TW": "服用抗生素期間請增加量測血糖頻率，若出現手抖、冒冷汗或頭暈請立刻處理並聯繫醫師。",
      es: "Mida su glucosa con más frecuencia durante el antibiótico y vigile temblores o sudoración.",
    },
  },
  {
    id: "ddi-simvastatin-grapefruit",
    ingredientA: "simvastatin",
    ingredientB: "grapefruit",
    severity: "critical",
    category: "lifestyle",
    title: "Food-Drug Warning: Simvastatin + Grapefruit Juice",
    titleI18n: {
      en: "Food-Drug Warning: Simvastatin + Grapefruit Juice",
      "zh-TW": "飲食藥物禁忌：Simvastatin + 葡萄柚汁",
      es: "Advertencia Alimento-Fármaco: Simvastatina + Jugo de Toronja",
    },
    mechanism:
      "Furanocoumarins in grapefruit irreversibly inhibit intestinal CYP3A4, multiplying simvastatin blood concentrations and elevating myopathy/rhabdomyolysis risk.",
    citationLabel: "FDA Simvastatin Label — Avoid Grapefruit Juice",
    plainSummary: {
      en: "Grapefruit juice blocks the enzyme that clears Simvastatin, causing drug levels to build up and risking painful muscle damage.",
      "zh-TW": "葡萄柚汁會抑制代謝 Simvastatin 的酵素（CYP3A4），導致體內藥量累積過高，大幅增加肌肉痠痛與橫紋肌溶解風險。",
      es: "El jugo de toronja bloquea la eliminación de simvastatina, acumulando el fármaco y dañando los músculos.",
    },
    actionableStep: {
      en: "Switch morning grapefruit juice to orange, apple, or berry juice while taking Simvastatin.",
      "zh-TW": "服用 Simvastatin 期間請完全避開葡萄柚與柚子類水果，改喝開水或柳橙汁。",
      es: "Evite la toronja mientras toma simvastatina; sustitúyala por agua o jugo de naranja.",
    },
  },
  {
    id: "ddi-sertraline-dxm",
    ingredientA: "sertraline",
    ingredientB: "dextromethorphan",
    severity: "critical",
    category: "drug-drug",
    title: "Serotonin Syndrome Risk: Sertraline (SSRI) + Dextromethorphan",
    titleI18n: {
      en: "Serotonin Syndrome Risk: Sertraline (SSRI) + Dextromethorphan",
      "zh-TW": "血清素症候群風險：Sertraline（SSRI）+ 止咳藥右美沙芬",
      es: "Riesgo de Síndrome Serotoninérgico: Sertralina + Dextrometorfano",
    },
    mechanism:
      "Both SSRIs and dextromethorphan increase synaptic serotonin; co-administration risks serotonin toxicity (agitation, hyperthermia, clonus, tachycardia).",
    citationLabel: "FDA Sertraline Label — Section 5.2 (Serotonin Syndrome)",
    plainSummary: {
      en: "Combining cough syrup containing Dextromethorphan (DM) with Sertraline can trigger a dangerous buildup of serotonin in the brain.",
      "zh-TW": "含右美沙芬（DM）的市售止咳糖漿與 Sertraline 併用，可能引發危險的「血清素症候群」（躁動、發燒、心跳過快）。",
      es: "Combinar jarabe con dextrometorfano (DM) y sertralina puede provocar síndrome serotoninérgico peligroso.",
    },
    actionableStep: {
      en: "Avoid OTC cough medicines labeled 'DM' or containing dextromethorphan. Ask your pharmacist for an SSRI-safe cough option (like honey/saline or benzonatate).",
      "zh-TW": "避免購買標示「DM」或含 Dextromethorphan 的止咳藥，請藥師推薦可與 SSRI 安全併用的止咳方式。",
      es: "Evite jarabes con dextrometorfano ('DM') y pida al farmacéutico una alternativa compatible con ISRS.",
    },
  },
  {
    id: "ddi-clopidogrel-omeprazole",
    ingredientA: "clopidogrel",
    ingredientB: "omeprazole",
    severity: "critical",
    category: "drug-drug",
    title: "Reduced Clot Protection: Clopidogrel + Omeprazole",
    titleI18n: {
      en: "Reduced Clot Protection: Clopidogrel + Omeprazole",
      "zh-TW": "抗血栓保護力下降：Clopidogrel + Omeprazole",
      es: "Menor Protección Anticoagulante: Clopidogrel + Omeprazol",
    },
    mechanism:
      "Omeprazole strongly inhibits CYP2C19, preventing conversion of clopidogrel into its active antiplatelet metabolite and raising recurrent clot risk.",
    citationLabel: "FDA Clopidogrel Boxed Warning & Drug Interactions (CYP2C19)",
    plainSummary: {
      en: "Omeprazole blocks your body from activating Clopidogrel, leaving you less protected against heart stents or blood clots.",
      "zh-TW": "胃藥 Omeprazole 會抑制酵素活化 Clopidogrel，導致抗血栓保護力大幅下降。",
      es: "El omeprazol impide que el cuerpo active el clopidogrel, reduciendo la protección contra coágulos.",
    },
    actionableStep: {
      en: "Ask your doctor or pharmacist about switching the acid reducer to a non-CYP2C19 alternative such as pantoprazole or famotidine.",
      "zh-TW": "請詢問醫師或藥師是否改用較不干擾的胃藥（如 Pantoprazole 或 Famotidine）；切勿自行停用 Clopidogrel。",
      es: "Consulte a su médico sobre cambiar a pantoprazol o famotidina; no suspenda clopidogrel.",
    },
  },
  {
    id: "ddi-sertraline-aspirin",
    ingredientA: "sertraline",
    ingredientB: "aspirin",
    severity: "moderate",
    category: "drug-drug",
    title: "Increased GI Bleeding Risk: Sertraline + Aspirin",
    titleI18n: {
      en: "Increased GI Bleeding Risk: Sertraline + Aspirin",
      "zh-TW": "腸胃道出血風險增加：Sertraline + 阿斯匹靈",
      es: "Mayor Riesgo de Sangrado Gástrico: Sertralina + Aspirina",
    },
    mechanism:
      "SSRIs deplete platelet serotonin needed for hemostasis; combining with aspirin (including hidden aspirin in Excedrin) compounds upper GI bleeding risk.",
    citationLabel: "FDA Sertraline Label — Section 5.4 (Abnormal Bleeding)",
    plainSummary: {
      en: "Excedrin contains Aspirin, which combined with Sertraline increases the chance of stomach irritation or bleeding.",
      "zh-TW": "Excedrin 內含阿斯匹靈成分，與 Sertraline 併用會增加腸胃道出血機率。",
      es: "La aspirina (presente en Excedrin) combinada con sertralina eleva el riesgo de sangrado gástrico.",
    },
    actionableStep: {
      en: "Ask your pharmacist before using aspirin-containing OTC headache combos alongside Sertraline.",
      "zh-TW": "使用含阿斯匹靈的市售止痛複方前，請先向藥師確認安全性。",
      es: "Consulte a su farmacéutico antes de usar analgésicos con aspirina junto con sertralina.",
    },
  },
];

export function matchDrugProfile(rawName: string): DrugProfile | null {
  const cleaned = rawName.toLowerCase().trim();
  for (const profile of Object.values(DRUG_PROFILES)) {
    if (
      profile.canonicalName.toLowerCase() === cleaned ||
      profile.aliases.some((alias) => cleaned.includes(alias) || alias.includes(cleaned))
    ) {
      return profile;
    }
  }
  return null;
}

export function createGenericProfile(rawName: string): DrugProfile {
  const cleanName = rawName.trim();
  const baseToken = cleanName
    .replace(/\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)/gi, "")
    .trim();
  const canonical = baseToken || cleanName;
  return {
    canonicalName: canonical,
    aliases: [canonical.toLowerCase()],
    activeIngredients: [canonical.toLowerCase()],
    drugClass: "Medication (Live FDA Verification)",
    defaultFood: "any",
    defaultFrequency: "once-daily-morning",
    purpose: {
      en: `Prescribed or OTC medication (${canonical}). Confirm exact indication with your pharmacist.`,
      "zh-TW": `用藥項目（${canonical}），確切適應症請以醫師處方箋與藥袋標示為準。`,
      es: `Medicamento (${canonical}). Confirme la indicación exacta con su farmacéutico.`,
    },
    howToTake: {
      en: "Follow the label directions and take consistently at the scheduled window.",
      "zh-TW": "請依照藥袋醫囑於排定時段規律服用。",
      es: "Siga las indicaciones de la etiqueta y tómelo en el horario asignado.",
    },
    watchFor: {
      en: "Any unexpected rash, dizziness, stomach upset, or sudden symptom changes.",
      "zh-TW": "若出現紅疹、頭暈、腸胃不適或異常症狀，請聯繫藥師或醫師。",
      es: "Cualquier erupción, mareo, malestar estomacal o cambio inusual.",
    },
  };
}
