from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

PLUM = RGBColor(0x43, 0x26, 0x3F)
IVORY = RGBColor(0xFB, 0xF7, 0xF4)
MUTED = RGBColor(0x6B, 0x5C, 0x66)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x2F, 0x22, 0x32)
LINE = RGBColor(0xE8, 0xDE, 0xE4)


def solid(shape, rgb):
    shape.fill.solid()
    shape.fill.fore_color.rgb = rgb
    shape.line.fill.background()


def add_bg(slide):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    solid(shape, IVORY)
    sp_tree = slide.shapes._spTree
    sp = shape._element
    sp_tree.remove(sp)
    sp_tree.insert(2, sp)


def add_accent_bar(slide):
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(0.18), prs.slide_height)
    solid(bar, PLUM)


def add_footer(slide, who, num, total=18):
    box = slide.shapes.add_textbox(Inches(0.5), Inches(7.05), Inches(10), Inches(0.35))
    run = box.text_frame.paragraphs[0].add_run()
    run.text = f"HerRise Health  ·  {who}  ·  Capstone DIU  ·  {num}/{total}"
    run.font.size = Pt(11)
    run.font.color.rgb = MUTED
    nbox = slide.shapes.add_textbox(Inches(11.5), Inches(7.05), Inches(1.5), Inches(0.35))
    np = nbox.text_frame.paragraphs[0]
    np.alignment = PP_ALIGN.RIGHT
    nr = np.add_run()
    nr.text = f"{num:02d}"
    nr.font.size = Pt(12)
    nr.font.bold = True
    nr.font.color.rgb = PLUM


def set_run(paragraph, text, size=18, bold=False, color=INK):
    paragraph.clear()
    run = paragraph.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Calibri"


def add_title(slide, title, subtitle=None, top=0.35):
    t = slide.shapes.add_textbox(Inches(0.55), Inches(top), Inches(12.2), Inches(0.7))
    set_run(t.text_frame.paragraphs[0], title, 32, True, PLUM)
    if subtitle:
        s = slide.shapes.add_textbox(Inches(0.55), Inches(top + 0.65), Inches(12.2), Inches(0.45))
        set_run(s.text_frame.paragraphs[0], subtitle, 16, False, MUTED)


def add_bullets(slide, items, left=0.55, top=1.4, width=12.2, height=5.2, size=18):
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = box.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(10)
        set_run(p, "•  " + item, size, False, INK)


def add_cards(slide, cards, top=1.5, height=4.6):
    n = len(cards)
    gap = 0.25
    left0 = 0.55
    usable = 12.2
    w = (usable - gap * (n - 1)) / n
    for i, (title, body) in enumerate(cards):
        x = left0 + i * (w + gap)
        shape = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(top), Inches(w), Inches(height)
        )
        solid(shape, WHITE)
        shape.line.color.rgb = LINE
        tb = slide.shapes.add_textbox(Inches(x + 0.2), Inches(top + 0.25), Inches(w - 0.4), Inches(height - 0.4))
        tf = tb.text_frame
        tf.word_wrap = True
        set_run(tf.paragraphs[0], title, 18, True, PLUM)
        p = tf.add_paragraph()
        p.space_before = Pt(12)
        set_run(p, body, 14, False, MUTED)


def new_slide(who, num):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    add_bg(slide)
    add_accent_bar(slide)
    add_footer(slide, who, num)
    return slide


# Shreestha 1-6
s = new_slide("Presented by Shreestha", 1)
add_title(s, "HerRise Health", "AI-supported women’s health education and wellness  ·  Bangladesh")
box = s.shapes.add_textbox(Inches(0.55), Inches(2.0), Inches(12), Inches(4.2))
tf = box.text_frame
tf.word_wrap = True
set_run(tf.paragraphs[0], "Bangla-first private wellness logging, educational notes, and verified care discovery.", 20)
p = tf.add_paragraph()
p.space_before = Pt(18)
set_run(p, "Presented to: Md. Mahedi Hassan  ·  Lecturer (Senior Scale), Dept. of SWE, DIU", 16, False, MUTED)
p = tf.add_paragraph()
p.space_before = Pt(22)
set_run(p, "Team", 14, True, PLUM)
for line in [
    "Shreestha Pallabi Hossain (232-35-668) — Product / Next.js / education UX",
    "Md. Gaddafi (232-35-678) — Cycle & symptoms / quality",
    "Md. Rafsan (232-35-676) — Library & care (Vite demo)",
]:
    p = tf.add_paragraph()
    p.space_before = Pt(6)
    set_run(p, line, 15)
p = tf.add_paragraph()
p.space_before = Pt(20)
set_run(p, "GitHub: github.com/ShreesthaHossain/Her_Rise_Health   ·   Branch: Shreestha_668", 13, False, MUTED)

s = new_slide("Shreestha", 2)
add_title(s, "The opportunity", "Women deserve health information that feels accessible.")
add_cards(
    s,
    [
        ("01  Information overload", "Advice is scattered across websites and social platforms."),
        ("02  Sensitive conversations", "Stigma and discomfort make personal questions harder to ask."),
        ("03  Fragmented tracking", "Periods, symptoms, and wellness notes stay disconnected."),
        ("04  Finding local support", "People need clear routes to real healthcare resources."),
    ],
    top=1.45,
)

s = new_slide("Shreestha", 3)
add_title(s, "Our solution", "One thoughtful space. Four clear pathways.")
add_bullets(
    s,
    [
        "Self-care tools and educational guidance — without acting as a doctor.",
        "Track: private period, symptom, and wellness logs.",
        "Learn: Bangla + English health library and note-grounded Ask AI.",
        "Find care: verified provider directory with published contacts only.",
        "Stay private: records belong to the signed-in account.",
        "Honest limits: estimates are not diagnosis, fertility tests, or contraception.",
    ],
)

s = new_slide("Shreestha", 4)
add_title(s, "Core features", "Designed around everyday health needs.")
add_cards(
    s,
    [
        ("Cycle tracking", "Record period dates, review history, edit and resave entries."),
        ("Symptoms & wellness", "Log concerns, severity, mood, sleep, energy, and stress."),
        ("Health library + Ask AI", "Search educational notes; answers cite sources and refuse diagnosis."),
        ("Find Care", "Browse verified listings and published appointment contacts."),
    ],
    top=1.45,
)

s = new_slide("Shreestha", 5)
add_title(s, "Feature spotlight: Cycle & symptoms", "Record → review → understand, from the user’s own entries.")
add_bullets(
    s,
    [
        "Log a period: start date, optional end date, flow/pain/notes.",
        "Open periods can continue until an end date is saved.",
        "Edit and resave dates from the dashboard or tracker.",
        "Symptom diary: date, category, severity, notes; edit or remove.",
        "Cycle phase strip: menstrual, follicular, ovulation, luteal — with day counts and pregnancy-chance education on hover.",
        "All estimates stay labeled as estimates from logged starts.",
    ],
)

s = new_slide("Shreestha", 6)
add_title(s, "Trusted learning", "A health library connected to educational Ask AI.")
add_cards(
    s,
    [
        (
            "Health library",
            "Menstrual health, PCOS & hormones, pregnancy education, preventive care — Bangla and English. Each note states it is education, not diagnosis.",
        ),
        (
            "Ask HerRise",
            "Questions answered from stored notes with references. Refuses diagnosis and medicine dosing. Advises professional care when appropriate.",
        ),
        ("Safety line", "Not a prescription service. No invented citations. Uncertainty stays visible."),
    ],
    top=1.5,
    height=4.4,
)

# Gaddafi 7-12
s = new_slide("Gaddafi", 7)
add_title(s, "Find services", "From information to real-world healthcare support.")
add_bullets(
    s,
    [
        "Search doctors by name, specialty, branch, and area.",
        "View profiles: chamber address and published visiting hours.",
        "Contact via listed appointment number or official booking link.",
        "Safety principle: published visiting hours ≠ confirmed appointment slots.",
        "Users must confirm directly with the provider.",
        "Directory shows only verification_status = verified records.",
    ],
)

s = new_slide("Gaddafi", 8)
add_title(s, "The experience", "A calmer, more personal wellness dashboard.")
add_bullets(
    s,
    [
        "Today home: greeting, estimated next period, cycle day chips.",
        "Cycle preview calendar with recorded, estimated, and Today markers.",
        "Quick log period sheet; edit existing periods from preview or activity.",
        "Daily check-in: mood, sleep, stress, energy.",
        "Shortcuts to library notes and find-care.",
        "Recent activity list for periods and wellness entries.",
    ],
)

s = new_slide("Gaddafi", 9)
add_title(s, "Design approach", "Built for real life, on any screen.")
add_cards(
    s,
    [
        ("Mobile first", "Comfortable touch controls and compact navigation."),
        ("Bangla + English", "Clear terminology and accessible bilingual content."),
        ("Editorial UI", "Warm ivory, rose, plum, and restrained motifs."),
        ("Accessible by design", "Readable type, contrast, focus states, clear feedback."),
    ],
    top=1.45,
)

s = new_slide("Gaddafi", 10)
add_title(s, "Technology", "A modular full-stack foundation.")
add_cards(
    s,
    [
        ("Next.js", "Responsive product UI — TypeScript, Tailwind, shared components."),
        ("FastAPI", "Secure /api/v1 services for accounts, tracking, library, care."),
        ("Supabase", "Auth + PostgreSQL for profiles and health records."),
        ("Quality", "Pytest, Vitest/Playwright pieces, validation and ownership checks."),
    ],
    top=1.45,
)

s = new_slide("Gaddafi", 11)
add_title(s, "Trust & responsibility", "Healthcare education — not clinical diagnosis.")
add_bullets(
    s,
    [
        "Grounded information: show references; separate evidence from uncertainty.",
        "Private by design: personal logs restricted to their owner.",
        "Clear escalation: when professional or urgent care is appropriate (e.g. 999).",
        "Honest directory data: published hours ≠ booking availability.",
        "Cycle phases and pregnancy-chance bands are educational estimates only — not contraception or a fertility test.",
    ],
)

s = new_slide("Gaddafi", 12)
add_title(s, "Demo story", "A complete user journey in six moments.")
add_bullets(
    s,
    [
        "01 Create account  →  02 Open dashboard",
        "03 Log a period (start/end, edit if needed)",
        "04 Record wellness / symptoms",
        "05 Explore library & Ask AI",
        "06 Find care",
        "Demo rule: show actual saved data and working flows — do not fake successful API actions.",
    ],
)

# Rafsan 13-18
s = new_slide("Rafsan", 13)
add_title(s, "Scope & next steps", "A focused MVP, with room to grow.")
add_cards(
    s,
    [
        (
            "Core MVP (now)",
            "Library & search · Period/symptom/wellness logs · Educational Ask AI · Verified directory · Login, dashboard, privacy controls",
        ),
        (
            "Validation / future",
            "Broader directory verification · Clinician content review · Survey/ethics-approved research · Real-time booking · Premium convenience features",
        ),
    ],
    top=1.6,
    height=4.0,
)

s = new_slide("Rafsan", 14)
add_title(s, "Tracking analytics", "Period history from the user’s own records.")
add_bullets(
    s,
    [
        "Dashboard can summarize logged period history and cycle intervals.",
        "Example insights: average cycle length, average period length, recent regularity.",
        "Uses recorded entries only — helps spot patterns and logging gaps.",
        "Supports reports and dashboard views without claiming a diagnosis.",
        "Exports: CSV / plain PDF for the signed-in person.",
    ],
)

s = new_slide("Rafsan", 15)
add_title(s, "Process flow", "How a user moves through HerRise.")
add_bullets(
    s,
    [
        "1 Register / Login — create account and sign in securely",
        "2 Onboarding — preferences and profile basics",
        "3 Dashboard — personal wellness overview",
        "4 Track health — period, symptoms, wellness",
        "5 Learn & Ask AI — library search or educational question",
        "6 Find support — verified care resources and privacy controls",
        "Core idea: Learn → Track → Understand → Find Support",
    ],
)

s = new_slide("Rafsan", 16)
add_title(s, "System analysis", "Use cases at a glance.")
add_cards(
    s,
    [
        (
            "Adult user",
            "Register/login · Log period/symptoms/wellness · Browse library · Ask educational AI · Search care · Export / request deletion",
        ),
        (
            "System",
            "Authenticate · Store private logs · Serve published notes · Cite sources · Filter verified providers · Enforce ownership",
        ),
        (
            "Admin / reviewer",
            "Roles for admin and medical_reviewer · Publish only after review · Verified care listings only",
        ),
    ],
    top=1.5,
    height=4.4,
)

s = new_slide("Rafsan", 17)
add_title(s, "Team contributions & GitHub", "Feature ownership with repository evidence.")
add_bullets(
    s,
    [
        "Shreestha (232-35-668): Next.js product, Supabase auth, tracking dashboard, library/Ask AI UX, verified care, shared theme — branch Shreestha_668.",
        "Gaddafi (232-35-678): Cycle/symptom UX & validation, tests, quality — PR #4 into Shreestha_668.",
        "Rafsan (232-35-676): Vite Health Library & Care pages, article/facility/chat routers — branch Rafsan_676 / PR #3.",
        "Screenshots: repo home, Branches, Insights → Contributors, PR #3, PR #4, commits on Shreestha_668.",
        "Repo: github.com/ShreesthaHossain/Her_Rise_Health",
    ],
    size=15,
)

s = new_slide("Rafsan", 18)
add_title(s, "HerRise Health", "Healthy women. A healthier Bangladesh.")
box = s.shapes.add_textbox(Inches(0.55), Inches(2.2), Inches(12), Inches(3.8))
tf = box.text_frame
tf.word_wrap = True
set_run(
    tf.paragraphs[0],
    "A thoughtful, accessible digital space for women’s health education, wellness tracking, and healthcare discovery.",
    20,
)
p = tf.add_paragraph()
p.space_before = Pt(28)
set_run(p, "Shreestha  ·  Gaddafi  ·  Rafsan", 18, True, PLUM)
p = tf.add_paragraph()
p.space_before = Pt(14)
set_run(p, "Supervisor: Md. Mahedi Hassan", 16, False, MUTED)
p = tf.add_paragraph()
p.space_before = Pt(6)
set_run(p, "Department of Software Engineering, Daffodil International University", 15, False, MUTED)
p = tf.add_paragraph()
p.space_before = Pt(22)
set_run(p, "Not a clinic. Not a diagnosis. Education and private self-tracking — with clear limits.", 14, False, MUTED)

out = r"D:\SE Study\SE Study\9th Semester\Capstone Project\HerRise\docs\HerRise_Capstone_Presentation.pptx"
prs.save(out)
print(out)
print(len(prs.slides))
