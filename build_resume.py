from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_BREAK

OUT = "output/Muhammad_Adeel_ATS_Resume.docx"

def set_font(run, name="Arial", size=None, bold=None, color=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    if size: run.font.size = Pt(size)
    if bold is not None: run.bold = bold
    if color: run.font.color.rgb = RGBColor(*color)

def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = tcPr.first_child_found_in("w:tcBorders")
    if tcBorders is None:
        tcBorders = OxmlElement('w:tcBorders')
        tcPr.append(tcBorders)
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        if edge in kwargs:
            tag = 'w:{}'.format(edge)
            element = tcBorders.find(qn(tag))
            if element is None:
                element = OxmlElement(tag)
                tcBorders.append(element)
            for key, value in kwargs[edge].items():
                element.set(qn('w:{}'.format(key)), str(value))

def shade(paragraph, fill):
    pPr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:fill'), fill)
    pPr.append(shd)

doc = Document()
section = doc.sections[0]
section.top_margin = Inches(.55)
section.bottom_margin = Inches(.55)
section.left_margin = Inches(.65)
section.right_margin = Inches(.65)
section.header_distance = Inches(.3)
section.footer_distance = Inches(.3)

styles = doc.styles
normal = styles['Normal']
normal.font.name = 'Arial'
normal._element.rPr.rFonts.set(qn('w:ascii'), 'Arial')
normal._element.rPr.rFonts.set(qn('w:hAnsi'), 'Arial')
normal.font.size = Pt(9.3)
normal.paragraph_format.space_after = Pt(2.5)
normal.paragraph_format.line_spacing = 1.04

for name, size, color, before, after in [
    ('Resume Section', 10.5, (31, 78, 121), 8, 3),
    ('Resume Project', 10, (0, 0, 0), 3, 1),
]:
    style = styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    style.font.name = 'Arial'
    style._element.rPr.rFonts.set(qn('w:ascii'), 'Arial')
    style._element.rPr.rFonts.set(qn('w:hAnsi'), 'Arial')
    style.font.size = Pt(size)
    style.font.bold = True
    style.font.color.rgb = RGBColor(*color)
    style.paragraph_format.space_before = Pt(before)
    style.paragraph_format.space_after = Pt(after)

def p(text='', style=None, align=None, before=None, after=None):
    par = doc.add_paragraph(style=style)
    if text:
        r = par.add_run(text)
        set_font(r)
    if align is not None: par.alignment = align
    if before is not None: par.paragraph_format.space_before = Pt(before)
    if after is not None: par.paragraph_format.space_after = Pt(after)
    return par

def section_title(text):
    par = p(style='Resume Section')
    par.paragraph_format.keep_with_next = True
    r = par.add_run(text.upper())
    set_font(r, size=10.5, bold=True, color=(31,78,121))
    # A restrained bottom border gives clear hierarchy while remaining ATS-safe.
    pPr = par._p.get_or_add_pPr()
    borders = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single'); bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '1'); bottom.set(qn('w:color'), '9FBAD0')
    borders.append(bottom); pPr.append(borders)

def bullet(text):
    par = doc.add_paragraph(style='Normal')
    par.paragraph_format.left_indent = Inches(.18)
    par.paragraph_format.first_line_indent = Inches(-.13)
    par.paragraph_format.space_after = Pt(1.5)
    r = par.add_run('• ' + text)
    set_font(r, size=9.3)
    return par

def project(title, tech, bullets):
    par = p(style='Resume Project')
    par.paragraph_format.keep_with_next = True
    r = par.add_run(title)
    set_font(r, size=10, bold=True)
    r = par.add_run(' | ' + tech)
    set_font(r, size=9.2, bold=False, color=(70,70,70))
    for item in bullets: bullet(item)

# Header
par = p(align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
r = par.add_run('MUHAMMAD ADEEL')
set_font(r, size=19, bold=True, color=(20, 55, 89))
par = p(align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
r = par.add_run('FULL-STACK WEB DEVELOPER')
set_font(r, size=10.2, bold=True, color=(31,78,121))
par = p(align=WD_ALIGN_PARAGRAPH.CENTER, after=6)
r = par.add_run('Lahore, Pakistan | 03004518328 | muh.adeel87@gmail.com | github.com/sheikhadeel87')
set_font(r, size=8.8, color=(55,55,55))

section_title('Professional Summary')
p('Full-stack web developer with hands-on experience building secure, scalable web applications across React, Next.js, Node.js, Express, Laravel, and modern JavaScript/TypeScript ecosystems. Delivers responsive user experiences, REST APIs, authentication and authorization, database-driven workflows, third-party integrations, and production-ready deployment foundations. Recent work includes AI-assisted expense management, multi-tenant document workflows, content management systems, and hybrid mobile game development.')

section_title('Technical Skills')
skills = [
    ('Languages', 'JavaScript, TypeScript, PHP, SQL, HTML5, CSS3'),
    ('Frontend', 'React, Next.js, Angular, Ionic, Tailwind CSS, Bootstrap, Vite, Responsive UI'),
    ('Backend & APIs', 'Node.js, Express, Laravel, REST APIs, JWT, Zod, Swagger/OpenAPI'),
    ('Databases & Cloud', 'MongoDB, Mongoose, MySQL, PostgreSQL, Supabase, Cloudinary'),
    ('Integrations & Tools', 'Stripe, Google Gemini, Tesseract OCR, Nodemailer/SMTP, Redis, BullMQ, Inngest, Git, Playwright'),
]
for label, value in skills:
    par = p(after=1)
    r = par.add_run(label + ': '); set_font(r, size=9.2, bold=True, color=(20,55,89))
    r = par.add_run(value); set_font(r, size=9.2)

section_title('Selected Full-Stack Projects')
project('Paper Brain - AI Receipt & Expense Management Platform', 'React, Vite, Node.js, Express, MongoDB, Gemini, Stripe', [
    'Built an AI-assisted receipt-to-expense workflow with file upload, OCR/Gemini structured extraction, editable review, expense categorization, dashboards, filters, pagination, CSV export, and receipt history.',
    'Implemented authentication, email verification, organizations, branches, team/manager invitations, role-aware workflows, plan quotas, Stripe Checkout/Billing Portal/webhooks, and optional WhatsApp receipt intake.',
    'Designed asynchronous receipt processing using Inngest with Cloudinary and optional BullMQ/Redis workers, while preserving an inline mode for local and lightweight deployments.'
])
project('DocuFlow - Multi-Tenant Document Management System', 'Node.js, Express, TypeScript, MySQL, JWT, Zod', [
    'Developed a multi-tenant API where organization_id is enforced as the data-access boundary across users, teams, folders, files, permissions, public links, approvals, and activity logs.',
    'Implemented JWT authentication, bcrypt password hashing, role/direct/team/inherited permissions, secure uploads with MIME and size controls, soft deletes, document approvals, public sharing links, and centralized error handling.'
])
project('Agency Theme - Marketing Site & Admin CMS', 'Next.js, React, TypeScript, MongoDB, Tailwind CSS, Cloudinary', [
    'Created a configurable marketing platform with an authenticated admin CMS for services, portfolios, blog posts, team profiles, testimonials, pricing, legal pages, navigation, and site-wide settings.',
    'Built dynamic SEO-ready routes, TipTap rich-text editing, Cloudinary/local media support, SMTP contact/newsletter delivery, and secure newsletter validation including disposable-email, MX-record, duplicate, and rate-limit checks.'
])
project('Parcel Sort Master: Baggage to Boss', 'Angular, Ionic, TypeScript, Phaser, Supabase, Capacitor', [
    'Built a hybrid mobile sorting game with 50 levels, conveyor-belt gameplay, player progression, routes, contracts, crew, marketplace, upgrades, and supervisor-driven gameplay feedback.',
    'Integrated Supabase-backed player/profile and progress synchronization, reusable Angular services, rewarded advertising, and Capacitor plugins for mobile platform functionality.'
])

section_title('Previous Development Experience')
project('PHP Laravel Developer / MERN Stack Developer', 'Laravel, MongoDB, Express, React, Node.js', [
    'Developed secure, responsive business websites and web applications, including e-commerce, IT services, real estate, and custom business solutions.',
    'Built authentication, RESTful APIs, database-driven features, third-party integrations, and performance-focused front-end and back-end functionality.'
])

section_title('Education')
par = p(after=1)
r = par.add_run('Master of Science in Information Technology'); set_font(r, size=9.4, bold=True)
r = par.add_run(' - Virtual University of Pakistan | 2021-2023'); set_font(r, size=9.2)
par = p(after=1)
r = par.add_run('Bachelor of Commerce (B.Com)'); set_font(r, size=9.4, bold=True)
r = par.add_run(' - Central College of Commerce, Lahore | 2007-2008'); set_font(r, size=9.2)

footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
rr = footer.add_run('Muhammad Adeel | Full-Stack Web Developer')
set_font(rr, size=7.5, color=(110,110,110))

doc.save(OUT)
print(OUT)
