from dataclasses import dataclass

from app.services.education_retrieval import Candidate

# Original HerRise teaching notes. They are not copies of the linked pages
# and they have not been reviewed by a clinician. The links are further reading.


@dataclass(frozen=True)
class TeachingNote:
    id: str
    title: str
    language: str
    text: str
    source_title: str
    source_url: str


_PUBLISHER = "HerRise educational note"
_CLOSE = " This note is education, not a diagnosis, and a clinician has not reviewed it."
_CLOSE_BN = " এই নোট শিক্ষামূলক তথ্য, রোগ নির্ণয় নয়, এবং কোনো চিকিৎসক এটি রিভিউ করেননি।"

NOTES: tuple[TeachingNote, ...] = (
    TeachingNote(
        id="en-cycle",
        title="How do I track my period without guessing?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "A menstrual cycle length is the number of days from the first day of one period to the first day of the next. "
            "Many cycles fall between about 21 and 35 days. Yours can be shorter or longer. "
            "A cycle has bleeding days and days without bleeding. "
            "To track a menstrual cycle, write each period start, period end, and flow on a calendar. "
            "That record belongs to you. It does not say whether you are healthy or ill. "
            "If periods stop when you are not pregnant, or daily activities become impossible, talk with a clinician in person."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-cycle",
        title="মাসিকের হিসাব কীভাবে রাখব, অনুমান ছাড়া?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "মাসিক চক্রের দৈর্ঘ্য হলো এক মাসিকের প্রথম দিন থেকে পরের মাসিকের প্রথম দিন পর্যন্ত দিন সংখ্যা। "
            "অনেক চক্র প্রায় ২১ থেকে ৩৫ দিনের হয়। আপনার চক্র ছোট বা লম্বা হতে পারে। "
            "একটি চক্রে রক্তপাতের দিন এবং রক্তপাতহীন দিন দুটোই থাকে। "
            "মাসিক চক্র কীভাবে নোট রাখবেন: প্রতিবার শুরুর তারিখ, শেষের তারিখ, এবং রক্তের পরিমাণ ক্যালেন্ডারে লিখুন। "
            "এই নোট শুধু আপনার রেকর্ড। এটি সুস্থ বা অসুস্থ বলে না। "
            "গর্ভবতী না হয়ে মাসিক বন্ধ হলে, বা কাজ করা অসম্ভব হলে, সরাসরি স্বাস্থ্যকর্মীর কাছে যান।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-pcos",
        title="Periods skipping, acne, extra hair — could this be PMOS/PCOS?",
        language="en",
        source_title="Monash University news, 13 May 2026",
        source_url="https://www.monash.edu/newsroom/news/2026/polyendocrine-metabolic-ovarian-syndrome-new-name-to-improve-diagnosis-and-care-of-condition-affecting-170-million-women-worldwide",
        text=(
            "PMOS means polyendocrine metabolic ovarian syndrome. Until May 2026 this condition was called PCOS, polycystic ovary syndrome. "
            "The older name put the focus on ovarian cysts, which does not describe the whole condition. "
            "PMOS involves hormones, how the body handles insulin, the ovaries, skin, and sometimes weight and mood. Cycles can skip, acne can appear, and extra hair can grow on the face or body. Becoming pregnant can take longer. "
            "Symptoms differ. A clinician may use your history, a blood test, or an ultrasound. The new name does not diagnose you. Both names are still heard while services switch over, and a 2028 guideline is expected to use PMOS fully. "
            "HerRise cannot tell you whether you have PMOS and cannot recommend a medicine. Walking and regular meals are general habits, not a treatment plan."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-pcos",
        title="মাসিক বাদ, ব্রণ, অতিরিক্ত লোম — এটা কি পিএমওএস/পিসিওএস?",
        language="bn",
        source_title="Monash University news, 13 May 2026",
        source_url="https://www.monash.edu/newsroom/news/2026/polyendocrine-metabolic-ovarian-syndrome-new-name-to-improve-diagnosis-and-care-of-condition-affecting-170-million-women-worldwide",
        text=(
            "পিএমওএস মানে পলিএন্ডোক্রাইন মেটাবলিক ওভারিয়ান সিনড্রোম। মে ২০২৬-এর আগে একে পিসিওএস বা পলিসিস্টিক ওভারি সিনড্রোম বলা হতো। "
            "পুরোনো নাম ডিম্বাশয়ের সিস্টের দিকে মনোযোগ টানত, যা পুরো অবস্থা বলে না। "
            "এতে হরমোন, ইনসুলিন, ডিম্বাশয়, ত্বক, এবং কখনও ওজন ও মনের ওপর প্রভাব পড়ে। মাসিক বাদ পড়তে পারে, ব্রণ হতে পারে, মুখে বা শরীরে অতিরিক্ত লোম হতে পারে। গর্ভধারণে সময় লাগতে পারে। "
            "নতুন নাম নিজে থেকে রোগ নির্ণয় নয়। সেবা বদলানোর সময় দুই নামই শোনা যায়। ২০২৮-এর নির্দেশিকায় পিএমওএস পুরোপুরি আসবে বলে প্রত্যাশিত। "
            "HerRise বলতে পারে না আপনার পিএমওএস আছে কি না, এবং ওষুধের নাম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-anaemia",
        title="Always tired and pale — could low iron be involved?",
        language="en",
        source_title="WHO fact sheet: Anaemia",
        source_url="https://www.who.int/news-room/fact-sheets/detail/anaemia",
        text=(
            "Anaemia, also spelled anemia, means the blood has less haemoglobin than usual, so less oxygen is carried around the body. "
            "Common signs people notice are tiredness, dizziness, headache, and getting short of breath in ordinary activity. "
            "Low iron in meals, infection, pregnancy, and a large blood loss can be involved. "
            "These signs are not proof. A blood test and a clinician are needed. "
            "Lentils, leafy greens, eggs, and meat can be part of everyday meals. They are not a personal treatment plan."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-anaemia",
        title="সবসময় ক্লান্ত ও ফ্যাকাশে — লোহা কম থাকতে পারে?",
        language="bn",
        source_title="WHO fact sheet: Anaemia",
        source_url="https://www.who.int/news-room/fact-sheets/detail/anaemia",
        text=(
            "রক্তশূন্যতা মানে রক্তে হিমোগ্লোবিন স্বাভাবিকের চেয়ে কম, তাই শরীরে অক্সিজেন কম পৌঁছায়। "
            "রক্তশূন্যতার সাধারণ লক্ষণ হিসেবে ক্লান্তি, মাথা ঘোরা, মাথাব্যথা, এবং সাধারণ কাজে শ্বাসকষ্ট টের পাওয়া যায়। "
            "খাবারে আয়রন কম থাকা, সংক্রমণ, গর্ভাবস্থা, বা বড় রক্তক্ষরণ এর সঙ্গে থাকতে পারে। "
            "এই লক্ষণ প্রমাণ নয়। রক্ত পরীক্ষা এবং একজন স্বাস্থ্যকর্মী দরকার। "
            "ডাল, শাক, ডিম এবং মাংস দৈনন্দিন খাবারের অংশ হতে পারে। এগুলো ব্যক্তিগত চিকিৎসা নয়।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-care",
        title="When is it time to see a clinician in person?",
        language="en",
        source_title="DGHS health window 16263",
        source_url="https://16263.dghs.gov.bd/",
        text=(
            "Seek professional care when a new change worries you, when pain or bleeding interrupts daily life, or when a pregnancy does not feel right. "
            "For urgent danger, such as fainting, chest pain, trouble breathing, or bleeding that soaks through quickly, contact local emergency services. "
            "In Bangladesh the national emergency helpline is 999. "
            "For non-emergency health information, the government health window is 16263. "
            "HerRise cannot judge how serious your situation is."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-care",
        title="কখন সরাসরি স্বাস্থ্যকর্মীর কাছে যাওয়া দরকার?",
        language="bn",
        source_title="স্বাস্থ্য বাতায়ন ১৬২৬৩",
        source_url="https://16263.dghs.gov.bd/",
        text=(
            "কখন স্বাস্থ্যকর্মীর কাছে যাবেন: নতুন কোনো পরিবর্তন দুশ্চিন্তার হলে, ব্যথা বা রক্তপাত দৈনন্দিন কাজ থামালে, বা গর্ভাবস্থায় কিছু ঠিক মনে না হলে। "
            "অজ্ঞান হয়ে যাওয়া, বুকে ব্যথা, শ্বাস নিতে কষ্ট, বা খুব দ্রুত রক্ত ভিজে যাওয়া জরুরি হতে পারে। তখন স্থানীয় জরুরি সেবায় যোগাযোগ করুন। "
            "বাংলাদেশে জাতীয় জরুরি হেল্পলাইন ৯৯৯। "
            "জরুরি নয় এমন স্বাস্থ্য তথ্যের জন্য সরকারি স্বাস্থ্য বাতায়ন ১৬২৬৩। "
            "HerRise আপনার অবস্থা কতটা গুরুতর তা বলতে পারে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-stress",
        title="Some days feel too heavy — what helps with everyday stress?",
        language="en",
        source_title="WHO fact sheet: Mental health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
        text=(
            "Everyday stress is a reaction to pressure at home, school, or a job. "
            "A short pause, regular sleep, a walk, and talking with someone you trust can make a hard day easier. "
            "These ideas do not treat a mental health condition and they do not diagnose anxiety or depression. "
            "If sadness, worry, or hopelessness stays on most days, talk with a clinician. "
            "If you may harm yourself, contact someone nearby and call 999 in Bangladesh."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-stress",
        title="কিছুদিন খুব ভারী লাগে — দৈনন্দিন চাপে কী করতে পারি?",
        language="bn",
        source_title="WHO fact sheet: Mental health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
        text=(
            "দৈনন্দিন চাপ ঘর, পড়াশোনা বা কাজের চাপের একটি সাধারণ প্রতিক্রিয়া। "
            "একটু বিরতি, নিয়মিত ঘুম, হাঁটা, এবং বিশ্বাসী কারও সঙ্গে কথা বলা দিনটাকে সহজ করতে পারে। "
            "এগুলো মানসিক অসুস্থতার চিকিৎসা নয় এবং উদ্বেগ বা বিষণ্নতা নির্ণয়ও নয়। "
            "বেশিরভাগ দিন দুঃখ, দুশ্চিন্তা বা হতাশা থাকলে সরাসরি সাহায্য নিন। "
            "নিজের ক্ষতির কথা মনে হলে কাছের কাউকে বলুন এবং বাংলাদেশে ৯৯৯-এ কল করুন।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-breast",
        title="I noticed a change in my breast — what should I know?",
        language="en",
        source_title="WHO fact sheet: Breast cancer",
        source_url="https://www.who.int/news-room/fact-sheets/detail/breast-cancer",
        text=(
            "Breast changes that should be checked include a new lump, dimpling of the skin, a change in shape, or nipple discharge that is not milk. "
            "Many changes are not cancer. A clinician should see a change that is new or does not go away. "
            "HerRise does not set a screening age or schedule, because that depends on the person. "
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-breast",
        title="স্তনে কিছু পরিবর্তন দেখলাম — কী জানা দরকার?",
        language="bn",
        source_title="WHO fact sheet: Breast cancer",
        source_url="https://www.who.int/news-room/fact-sheets/detail/breast-cancer",
        text=(
            "স্তনে নতুন চাকা, ত্বক ভেতরের দিকে টানা, আকার বদল, বা দুধ নয় এমন নিপল থেকে রস বের হলে তা দেখানো উচিত। "
            "অনেক পরিবর্তন ক্যান্সার নয়। নতুন বা থেকে যাওয়া পরিবর্তন একজন স্বাস্থ্যকর্মীকে দেখান। "
            "HerRise স্ক্রিনিংয়ের বয়স বা সময়সূচি দেয় না, কারণ তা ব্যক্তির ওপর নির্ভর করে। "
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-nutrition",
        title="What does an ordinary healthy plate look like?",
        language="en",
        source_title="WHO fact sheet: Healthy diet",
        source_url="https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
        text=(
            "Everyday nutrition means varied meals, enough vegetables, lentils or other protein, and not relying on very salty or very sweet snacks. "
            "Drinking water is part of an ordinary day. "
            "This is not a diet prescription and it does not treat a health condition. "
            "A clinician or a qualified nutrition specialist can advise you if you have a specific health need."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-nutrition",
        title="সাধারণ সুস্থ প্লেটে কী থাকে?",
        language="bn",
        source_title="WHO fact sheet: Healthy diet",
        source_url="https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
        text=(
            "দৈনন্দিন পুষ্টিতে নানা রকম খাবার, যথেষ্ট শাকসবজি, ডাল বা অন্য প্রোটিন, এবং খুব লবণাক্ত বা খুব মিষ্টি খাবারের ওপর নির্ভর না করা বোঝায়। "
            "পানি পান দিনের একটি সাধারণ অংশ। "
            "এটি কোনো ডায়েট প্রেসক্রিপশন নয় এবং কোনো স্বাস্থ্য অবস্থার চিকিৎসা নয়। "
            "নির্দিষ্ট প্রয়োজন থাকলে একজন স্বাস্থ্যকর্মী বা পুষ্টিবিদের পরামর্শ নিন।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-pregnancy",
        title="I am pregnant or planning — what education belongs here?",
        language="en",
        source_title="WHO fact sheet: Maternal mortality",
        source_url="https://www.who.int/news-room/fact-sheets/detail/maternal-mortality",
        text=(
            "Check-ups during pregnancy mean visits with a skilled health worker before, during, and after birth. "
            "Bleeding, severe headache, swelling that comes on quickly, fever, or the baby moving much less than usual should be assessed in person without delay. "
            "HerRise cannot confirm a pregnancy and cannot manage labour or a complication. "
            "In Bangladesh, call 999 for an emergency and 16263 for the government health window."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-pregnancy",
        title="গর্ভবতী বা পরিকল্পনা করছি — এখানে কী শিক্ষা আছে?",
        language="bn",
        source_title="WHO fact sheet: Maternal mortality",
        source_url="https://www.who.int/news-room/fact-sheets/detail/maternal-mortality",
        text=(
            "গর্ভাবস্থার যত্ন মানে জন্মের আগে, জন্মের সময় এবং পরে দক্ষ স্বাস্থ্যকর্মীর চেকআপ। "
            "রক্তপাত, তীব্র মাথাব্যথা, হঠাৎ ফোলা, জ্বর, বা বাচ্চার নড়াচড়া আগের চেয়ে অনেক কমে গেলে দেরি না করে সরাসরি দেখান। "
            "HerRise গর্ভ নিশ্চিত করে না এবং প্রসব বা জটিলতা সামলায় না। "
            "বাংলাদেশে জরুরি অবস্থায় ৯৯৯ এবং স্বাস্থ্য বাতায়নের জন্য ১৬২৬৩।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-reproductive",
        title="What counts as reproductive health education?",
        language="en",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "Reproductive health education covers the right to respectful treatment across adult life. "
            "Questions about sex, pregnancy, or the body need a private conversation with a clinician. "
            "HerRise does not choose a method for you and does not describe how to use a medicine. "
            "A government health window in Bangladesh is 16263."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-reproductive",
        title="প্রজনন স্বাস্থ্য শিক্ষায় কী আসে?",
        language="bn",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "প্রজনন স্বাস্থ্য শিক্ষায় প্রাপ্তবয়স্ক জীবনে সম্মানজনক সেবার অধিকার থাকে। "
            "যৌনতা, গর্ভ, বা শরীর নিয়ে প্রশ্ন একজন স্বাস্থ্যকর্মীর সঙ্গে একান্তে কথা বলে নিতে হয়। "
            "HerRise আপনার জন্য কোনো পদ্ধতি বেছে দেয় না এবং ওষুধ কীভাবে ব্যবহার করতে হয় তা বলে না। "
            "বাংলাদেশে সরকারি স্বাস্থ্য বাতায়ন ১৬২৬৩।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-access",
        title="Where can I look for care in Bangladesh?",
        language="en",
        source_title="DGHS health window 16263",
        source_url="https://16263.dghs.gov.bd/",
        text=(
            "Healthcare access means knowing where to ask, not a ranked list of doctors. "
            "HerRise shows a provider only after an administrator verifies the record. It does not invent names, fees, or ratings. "
            "Online consultation is not available in every area. "
            "For an emergency, call 999. For health information and facility questions, the government health window is 16263."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-access",
        title="বাংলাদেশে সেবা কোথায় খুঁজব?",
        language="bn",
        source_title="স্বাস্থ্য বাতায়ন ১৬২৬৩",
        source_url="https://16263.dghs.gov.bd/",
        text=(
            "স্বাস্থ্যসেবায় পৌঁছানো মানে কোথায় জিজ্ঞাসা করবেন তা জানা, ডাক্তারের র‍্যাঙ্কিং নয়। "
            "HerRise একটি সেবার নাম তখনই দেখায়, যখন একজন প্রশাসক রেকর্ড যাচাই করেন। নাম, ফি, বা রেটিং বানানো হয় না। "
            "অনলাইন পরামর্শ সব এলাকায় আছে এমন নয়। "
            "জরুরি অবস্থায় ৯৯৯। স্বাস্থ্য তথ্য ও হাসপাতালের প্রশ্নে সরকারি স্বাস্থ্য বাতায়ন ১৬২৬৩।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-cramps",
        title="Why does period pain make it hard to stand?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "Period pain, also called cramps or dysmenorrhea, is an aching or gripping feeling low in the belly during bleeding days. "
            "The uterus is squeezing to shed its lining. Heat, rest, and a gentle walk are everyday comfort. They are not a treatment plan. "
            "Cramps that stop school or a job, or belly pain on days without bleeding, should be assessed by a clinician. "
            "HerRise cannot tell the cause of your cramps and cannot name a pain medicine."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-cramps",
        title="মাসিকের ব্যথায় উঠে দাঁড়ানো কেন কঠিন লাগে?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "মাসিকের ব্যথা বা পেট কামড়ানো রক্তপাতের দিনে তলপেটে টান লাগা। জরায়ু তার আস্তরণ ঝরাতে সংকুচিত হয়। "
            "গরম সেক, বিশ্রাম, এবং আলতো হাঁটা দৈনন্দিন স্বস্তি। এগুলো চিকিৎসা পরিকল্পনা নয়। "
            "ব্যথায় স্কুল বা কাজ বন্ধ হলে, বা রক্তপাত নেই এমন দিনেও পেট ব্যথা থাকলে, একজন স্বাস্থ্যকর্মীকে দেখান। "
            "HerRise ব্যথার কারণ বলে না এবং ব্যথার ওষুধের নাম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-heavy",
        title="Is this much bleeding on my period too much?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "A heavy period means bleeding that soaks a pad or tampon quickly, lasts more than about a week, or passes large clots. "
            "People sometimes need to change protection very often or bleed through clothes. "
            "Heavy bleeding can leave the body short of iron. It is not proof of one single cause. "
            "Tell a clinician how often you change protection. HerRise cannot measure your flow."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-heavy",
        title="মাসিকে এত রক্ত কি অনেক বেশি?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "মাসিকের রক্ত বেশি মানে প্যাড বা ট্যাম্পন দ্রুত ভিজে যাওয়া, প্রায় এক সপ্তাহের বেশি চলা, বা বড় জমাট যাওয়া। "
            "কাপড় ভিজে যেতে পারে। এই রক্তপাতে শরীরে আয়রন কমে যেতে পারে। এটি একটি নির্দিষ্ট কারণের প্রমাণ নয়। "
            "কত ঘণ্টা পর পর সুরক্ষা বদলান, তা স্বাস্থ্যকর্মীকে বলুন। HerRise রক্তের পরিমাণ মাপে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-irregular",
        title="My periods are never on time — what does that mean?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "Irregular periods means the gap from one period to the next keeps changing, or bleeding happens between periods. "
            "If your period is not arriving on its usual timetable, start by writing the last start date and how many days have passed since then. "
            "Many cycles fall near 21 to 35 days, but one late period is not a diagnosis by itself. "
            "Pregnancy is one reason bleeding stops. Stress, big weight change, illness, travel, and hormone shifts can also move timing. "
            "Track a few cycles in a private calendar so a clinician can see the pattern. "
            "Seek in-person care sooner if periods stop for months when you are not pregnant, bleeding is very heavy, pain blocks daily life, or you have dizziness or fainting. "
            "HerRise cannot explain your own cycle or say what is causing the delay."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-irregular",
        title="মাসিক কখনো সময়মতো আসে না — এর মানে কী?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "অনিয়মিত মাসিক মানে এক মাসিক থেকে পরের মাসিকের ফাঁক বারবার বদলায়, বা মাসিকের মাঝেও রক্ত দেখা যায়। "
            "মাসিক সময়মতো না এলে আগের শুরুর তারিখ এবং কত দিন পার হয়েছে লিখে রাখুন। "
            "অনেক চক্র প্রায় ২১ থেকে ৩৫ দিনের হয়, কিন্তু একবার দেরি হওয়াই রোগ নির্ণয় নয়। "
            "গর্ভ একটি কারণ হতে পারে। চাপ, বড় ওজন বদল, অসুস্থতা, ভ্রমণ, এবং হরমোনও সময় সরায়। "
            "কয়েকটি চক্র ক্যালেন্ডারে নোট রাখলে স্বাস্থ্যকর্মী ধরন দেখতে পারেন। "
            "গর্ভবতী না হয়ে মাসিক কয়েক মাস বন্ধ থাকলে, রক্তপাত খুব বেশি হলে, ব্যথায় দৈনন্দিন কাজ অসম্ভব হলে, বা মাথা ঘোরা/অজ্ঞান হলে দ্রুত সরাসরি সেবা নিন। "
            "HerRise আপনার নিজের চক্রের কারণ বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-pms",
        title="Mood and body change before my period — is that PMS?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "PMS means premenstrual symptoms in the days before bleeding starts. Mood changes, tender breasts, and bloating may ease once the period begins. "
            "A symptom diary helps a clinician see the pattern. "
            "If low mood is severe before most periods, ask about premenstrual dysphoric disorder, often shortened to PMDD. "
            "HerRise does not diagnose PMS or PMDD."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-pms",
        title="মাসিকের আগে মেজাজ ও শরীর বদলায় — এটা কি পিএমএস?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "পিএমএস মানে মাসিক শুরুর আগের কয়েক দিনের উপসর্গ। মেজাজ বদল, স্তনে টান, এবং পেট ফাঁপা মাসিক শুরু হলে কমতে পারে। "
            "একটি উপসর্গের খাতা স্বাস্থ্যকর্মীকে ধরন দেখতে সাহায্য করে। "
            "বেশিরভাগ মাসিকের আগে মন খুব খারাপ থাকলে পিএমডিডি নিয়ে জিজ্ঞাসা করুন। "
            "HerRise পিএমএস বা পিএমডিডি নির্ণয় করে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-endo",
        title="Pain that returns every cycle — what is endometriosis?",
        language="en",
        source_title="WHO fact sheet: Endometriosis",
        source_url="https://www.who.int/news-room/fact-sheets/detail/endometriosis",
        text=(
            "Endometriosis means tissue similar to the lining of the uterus grows outside the uterus. "
            "Period pain can be severe, and pelvic pain can continue after bleeding stops. Pain with bowel movements can happen. "
            "Becoming pregnant can be harder. Symptoms differ, and delay before a name is put on the pain is common. "
            "Only a clinician can assess endometriosis. HerRise cannot confirm it, and it does not describe surgery or a medicine."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-endo",
        title="প্রতি চক্রে ব্যথা ফিরে আসে — এন্ডোমেট্রিওসিস কী?",
        language="bn",
        source_title="WHO fact sheet: Endometriosis",
        source_url="https://www.who.int/news-room/fact-sheets/detail/endometriosis",
        text=(
            "এন্ডোমেট্রিওসিস মানে জরায়ুর আস্তরণের মতো টিস্যু জরায়ুর বাইরে গজায়। "
            "রক্তপাত থামার পরও তলপেটে যন্ত্রণা থাকতে পারে। পায়খানার সময় কষ্ট হতে পারে। "
            "গর্ভধারণ কঠিন হতে পারে। সবার অভিজ্ঞতা আলাদা। "
            "শুধু একজন স্বাস্থ্যকর্মী এন্ডোমেট্রিওসিস দেখতে পারেন। HerRise এটা নিশ্চিত করে না এবং অস্ত্রোপচার বা ওষুধের বিবরণ দেয় না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-fibroid",
        title="Heavy periods and pressure — what are fibroids?",
        language="en",
        source_title="NHS: Fibroids",
        source_url="https://www.nhs.uk/conditions/fibroids/",
        text=(
            "Fibroids are non-cancerous growths in or around the muscle of the uterus. Many people never notice them. "
            "Others have heavy periods, a feeling of pressure in the lower belly, or a need to urinate often. "
            "A fibroid is not the same thing as cancer. Size and place change what a person feels. "
            "A clinician assesses fibroids. HerRise cannot tell you whether you have them."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-fibroid",
        title="বেশি রক্ত ও চাপ — ফাইব্রয়েড কী?",
        language="bn",
        source_title="NHS: Fibroids",
        source_url="https://www.nhs.uk/conditions/fibroids/",
        text=(
            "ফাইব্রয়েড জরায়ুর পেশিতে বা তার আশপাশে ক্যান্সার নয় এমন বৃদ্ধি। অনেকে টেরই পান না। "
            "কারও প্রচুর রক্তস্রাব হয়, তলপেটে চাপ লাগে, বা বারবার প্রস্রাব হয়। "
            "ফাইব্রয়েড আর ক্যান্সার এক জিনিস নয়। আকার ও জায়গা অনুভব বদলায়। "
            "একজন স্বাস্থ্যকর্মী ফাইব্রয়েড দেখেন। HerRise আপনার আছে কি না বলতে পারে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-menopause",
        title="Hot flashes and cycle changes — is this menopause?",
        language="en",
        source_title="WHO fact sheet: Menopause",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menopause",
        text=(
            "Menopause is the point when periods have stopped and pregnancy is no longer expected through one's own eggs. It often arrives in midlife. "
            "Perimenopause is the transition before that. Cycles can change. Hot flushes, also called hot flashes, night sweats, sleep trouble, and mood shifts can happen. Some people have few of these. "
            "Pregnancy is still possible during perimenopause. Vaginal dryness can make sex uncomfortable. "
            "A clinician can talk through options. Specialist groups now often say menopause hormone therapy, shortened to MHT, or HRT. HerRise does not confirm menopause, does not recommend hormones, and does not name a product."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-menopause",
        title="গরম লাগা ও চক্রের বদল — এটা কি মেনোপজ?",
        language="bn",
        source_title="WHO fact sheet: Menopause",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menopause",
        text=(
            "মেনোপজ সেই সময় যখন মাসিক থেমে যায় এবং নিজের ডিম্বাণু দিয়ে গর্ভ আর প্রত্যাশিত থাকে না। এটি প্রায়ই মধ্যবয়সে আসে। "
            "পেরিমেনোপজ তার আগের পরিবর্তনের সময়। মাসিক বদলাতে পারে। গরম ঝলক, রাতে ঘাম, ঘুমের কষ্ট, এবং মেজাজ বদল হতে পারে। কারও এগুলো কম থাকে। "
            "পেরিমেনোপজেও গর্ভ সম্ভব। যোনি শুষ্ক হলে সহবাস অস্বস্তিকর হতে পারে। "
            "একজন স্বাস্থ্যকর্মী বিকল্প নিয়ে কথা বলতে পারেন। বিশেষজ্ঞ দল এখন এই সময়ের হরমোন চিকিৎসাকে এমএইচটি বা এইচআরটি বলে। HerRise মেনোপজ নিশ্চিত করে না, হরমোন সাজেস্ট করে না, এবং কোনো পণ্যের নাম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-hpv",
        title="What is HPV, and why do people talk about screening?",
        language="en",
        source_title="WHO fact sheet: Cervical cancer",
        source_url="https://www.who.int/news-room/fact-sheets/detail/cervical-cancer",
        text=(
            "HPV means human papillomavirus. It is a common virus passed by skin contact, often during sex. Most infections clear without a person noticing. "
            "A lasting infection with some types is the main reason cervical cells can become cervical cancer over many years. "
            "Cervical screening, sometimes called a smear or an HPV test, looks for changes before illness. Vaccination is offered in many programmes. "
            "In May 2026, WHO published guidance that HPV DNA genotyping can help a screening programme decide who needs faster follow-up. "
            "HerRise does not set a screening age or a timetable, and it cannot read a test result. Ask what is available where you live."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-hpv",
        title="এইচপিভি কী, আর স্ক্রিনিং নিয়ে কেন কথা হয়?",
        language="bn",
        source_title="WHO fact sheet: Cervical cancer",
        source_url="https://www.who.int/news-room/fact-sheets/detail/cervical-cancer",
        text=(
            "এইচপিভি মানে হিউম্যান প্যাপিলোমাভাইরাস। এটি একটি সাধারণ ভাইরাস, প্রায়ই যৌন সংস্পর্শে ছড়ায়। বেশিরভাগ সংক্রমণ নিজে থেকেই কমে যায়। "
            "কিছু ধরন দীর্ঘদিন থাকলে অনেক বছর পরে জরায়ুমুখের কোষ জরায়ুমুখের ক্যান্সারে যেতে পারে। "
            "স্ক্রিনিং, যাকে স্মিয়ার বা এইচপিভি পরীক্ষাও বলে, অসুখের আগে পরিবর্তন খোঁজে। অনেক কর্মসূচিতে টিকা থাকে। "
            "মে ২০২৬-এ WHO একটি নির্দেশিকা প্রকাশ করে, যেখানে এইচপিভি ডিএনএ জিনোটাইপিং স্ক্রিনিং কর্মসূচিকে দ্রুত ফলোআপ ঠিক করতে সাহায্য করে। "
            "HerRise স্ক্রিনিংয়ের বয়স বা সময়সূচি দেয় না এবং পরীক্ষার ফল পড়ে না। আপনার এলাকায় কী আছে তা জিজ্ঞাসা করুন।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-contraception",
        title="What does contraception mean in plain language?",
        language="en",
        source_title="WHO fact sheet: Family planning",
        source_url="https://www.who.int/news-room/fact-sheets/detail/family-planning-contraception",
        text=(
            "Contraception, also called birth control, is how people reduce the chance of pregnancy. "
            "Methods include condoms, pills, implants, injections, and an intrauterine device. They differ in how long they last and what they ask of the user. "
            "A condom, used the whole time, also lowers the chance of many sexually transmitted infections. Other methods do not do that. "
            "A clinician matches a method to the person. HerRise does not choose one and does not explain how to take a pill."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-contraception",
        title="গর্ভনিরোধ সাধারণ ভাষায় কী বোঝায়?",
        language="bn",
        source_title="WHO fact sheet: Family planning",
        source_url="https://www.who.int/news-room/fact-sheets/detail/family-planning-contraception",
        text=(
            "গর্ভনিরোধ এমন উপায় যা গর্ভের সম্ভাবনা কমায়। কনডম, বড়ি, ইমপ্ল্যান্ট, ইনজেকশন, এবং জরায়ুর ভেতরের ডিভাইস এর মধ্যে আছে। "
            "কতদিন কাজ করে এবং ব্যবহারকারীকে কী করতে হয়, তা আলাদা। "
            "পুরো সময় কনডম ব্যবহার করলে অনেক যৌনবাহিত সংক্রমণের সম্ভাবনাও কমে। অন্য পদ্ধতি সেটা করে না। "
            "একজন স্বাস্থ্যকর্মী ব্যক্তির সঙ্গে মিলিয়ে পদ্ধতি ঠিক করেন। HerRise একটি বেছে দেয় না এবং বড়ি খাওয়ার নিয়ম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-uti",
        title="Burning when I pee — could it be a UTI?",
        language="en",
        source_title="CDC: Urinary tract infection basics",
        source_url="https://www.cdc.gov/uti/about/",
        text=(
            "A UTI, or urinary tract infection, happens when bacteria enter the urinary tract. A bladder infection is the usual kind. "
            "Burning when you urinate, needing to urinate often, or pressure low in the belly can happen. A UTI is not a sexually transmitted infection, though sex can raise the chance. "
            "Fever, back pain, or vomiting can mean the kidneys are involved and need prompt care. "
            "Drinking water and urinating after sex are everyday habits, not a cure. A clinician decides on a test and any medicine. HerRise cannot confirm a UTI."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-uti",
        title="প্রস্রাবে জ্বালা — এটা কি মূত্রনালির সংক্রমণ?",
        language="bn",
        source_title="CDC: Urinary tract infection basics",
        source_url="https://www.cdc.gov/uti/about/",
        text=(
            "ইউটিআই বা মূত্রনালির সংক্রমণ হয় যখন ব্যাকটেরিয়া মূত্রনালিতে ঢোকে। মূত্রথলির সংক্রমণই সচরাচর। "
            "প্রস্রাবে জ্বালা, বারবার প্রস্রাব, বা তলপেটে চাপ হতে পারে। এটি যৌনবাহিত সংক্রমণ নয়, যদিও যৌন মিলনে সম্ভাবনা বাড়তে পারে। "
            "জ্বর, পিঠে যন্ত্রণা, বা বমি হলে কিডনি জড়িত হতে পারে এবং দ্রুত সেবা দরকার। "
            "পানি পান এবং সহবাসের পর প্রস্রাব সাধারণ অভ্যাস, নিরাময় নয়। পরীক্ষা ও ওষুধ স্বাস্থ্যকর্মী ঠিক করেন। HerRise ইউটিআই নিশ্চিত করে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-discharge",
        title="Is this vaginal discharge normal or a warning?",
        language="en",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "Vaginal discharge is fluid from the vagina. A small amount can be part of an ordinary cycle and can change across the month. "
            "Itching, a strong new smell, or a color that is new for you should be checked. Those changes do not name the cause. "
            "HerRise cannot tell yeast, bacterial vaginosis, or an infection apart. A clinician can examine and test."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-discharge",
        title="এই যোনিস্রাব কি স্বাভাবিক, নাকি সতর্কতা?",
        language="bn",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "যোনিস্রাব যোনি থেকে আসা তরল। অল্প পরিমাণ সাধারণ চক্রের অংশ হতে পারে এবং মাস জুড়ে বদলাতে পারে। "
            "চুলকানি, নতুন তীব্র গন্ধ, বা আপনার জন্য নতুন রং দেখা দিলে পরীক্ষা করান। এতে কারণের নাম হয় না। "
            "HerRise ইস্ট, ব্যাকটেরিয়াল ভ্যাজিনোসিস, বা সংক্রমণ আলাদা করতে পারে না। একজন স্বাস্থ্যকর্মী দেখে পরীক্ষা করতে পারেন।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-sti",
        title="What should I know about sexually transmitted infections?",
        language="en",
        source_title="WHO fact sheet: Sexually transmitted infections",
        source_url="https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
        text=(
            "An STI is a sexually transmitted infection, passed mainly during sex, including anal or oral contact. Some can also pass during pregnancy or birth. "
            "Many STIs cause no symptom. A sore or lower belly pain is a reason to test, not a reason to guess the name. "
            "Condoms lower the chance when they are used the whole time. Partners may need testing too. "
            "HerRise cannot tell you whether you have an STI and cannot name a treatment."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-sti",
        title="যৌনবাহিত সংক্রমণ নিয়ে কী জানা দরকার?",
        language="bn",
        source_title="WHO fact sheet: Sexually transmitted infections",
        source_url="https://www.who.int/news-room/fact-sheets/detail/sexually-transmitted-infections-(stis)",
        text=(
            "এসটিআই যৌনবাহিত সংক্রমণ, মূলত যোনি, পায়ু, বা মুখের যৌন সংস্পর্শে ছড়ায়। কিছু গর্ভ বা জন্মের সময়ও যেতে পারে। "
            "অনেক এসটিআইতে কোনো উপসর্গ থাকে না। নতুন স্রাব, ঘা, বা তলপেটে ব্যথা হলে নাম অনুমান নয়, পরীক্ষা দরকার। "
            "পুরো সময় কনডম ব্যবহার করলে সম্ভাবনা কমে। সঙ্গীরও পরীক্ষা লাগতে পারে। "
            "HerRise আপনার এসটিআই আছে কি না বলে না এবং চিকিৎসার নাম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-miscarriage",
        title="Bleeding in pregnancy — what is miscarriage education?",
        language="en",
        source_title="Office on Women's Health: Pregnancy complications",
        source_url="https://womenshealth.gov/pregnancy/youre-pregnant-now-what/pregnancy-complications",
        text=(
            "A miscarriage is a pregnancy loss that happens on its own before the pregnancy can continue. "
            "Bleeding and cramping can be signs. Light spotting does not always mean a loss. Any bleeding in pregnancy should be told to a clinician. "
            "Grief is a valid response, and support from people you trust matters. "
            "HerRise cannot confirm a loss and does not describe a procedure."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-miscarriage",
        title="গর্ভাবে রক্তপাত — মিসক্যারেজ শিক্ষা কী বলে?",
        language="bn",
        source_title="Office on Women's Health: Pregnancy complications",
        source_url="https://womenshealth.gov/pregnancy/youre-pregnant-now-what/pregnancy-complications",
        text=(
            "মিসক্যারেজ এমন গর্ভক্ষয় যা নিজে থেকেই হয়, গর্ভ আর এগোতে না পারার আগে। "
            "রক্তপাত ও পেট কামড়ানো লক্ষণ হতে পারে। হালকা ফোঁটা মানেই ক্ষয় নয়। গর্ভে যেকোনো রক্তপাত স্বাস্থ্যকর্মীকে জানান। "
            "শোক স্বাভাবিক প্রতিক্রিয়া, এবং বিশ্বাসী মানুষের সাহচর্য দরকার। "
            "HerRise ক্ষয় নিশ্চিত করে না এবং কোনো প্রক্রিয়ার বিবরণ দেয় না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-ovulation",
        title="When might ovulation fall in a cycle?",
        language="en",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "Ovulation is the release of an egg from an ovary. In many cycles it happens near the middle, and the fertile window is the days around that release. "
            "Timing is not the same every cycle. Cervical mucus can become clearer and more stretchy near ovulation. A calendar alone does not prove fertility. "
            "If pregnancy is not happening after many months of trying, a clinician can assess both partners. HerRise cannot say whether you are ovulating."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-ovulation",
        title="চক্রে ডিম্বস্ফোটন কখন হতে পারে?",
        language="bn",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "ডিম্বস্ফোটন মানে ডিম্বাশয় থেকে একটি ডিম্বাণু বের হওয়া। অনেক চক্রে এটি মাঝামাঝি হয়, এবং উর্বর দিনগুলো সেই সময়ের আশপাশে। "
            "প্রতি চক্রে সময় এক হয় না। ডিম্বস্ফোটনের কাছে জরায়ুমুখের শ্লেষ্মা পরিষ্কার ও টানটান হতে পারে। শুধু ক্যালেন্ডার উর্বরতার প্রমাণ নয়। "
            "অনেক মাস চেষ্টার পর গর্ভ না হলে দুজনকেই একজন স্বাস্থ্যকর্মী দেখতে পারেন। HerRise আপনি ডিম্বস্ফোটন করছেন কি না বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-breastfeed",
        title="Breastfeeding feels hard — what is ordinary to expect?",
        language="en",
        source_title="WHO fact sheet: Infant and young child feeding",
        source_url="https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding",
        text=(
            "Breastfeeding is feeding a baby at the breast or with expressed breast milk. Health authorities describe exclusive breastfeeding as breast milk alone for about the first six months, then other foods while breastfeeding continues. "
            "A good latch means the baby takes a wide mouthful and feeding is not sharply sore after the first days. "
            "A lactation counsellor or a clinician can help with supply, pain, or a baby who is not gaining. HerRise cannot judge a feeding problem."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-breastfeed",
        title="স্তন্যদান কঠিন লাগছে — সাধারণত কী আশা করা যায়?",
        language="bn",
        source_title="WHO fact sheet: Infant and young child feeding",
        source_url="https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding",
        text=(
            "স্তন্যদান মানে শিশুকে স্তনে বা বের করা বুকের দুধ খাওয়ানো। স্বাস্থ্য কর্তৃপক্ষ প্রায় প্রথম ছয় মাস শুধু বুকের দুধ, তারপর অন্য খাবারের সঙ্গে স্তন্যদান চালিয়ে যাওয়াকে বর্ণনা করে। "
            "ভালো লাচ মানে শিশু চওড়া মুখে স্তন নেয় এবং প্রথম কয়েক দিন পর খাওয়ানো তীব্র ব্যথা করে না। "
            "দুধের পরিমাণ, ব্যথা, বা ওজন না বাড়লে ল্যাকটেশন কাউন্সেলর বা স্বাস্থ্যকর্মী সাহায্য করতে পারেন। HerRise খাওয়ানোর সমস্যা বিচার করে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-postpartum",
        title="The weeks after birth feel overwhelming — what helps?",
        language="en",
        source_title="WHO fact sheet: Maternal mortality",
        source_url="https://www.who.int/news-room/fact-sheets/detail/maternal-mortality",
        text=(
            "Postpartum means the weeks after birth. Bleeding, called lochia, is expected at first and should ease. A postnatal check is part of care. A clinician sets the timing. "
            "Soaking a pad very quickly, fever, a severe headache, trouble breathing, or chest pain after birth needs urgent help. In Bangladesh call 999. "
            "Sadness that does not lift, or thoughts of harm, also needs a person and a clinician, not an app. "
            "HerRise cannot judge recovery after birth."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-postpartum",
        title="প্রসবের পরের সপ্তাহ ভারী লাগে — কী জানা দরকার?",
        language="bn",
        source_title="WHO fact sheet: Maternal mortality",
        source_url="https://www.who.int/news-room/fact-sheets/detail/maternal-mortality",
        text=(
            "প্রসবের পরের সপ্তাহকে পোস্টপার্টাম বলে। শুরুতে লোচিয়া নামের রক্তপাত থাকে এবং তা কমতে থাকে। প্রসবপরবর্তী চেক যত্নের অংশ। সময় স্বাস্থ্যকর্মী ঠিক করেন। "
            "প্যাড খুব দ্রুত ভিজে গেলে, জ্বর, তীব্র মাথাব্যথা, শ্বাসকষ্ট, বা প্রসবের পর বুকে ব্যথা হলে জরুরি সাহায্য দরকার। বাংলাদেশে ৯৯৯। "
            "মন খারাপ না কমলে, বা ক্ষতির কথা মনে হলে, অ্যাপ নয়, মানুষ ও স্বাস্থ্যকর্মী দরকার। "
            "HerRise প্রসবের পর সুস্থতা বিচার করে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-sexpain",
        title="Sex hurts — what education says without diagnosing?",
        language="en",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "Pain during sex, sometimes called dyspareunia, can come from dryness, a muscle spasm, an infection, or another pelvic condition. "
            "Painful intercourse is not something to push through. Lubricant can help dryness, and that still is not a diagnosis. "
            "A clinician can examine you in private. You can ask for a pause at any time. "
            "HerRise cannot name the reason for pain during intercourse."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-sexpain",
        title="সহবাসে ব্যথা — নির্ণয় ছাড়া শিক্ষা কী বলে?",
        language="bn",
        source_title="WHO topic: Sexual and reproductive health",
        source_url="https://www.who.int/health-topics/sexual-and-reproductive-health-and-rights",
        text=(
            "সহবাসে ব্যথা শুষ্কতা, পেশির টান, সংক্রমণ, বা অন্য একটি তলপেটের কারণে হতে পারে। "
            "এটা সহ্য করে যাওয়ার বিষয় নয়। লুব্রিক্যান্ট শুষ্কতায় সাহায্য করতে পারে, তবু সেটা রোগ নির্ণয় নয়। "
            "একজন স্বাস্থ্যকর্মী একান্তে পরীক্ষা করতে পারেন। যেকোনো সময় থামতে বলা যায়। "
            "HerRise সহবাসের ব্যথার কারণের নাম বলে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-hygiene",
        title="Which menstrual products fit an ordinary day?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "Menstrual hygiene means changing a pad, tampon, cup, or clean cloth before it is soaked, washing hands, and washing the vulva with water. "
            "Scented washes inside the vagina are not needed and can irritate. A tampon or cup should not stay in all day. "
            "Products differ by cost and comfort. None of them is shameful. "
            "A rash, a bad smell that is new, or fever with a product left in too long should be checked by a clinician."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-hygiene",
        title="সাধারণ দিনে কোন মাসিক সামগ্রী মানায়?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "মাসিকের পরিচ্ছন্নতা মানে প্যাড, ট্যাম্পন, কাপ, বা পরিষ্কার কাপড় ভিজে যাওয়ার আগে বদলানো, হাত ধোয়া, এবং ভালভা পানি দিয়ে ধোয়া। "
            "যোনির ভেতরে সুগন্ধি ধোয়ার দরকার নেই, তাতে জ্বালা করতে পারে। ট্যাম্পন বা কাপ সারাদিন ভেতরে রাখা উচিত নয়। "
            "সামগ্রীর দাম ও আরাম আলাদা। কোনোটা লজ্জার নয়। "
            "র‍্যাশ, নতুন দুর্গন্ধ, বা সামগ্রী বেশিক্ষণ থাকলে জ্বর হলে স্বাস্থ্যকর্মীকে দেখান।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-poi",
        title="Periods stopped early — what is premature ovarian insufficiency?",
        language="en",
        source_title="WHO news, 16 October 2026: early menopause",
        source_url="https://www.who.int/news/item/16-10-2026-early-menopause--why-better-research-and-global-guidance-matter-for-women-s-health",
        text=(
            "Premature ovarian insufficiency, shortened to POI, means the ovaries slow or stop their usual work well before midlife. People also call this early menopause. "
            "Periods can stop, and sudden heat or sleep trouble can start at a younger age. "
            "In October 2026, WHO said research and a global guideline are still needed, so advice can differ from country to country. "
            "HerRise does not set an age and cannot confirm POI."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-poi",
        title="মাসিক তাড়াতাড়ি বন্ধ — অকাল ডিম্বাশয় অক্ষমতা কী?",
        language="bn",
        source_title="WHO news, 16 October 2026: early menopause",
        source_url="https://www.who.int/news/item/16-10-2026-early-menopause--why-better-research-and-global-guidance-matter-for-women-s-health",
        text=(
            "পিওআই বা অকাল ডিম্বাশয় অক্ষমতা মানে ডিম্বাশয় মধ্যবয়সের অনেক আগেই স্বাভাবিক কাজ কমিয়ে দেয়। অনেকে একে আগাম মেনোপজ বলে। "
            "মাসিক থেমে যেতে পারে, এবং কম বয়সে হঠাৎ গরম বা ঘুমের কষ্ট শুরু হতে পারে। "
            "অক্টোবর ২০২৬-এ WHO বলেছে, গবেষণা এবং একটি বৈশ্বিক নির্দেশিকা এখনও দরকার, তাই দেশভেদে পরামর্শ আলাদা হতে পারে। "
            "HerRise কোনো বয়স ঠিক করে না এবং পিওআই নিশ্চিত করে না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-pph",
        title="Heavy bleeding after birth — why is that urgent?",
        language="en",
        source_title="WHO news, 5 October 2025: postpartum haemorrhage",
        source_url="https://www.who.int/news/item/05-10-2025-global-health-agencies-issue-new-recommendations-to-help-end-deaths-from-postpartum-haemorrhage",
        text=(
            "PPH means haemorrhage after childbirth: excessive bleeding after the baby is born. "
            "In October 2025, WHO, FIGO and the International Confederation of Midwives told clinicians to measure blood loss and act earlier, rather than waiting until bleeding is already severe. "
            "HerRise cannot measure blood loss and cannot name a medicine. "
            "Bleeding that soaks clothes quickly after the birth is urgent. In Bangladesh call 999."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-pph",
        title="প্রসবের পর অনেক রক্ত — কেন জরুরি?",
        language="bn",
        source_title="WHO news, 5 October 2025: postpartum haemorrhage",
        source_url="https://www.who.int/news/item/05-10-2025-global-health-agencies-issue-new-recommendations-to-help-end-deaths-from-postpartum-haemorrhage",
        text=(
            "পিপিএইচ মানে প্রসবোত্তর রক্তক্ষরণ, অর্থাৎ শিশু জন্মানোর পর অতিরিক্ত রক্তপাত। "
            "অক্টোবর ২০২৫-এ WHO, FIGO এবং আন্তর্জাতিক ধাত্রী সংঘ স্বাস্থ্যকর্মীদের রক্তের পরিমাণ মেপে আরও আগে পদক্ষেপ নিতে বলেছে, রক্তপাত ভয়ংকর হওয়া পর্যন্ত অপেক্ষা না করে। "
            "HerRise রক্তের পরিমাণ মাপে না এবং ওষুধের নাম বলে না। "
            "জন্মের পর কাপড় দ্রুত ভিজে গেলে সেটা জরুরি। বাংলাদেশে ৯৯৯।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-adeno",
        title="Painful heavy periods — what is adenomyosis?",
        language="en",
        source_title="NHS: Adenomyosis",
        source_url="https://www.nhs.uk/conditions/adenomyosis/",
        text=(
            "Adenomyosis means the lining of the uterus grows into the muscle wall of the uterus. "
            "It can bring painful periods, heavy periods, a heavy feeling in the pelvis, and pain with sex. Some people have no symptoms. "
            "It is different from endometriosis, where similar tissue grows outside the uterus. "
            "A clinician assesses it, sometimes with a scan. HerRise cannot confirm adenomyosis and does not choose a treatment."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-adeno",
        title="ব্যথায় ভরা ভারী মাসিক — অ্যাডেনোমায়োসিস কী?",
        language="bn",
        source_title="NHS: Adenomyosis",
        source_url="https://www.nhs.uk/conditions/adenomyosis/",
        text=(
            "অ্যাডেনোমায়োসিস মানে জরায়ুর আস্তরণ জরায়ুর পেশির দেয়ালের ভেতরে গজায়। "
            "এতে মাসিকের ব্যথা, বেশি রক্ত, তলপেটে ভারী ভাব, এবং সহবাসে কষ্ট হতে পারে। কারও কোনো উপসর্গ থাকে না। "
            "এটি এন্ডোমেট্রিওসিস থেকে আলাদা। এন্ডোমেট্রিওসিসে একই রকম টিস্যু জরায়ুর বাইরে গজায়। "
            "একজন স্বাস্থ্যকর্মী দেখেন, কখনও স্ক্যান দিয়ে। HerRise অ্যাডেনোমায়োসিস নিশ্চিত করে না এবং চিকিৎসা বেছে দেয় না।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-meals",
        title="What can I put on my plate on an ordinary day?",
        language="en",
        source_title="WHO fact sheet: Healthy diet",
        source_url="https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
        text=(
            "A simple plate is rice or roti, lentils or an egg or a small piece of fish, and some vegetables.\n\n"
            "Morning can be a banana or another fruit with yogurt, or puffed rice with milk if you drink milk. Midday can be rice, dal, and one cooked vegetable. Evening can follow the same pattern, with less oil.\n\n"
            "On bleeding days, keep the same plate and add a food that contains iron, such as lentils, a leafy green, or an egg. Drink water through the day. This does not treat heavy bleeding and it does not change a cycle.\n\n"
            "These are ordinary meal ideas, not a diet plan. A clinician or a nutrition specialist can advise you if you have a specific health need."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-meals",
        title="সাধারণ দিনে প্লেটে কী রাখতে পারি?",
        language="bn",
        source_title="WHO fact sheet: Healthy diet",
        source_url="https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
        text=(
            "একটি সহজ প্লেটে ভাত বা রুটি, ডাল বা ডিম বা একটু মাছ, এবং কিছু শাকসবজি থাকে।\n\n"
            "সকালে কলা বা অন্য ফল দইয়ের সঙ্গে খেতে পারেন। দুধ খেলে চিঁড়া দুধেও হয়। দুপুরে ভাত, ডাল, এবং একটা রান্না করা তরকারি। সন্ধ্যায় একই ধরন, তেলে একটু কম।\n\n"
            "রক্তপাতের দিনে একই প্লেট রাখুন, এবং লোহা আছে এমন খাবার যোগ করুন, যেমন ডাল, শাক, বা ডিম। দিনে পানি পান করুন। এতে বেশি রক্তের চিকিৎসা হয় না এবং চক্র বদলায় না।\n\n"
            "এগুলো সাধারণ খাবারের ধারণা, কোনো ডায়েট পরিকল্পনা নয়। নির্দিষ্ট প্রয়োজন থাকলে একজন স্বাস্থ্যকর্মী বা পুষ্টিবিদের কাছে যান।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-comfort",
        title="Period day hurts — what comfort steps are safe to try?",
        language="en",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "On a sore day, warmth, rest, water, and a slow stretch are comfort steps. They are not medicine, and they do not treat a condition.\n\n"
            "Lay a warm cloth or a hot-water bottle on the lower belly, over clothes, and keep it warm rather than scalding. Lie on your side if that feels easier. Sip water. Walk slowly in the room if you feel stiff.\n\n"
            "A herbal drink or a home mix that someone says will stop pain or fix a cycle is not a remedy this app can support. HerRise does not name a pain medicine.\n\n"
            "If pain stops school or work, or you feel faint, talk with a clinician in person. In Bangladesh, 16263 is the government health window and 999 is for an emergency."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-comfort",
        title="মাসিকের দিনে কষ্ট — কোন স্বস্তির ধাপ চেষ্টা করা যায়?",
        language="bn",
        source_title="WHO fact sheet: Menstrual health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/menstrual-health",
        text=(
            "কষ্টের দিনে গরম সেক, বিশ্রাম, পানি, এবং আলতো করে শরীর মেলে নেওয়া স্বস্তির ধাপ। এগুলো ওষুধ নয়, এবং কোনো অবস্থার চিকিৎসা নয়।\n\n"
            "তলপেটে কাপড়ের ওপর গরম কাপড় বা গরম পানির ব্যাগ রাখুন। গরম যেন পোড়ায়, এমন করবেন না। শুয়ে থাকতে সুবিধা হলে একপাশে শুয়ে থাকুন। পানি চুমুক দিন। শরীর শক্ত লাগলে ঘরের ভেতরে আস্তে হাঁটুন।\n\n"
            "কেউ যদি বলে কোনো গাছের রস বা ঘরোয়া মিশ্রণ ব্যথা থামাবে বা চক্র ঠিক করবে, এই অ্যাপ সেই কথা সমর্থন করে না। HerRise ব্যথার ওষুধের নাম বলে না।\n\n"
            "ব্যথায় স্কুল বা কাজ বন্ধ হলে, বা মাথা ঘুরে অজ্ঞান লাগলে, সরাসরি একজন স্বাস্থ্যকর্মীর কাছে যান। বাংলাদেশে স্বাস্থ্য বাতায়ন ১৬২৬৩, জরুরি অবস্থায় ৯৯৯।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-walk",
        title="Too tired to exercise — does a short walk still count?",
        language="en",
        source_title="WHO fact sheet: Physical activity",
        source_url="https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        text=(
            "A short walk on most days is a general habit for the body and for mood. It is not a treatment, and it does not promise a regular period.\n\n"
            "Walk at a pace where you can still talk. Use shoes you already own. On bleeding days, a slower walk still counts, and rest is also allowed. Stop if you feel dizzy or if pain is sharp.\n\n"
            "This is not an exercise plan. A clinician can tell you if a health condition means some movement should wait."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-walk",
        title="ব্যায়াম করতে ক্লান্ত — একটু হাঁটাও কি হাঁটা?",
        language="bn",
        source_title="WHO fact sheet: Physical activity",
        source_url="https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        text=(
            "বেশিরভাগ দিন একটু হাঁটা শরীর ও মনের জন্য একটি সাধারণ অভ্যাস। এটি চিকিৎসা নয়, এবং মাসিক নিয়মিত হবে এমন কথা দেয় না।\n\n"
            "এমন গতিতে হাঁটুন যেন কথা বলা যায়। যে জুতা আছে, তাই পরুন। রক্তপাতের দিনে আরও আস্তে হাঁটাও হাঁটা, এবং বিশ্রামও ঠিক আছে। মাথা ঘুরলে বা ব্যথা তীক্ষ্ণ হলে থামুন।\n\n"
            "এটি কোনো ব্যায়ামের পরিকল্পনা নয়। কোনো স্বাস্থ্য অবস্থায় নড়াচড়া আগে বন্ধ রাখতে হবে কি না, তা একজন স্বাস্থ্যকর্মী বলতে পারেন।"
            + _CLOSE_BN
        ),
    ),
    TeachingNote(
        id="en-sleep",
        title="I cannot sleep at night — what can make evenings quieter?",
        language="en",
        source_title="WHO fact sheet: Mental health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
        text=(
            "Sleep is part of an ordinary day. Going to bed and waking near the same time can make the next day easier. It does not regulate a menstrual cycle, and it is not a treatment.\n\n"
            "A quieter evening can mean dimmer lights, the phone away from the pillow, and a cooler room if you have one. If sleep does not come, sit up for a few minutes, then try again.\n\n"
            "Very little sleep, or sleepiness that makes a daily task unsafe, is a reason to talk with a clinician. HerRise cannot explain why you are not sleeping."
            + _CLOSE
        ),
    ),
    TeachingNote(
        id="bn-sleep",
        title="রাতে ঘুম আসে না — সন্ধ্যা কীভাবে শান্ত করা যায়?",
        language="bn",
        source_title="WHO fact sheet: Mental health",
        source_url="https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response",
        text=(
            "ঘুম একটি সাধারণ দিনের অংশ। কাছাকাছি সময়ে শুয়ে কাছাকাছি সময়ে ওঠা পরের দিনকে সহজ করতে পারে। এতে মাসিক চক্র নিয়ন্ত্রিত হয় না, এবং এটি চিকিৎসা নয়।\n\n"
            "শান্ত সন্ধ্যা মানে আলো একটু কমিয়ে রাখা, ফোন বালিশ থেকে দূরে রাখা, এবং ঘর ঠান্ডা রাখতে পারলে রাখা। ঘুম না এলে কয়েক মিনিট উঠে বসুন, তারপর আবার চেষ্টা করুন।\n\n"
            "ঘুম খুব কম হলে, বা ঘুমের কারণে দৈনন্দিন কাজ বিপজ্জনক হলে, একজন স্বাস্থ্যকর্মীর সঙ্গে কথা বলুন। HerRise আপনার ঘুম না হওয়ার কারণ বলে না।"
            + _CLOSE_BN
        ),
    ),
)


def candidates(language: str) -> list[Candidate]:
    chosen = language if language in ("bn", "en") else "en"
    return [
        Candidate(
            id=note.id,
            document_id=note.id,
            title=note.title,
            publisher=_PUBLISHER,
            source_url=note.source_url,
            text=note.text,
            language=note.language,
            embedding=None,
        )
        for note in NOTES
        if note.language == chosen
    ]
