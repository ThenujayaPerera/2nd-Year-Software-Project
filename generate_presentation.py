"""
Master Presentation Generator: generate_presentation.py
Generates an executive, comprehensive Group Project viva presentation (.pptx)
for General Sir John Kotelawala Defence University (KDU) - Faculty of Computing
Module: CS2993 Group Project in Software Development (2nd Year)
Group: Group 11
Project: Web-Based E-Commerce Platform with Integrated Payment Gateway and Admin Management for NV Shop (NVSHOP.LK)
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

# ---------------------------------------------------------------------------
# COLOR PALETTE CONSTANTS (Executive Dark Glassmorphism Theme)
# ---------------------------------------------------------------------------
BG_DARK = RGBColor(11, 15, 25)          # #0B0F19 Deep obsidian slate
CARD_BG = RGBColor(22, 30, 46)          # #161E2E Primary card fill
CARD_BG_ALT = RGBColor(15, 23, 42)      # #0F172A Secondary card fill
CARD_BORDER = RGBColor(40, 53, 76)      # Subtle border
ACCENT_BLUE = RGBColor(37, 99, 235)     # #2563EB Royal Blue
ACCENT_CYAN = RGBColor(56, 189, 248)    # #38BDF8 Cyan Tech
ACCENT_EMERALD = RGBColor(16, 185, 129) # #10B981 Emerald Green
ACCENT_AMBER = RGBColor(245, 158, 11)   # #F59E0B Warm Amber
ACCENT_PURPLE = RGBColor(168, 85, 247)  # #A855F7 AI / Innovation Violet
TEXT_WHITE = RGBColor(248, 250, 252)    # #F8FAFC Pure bright white
TEXT_MUTED = RGBColor(148, 163, 184)    # #94A3B8 Muted gray-blue
PILL_BG = RGBColor(30, 41, 59)          # Badge pill fill

FONT_HEADING = "Segoe UI"
FONT_BODY = "Segoe UI"

def set_shape_flat(shape, fill_color, border_color=None, border_width=1):
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_width)
    else:
        shape.line.fill.background()

def create_base_slide(prs, category, title, subtitle, slide_num, total_slides=26):
    slide_layout = prs.slide_layouts[6] # Blank
    slide = prs.slides.add_slide(slide_layout)
    
    # Background full-bleed dark rectangle
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
    set_shape_flat(bg, BG_DARK)
    
    # 1. Category Pill Badge
    pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.40), Inches(3.6), Inches(0.32))
    set_shape_flat(pill, PILL_BG, ACCENT_BLUE, border_width=1)
    tf = pill.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = f"  {category.upper()}"
    p.font.name = FONT_HEADING
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN
    p.alignment = PP_ALIGN.LEFT
    
    # 2. Main Title & Subtitle in single text box for crisp layout
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.76), Inches(10.2), Inches(1.0))
    tf_title = title_box.text_frame
    tf_title.word_wrap = True
    tf_title.margin_left = tf_title.margin_right = tf_title.margin_top = tf_title.margin_bottom = 0
    
    p_title = tf_title.paragraphs[0]
    p_title.text = title
    p_title.font.name = FONT_HEADING
    p_title.font.size = Pt(21)
    p_title.font.bold = True
    p_title.font.color.rgb = TEXT_WHITE
    p_title.space_after = Pt(2)
    
    p_sub = tf_title.add_paragraph()
    p_sub.text = subtitle
    p_sub.font.name = FONT_BODY
    p_sub.font.size = Pt(10.5)
    p_sub.font.color.rgb = TEXT_MUTED
    
    # Top right subtle branding
    brand_box = slide.shapes.add_textbox(Inches(10.2), Inches(0.40), Inches(2.333), Inches(0.35))
    tf_brand = brand_box.text_frame
    tf_brand.word_wrap = True
    tf_brand.margin_left = tf_brand.margin_right = tf_brand.margin_top = tf_brand.margin_bottom = 0
    pb = tf_brand.paragraphs[0]
    pb.text = "GROUP 11 • NVSHOP.LK"
    pb.font.name = FONT_HEADING
    pb.font.size = Pt(10.5)
    pb.font.bold = True
    pb.font.color.rgb = ACCENT_CYAN
    pb.alignment = PP_ALIGN.RIGHT
    
    # Footer Line
    footer_line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(7.02), Inches(11.733), Inches(0.02))
    set_shape_flat(footer_line, CARD_BORDER)
    
    # Footer Left Meta
    meta_box = slide.shapes.add_textbox(Inches(0.8), Inches(7.08), Inches(9.5), Inches(0.3))
    tf_meta = meta_box.text_frame
    tf_meta.word_wrap = True
    tf_meta.margin_left = tf_meta.margin_right = tf_meta.margin_top = tf_meta.margin_bottom = 0
    pm = tf_meta.paragraphs[0]
    pm.text = "KDU Faculty of Computing  |  CS2993 Group Project in Software Development  |  Supervisor: Mrs. SCM De S Sirisuriya"
    pm.font.name = FONT_BODY
    pm.font.size = Pt(8.5)
    pm.font.color.rgb = TEXT_MUTED
    
    # Footer Right Slide Number
    num_box = slide.shapes.add_textbox(Inches(10.5), Inches(7.08), Inches(2.0), Inches(0.3))
    tf_num = num_box.text_frame
    tf_num.word_wrap = True
    tf_num.margin_left = tf_num.margin_right = tf_num.margin_top = tf_num.margin_bottom = 0
    pn = tf_num.paragraphs[0]
    pn.text = f"{slide_num} / {total_slides}"
    pn.font.name = FONT_HEADING
    pn.font.size = Pt(9.5)
    pn.font.bold = True
    pn.font.color.rgb = ACCENT_CYAN
    pn.alignment = PP_ALIGN.RIGHT
    
    return slide

def add_card(slide, left, top, width, height, title=None, border_color=CARD_BORDER, bg_color=CARD_BG, title_color=TEXT_WHITE):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    set_shape_flat(card, bg_color, border_color, border_width=1)
    
    if title:
        tbox = slide.shapes.add_textbox(left + Inches(0.2), top + Inches(0.18), width - Inches(0.4), Inches(0.35))
        tf = tbox.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = title
        p.font.name = FONT_HEADING
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = title_color
    return card

def add_speaker_notes(slide, notes_text):
    notes_slide = slide.notes_slide
    text_frame = notes_slide.notes_text_frame
    text_frame.text = notes_text

# ---------------------------------------------------------------------------
# MAIN SLIDE DECK BUILDER (GROUP 11 DEFENSE)
# ---------------------------------------------------------------------------
def build_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    
    root_dir = os.path.dirname(os.path.abspath(__file__))
    store_img_1 = os.path.join(root_dir, "frontend", "public", "store", "nvshop-store.jpg")
    store_img_2 = os.path.join(root_dir, "frontend", "public", "store", "store-showroom.jpg")
    store_img_vr = os.path.join(root_dir, "frontend", "public", "store", "nvshop-gaming-vr-zone.jpg")
    hero_charging = os.path.join(root_dir, "frontend", "public", "hero_charging_tech.png")
    hero_audio = os.path.join(root_dir, "frontend", "public", "hero_wireless_audio.png")
    
    total_slides = 26
    
    # =========================================================================
    # SLIDE 1: COVER & PROJECT TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(prs.slide_layouts[6])
    bg1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
    set_shape_flat(bg1, BG_DARK)
    
    # Decorative accent bar
    accent_bar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.25), prs.slide_height)
    set_shape_flat(accent_bar, ACCENT_BLUE)
    
    # Institution Badge
    inst_card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(0.65), Inches(7.2), Inches(0.38))
    set_shape_flat(inst_card, PILL_BG, ACCENT_BLUE, border_width=1)
    tf_inst = inst_card.text_frame
    p_inst = tf_inst.paragraphs[0]
    p_inst.text = " GENERAL SIR JOHN KOTELAWALA DEFENCE UNIVERSITY • FACULTY OF COMPUTING"
    p_inst.font.name = FONT_HEADING
    p_inst.font.size = Pt(9.5)
    p_inst.font.bold = True
    p_inst.font.color.rgb = ACCENT_CYAN
    
    # Main Title
    tbox1 = s1.shapes.add_textbox(Inches(1.0), Inches(1.2), Inches(8.0), Inches(2.3))
    tf1 = tbox1.text_frame
    tf1.word_wrap = True
    p1 = tf1.paragraphs[0]
    p1.text = "NVSHOP.LK"
    p1.font.name = FONT_HEADING
    p1.font.size = Pt(36)
    p1.font.bold = True
    p1.font.color.rgb = ACCENT_CYAN
    p1.space_after = Pt(4)
    
    p2 = tf1.add_paragraph()
    p2.text = "Web-Based E-Commerce Platform with Integrated Payment Gateway & Admin Management"
    p2.font.name = FONT_HEADING
    p2.font.size = Pt(17)
    p2.font.bold = True
    p2.font.color.rgb = TEXT_WHITE
    p2.space_after = Pt(6)
    
    p3 = tf1.add_paragraph()
    p3.text = "CS2993 Group Project in Software Development • Second Year Project Defense • Group 11"
    p3.font.name = FONT_BODY
    p3.font.size = Pt(11.5)
    p3.font.color.rgb = TEXT_MUTED
    
    # Academic & Group Meta Card (Left)
    add_card(s1, Inches(1.0), Inches(3.7), Inches(7.5), Inches(3.1), title="UNDERGRADUATE VIVA & FINAL THESIS DEFENSE", border_color=ACCENT_BLUE)
    meta_box = s1.shapes.add_textbox(Inches(1.25), Inches(4.25), Inches(7.0), Inches(2.4))
    tf_m = meta_box.text_frame
    tf_m.word_wrap = True
    
    lines_meta = [
        ("Project Group:", "Group 11 (6 Members across CS, SE, and CE Degrees)"),
        ("Client Business:", "NV Shop, 185/1/2B New Road, Ambalangoda, Southern Province, Sri Lanka"),
        ("Project Supervisor:", "Mrs. SCM De S Sirisuriya (Senior Lecturer, Faculty of Computing)"),
        ("Academic Module:", "CS2993 Group Project in Software Development (Year 2)"),
        ("Production Stack:", "Spring Boot 4 (Java 17) • React 18 / Vite 8 • Supabase PostgreSQL • Groq RAG AI"),
        ("Evaluation Date:", "Academic Year 2024 / 2025 • Final Viva Evaluation October 2026")
    ]
    for lbl, val in lines_meta:
        p = tf_m.add_paragraph() if tf_m.paragraphs[0].text else tf_m.paragraphs[0]
        p.space_after = Pt(2.5)
        r1 = p.add_run()
        r1.text = f"{lbl} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = val
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = TEXT_WHITE
        
    # Right Side: Authentic Store Card
    add_card(s1, Inches(8.8), Inches(1.2), Inches(3.7), Inches(5.6), title="COMMERCIAL RETAIL CLIENT", border_color=CARD_BORDER)
    if os.path.exists(store_img_1):
        s1.shapes.add_picture(store_img_1, Inches(9.0), Inches(1.75), Inches(3.3), Inches(2.2))
    
    store_desc = s1.shapes.add_textbox(Inches(9.0), Inches(4.1), Inches(3.3), Inches(2.5))
    tf_sd = store_desc.text_frame
    tf_sd.word_wrap = True
    psd = tf_sd.paragraphs[0]
    psd.text = "NV Shop Flagship Retail Showroom:"
    psd.font.bold = True
    psd.font.size = Pt(10.5)
    psd.font.color.rgb = ACCENT_AMBER
    psd.space_after = Pt(3)
    
    pts_sd = [
        "185/1/2B New Road, Ambalangoda (Postal: 80300)",
        "Physical tech showroom & authorized accessories dealer",
        "Interactive VR Gaming & sound testing lounge",
        "Transitioned from manual spreadsheets to omni-channel cloud"
    ]
    for pt in pts_sd:
        p = tf_sd.add_paragraph()
        p.text = f"• {pt}"
        p.font.size = Pt(9)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(2)
        
    add_speaker_notes(s1, 
        "Good morning honorable supervisor Mrs. SCM De S Sirisuriya and members of the examination board. "
        "We are Group 11 from the Faculty of Computing, General Sir John Kotelawala Defence University. "
        "Today we present our 2nd Year Capstone Software Development project: Web-Based E-Commerce Platform with Integrated "
        "Payment Gateway and Admin Management for NV Shop (NVSHOP.LK).")

    # =========================================================================
    # SLIDE 2: GROUP 11 TEAM MEMBERS & MODULE RESPONSIBILITIES
    # =========================================================================
    s2 = create_base_slide(prs, "Team & Organization", "Group 11 Members & Technical Specializations", "Cross-disciplinary collaboration across Computer Science, Software Engineering, and Computer Engineering", 2, total_slides)
    
    members_data = [
        ("SST Perera", "D/BCS/25/0011", "Computer Science", "Backend Micro-Architecture, Spring Boot Core, Supabase pgvector & AI RAG Integration", ACCENT_BLUE),
        ("RMSA Rathnayake", "D/BCS/25/0026", "Computer Science", "REST API Development, Server-Sent Events (SSE) Telemetry & Spring Security", ACCENT_CYAN),
        ("DAKHD Arachchi", "D/BSE/25/0009", "Software Engineering", "Customer Storefront SPA (React/Vite), Dynamic Filtering & Zustand State Management", ACCENT_EMERALD),
        ("JNL Asirini", "D/BSE/25/0024", "Software Engineering", "Multi-Product Comparison Engine, Cart Persistence & Client-Side PDF Invoicing", ACCENT_AMBER),
        ("HKOJ Gunasekara", "D/COE/25/0022", "Computer Engineering", "Store & Workshop Admin Portal (Admin.jsx), Telemetry KPIs & Stock Management", ACCENT_PURPLE),
        ("HDMC Nawarathna", "D/COE/25/0023", "Computer Engineering", "Payment Gateway Integration (Koko, Cards, Wire), SMS Gateway & Testing QA", ACCENT_BLUE)
    ]
    
    for idx, (mname, mreg, mdeg, mrole, mcol) in enumerate(members_data):
        row = idx // 3
        col = idx % 3
        left = Inches(0.8 + col * 3.95)
        top = Inches(1.8 + row * 2.5)
        
        c = add_card(s2, left, top, Inches(3.8), Inches(2.3), border_color=mcol)
        tb = s2.shapes.add_textbox(left + Inches(0.2), top + Inches(0.18), Inches(3.4), Inches(1.95))
        tf = tb.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = mname
        p.font.name = FONT_HEADING
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = TEXT_WHITE
        p.space_after = Pt(1)
        
        preg = tf.add_paragraph()
        preg.text = f"{mreg}  •  {mdeg}"
        preg.font.size = Pt(9.5)
        preg.font.bold = True
        preg.font.color.rgb = mcol
        preg.space_after = Pt(4)
        
        prole = tf.add_paragraph()
        prole.text = f"Key Focus: {mrole}"
        prole.font.size = Pt(8.8)
        prole.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s2, 
        "Our team consists of six members combining Computer Science, Software Engineering, and Computer Engineering disciplines. "
        "We divided the system systematically: SST Perera and RMSA Rathnayake spearheaded the enterprise Spring Boot backend and real-time SSE streaming. "
        "DAKHD Arachchi and JNL Asirini built the customer-facing storefront and comparison matrix. "
        "HKOJ Gunasekara and HDMC Nawarathna engineered the administrative command portal, payment processing, and testing pipelines.")

    # =========================================================================
    # SLIDE 3: EXECUTIVE SUMMARY & CLIENT BACKGROUND
    # =========================================================================
    s3 = create_base_slide(prs, "Client Context", "Client Background: NV Shop, Ambalangoda", "Investigating existing business workflows, physical showroom assets, and client operational constraints", 3, total_slides)
    
    # 3 Cards: Physical Showroom, Existing Manual Workflow, Client Financial Constraints
    add_card(s3, Inches(0.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Physical Showroom Experience", border_color=ACCENT_BLUE)
    if os.path.exists(store_img_2):
        s3.shapes.add_picture(store_img_2, Inches(1.0), Inches(2.35), Inches(3.3), Inches(2.0))
    t1 = s3.shapes.add_textbox(Inches(1.0), Inches(4.5), Inches(3.3), Inches(2.0))
    tf1 = t1.text_frame
    tf1.word_wrap = True
    p = tf1.paragraphs[0]
    p.text = "Commercial Retail Hub:"
    p.font.bold = True
    p.font.size = Pt(10)
    p.font.color.rgb = ACCENT_CYAN
    p.space_after = Pt(3)
    for line in [
        "Located at 185/1/2B New Road, Ambalangoda",
        "Sells genuine mobile gear, Apple accessories, chargers, audio",
        "Features interactive VR demo lounge & sound testing desk",
        "Serves local coastal walk-ins and islandwide online buyers"
    ]:
        p = tf1.add_paragraph()
        p.text = f"✔ {line}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(2)

    add_card(s3, Inches(4.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Pre-Project Manual Operations", border_color=ACCENT_AMBER)
    t2 = s3.shapes.add_textbox(Inches(5.0), Inches(2.35), Inches(3.3), Inches(4.1))
    tf2 = t2.text_frame
    tf2.word_wrap = True
    p = tf2.paragraphs[0]
    p.text = "Documented Baseline State:"
    p.font.bold = True
    p.font.size = Pt(10)
    p.font.color.rgb = ACCENT_AMBER
    p.space_after = Pt(4)
    for line in [
        "Orders taken solely via in-person visits, phone calls, and WhatsApp",
        "Order processing required 1 to 2 days of manual coordination",
        "Stock was tracked in an Excel spreadsheet updated once a week",
        "Out-of-stock items sold 1–2 times per month, creating friction",
        "Customers sent bank slip photos without automated verification",
        "Zero formal return tracking, automated confirmation, or reporting"
    ]:
        p = tf2.add_paragraph()
        p.text = f"⚠ {line}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(3)

    add_card(s3, Inches(8.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Client Scope & Budget Limits", border_color=ACCENT_EMERALD)
    t3 = s3.shapes.add_textbox(Inches(9.0), Inches(2.35), Inches(3.3), Inches(4.1))
    tf3 = t3.text_frame
    tf3.word_wrap = True
    p = tf3.paragraphs[0]
    p.text = "Commercial Constraints (Thesis Ch. 7):"
    p.font.bold = True
    p.font.size = Pt(10)
    p.font.color.rgb = ACCENT_EMERALD
    p.space_after = Pt(4)
    
    c_limits = [
        ("Client Budget:", "LKR 40,000 to 50,000 fixed capital budget for initial rollout"),
        ("Non-Technical Staff:", "Manager comfortable with computers but needs intuitive UI"),
        ("Daily Cash Flow:", "Cannot afford disruption; requires parallel conversion strategy"),
        ("Islandwide Logistics:", "Requires integration with domestic courier services (COD)"),
        ("Warranty Assurances:", "Official 12–18 month replacement terms must be verifiable")
    ]
    for clbl, cdesc in c_limits:
        p = tf3.add_paragraph()
        r1 = p.add_run()
        r1.text = f"• {clbl} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = TEXT_WHITE
        r2 = p.add_run()
        r2.text = cdesc
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)
        
    add_speaker_notes(s3, 
        "During our initial client meeting at 185/1/2B New Road, Ambalangoda, we documented that the business relied entirely "
        "on phone calls, WhatsApp messages, and manual Excel spreadsheets. Stock updates happened once weekly, leading to frequent "
        "double-selling. The client's budget was strictly LKR 40,000 to 50,000, and non-technical staff required a dead-simple dashboard.")

    # =========================================================================
    # SLIDE 4: PROBLEM STATEMENT & DOMAIN PAIN POINTS
    # =========================================================================
    s4 = create_base_slide(prs, "Problem Analysis", "Problem Statement: Regional E-Commerce Bottlenecks", "Synthesizing core failure modes identified in the Southern Province retail sector", 4, total_slides)
    
    problems = [
        ("1. Fragmented Inventory Synchronization",
         "The physical showroom floor and online customer inquiries operated in total isolation. Stock quantities in spreadsheets lagged behind counter sales, causing customers to pay for items that were already sold out.",
         ACCENT_AMBER),
        ("2. Prolonged Multi-Day Order Latency",
         "Manual order collection via WhatsApp required store clerks to physically check stock shelves, text back bank details, and inspect transfer screenshots—a high-friction process taking 24 to 48 hours per sale.",
         ACCENT_BLUE),
        ("3. Pre-Sales Support Friction & Tech Enquiries",
         "Tech buyers require answers regarding USB-PD 3.0 wattages, PPS voltage steps, ANC decibels, and Apple MagSafe compatibility. Human clerks were overwhelmed, delaying checkout decisions.",
         ACCENT_PURPLE),
        ("4. Grey-Market Counterfeit & Warranty Anxiety",
         "The Sri Lankan electronics market suffers from fake accessories masquerading as genuine brands. Buyers demand authentic Anker/UGREEN guarantees, clear return terms, and 0% interest BNPL payment flexibility.",
         ACCENT_CYAN)
    ]
    for i, (ptitle, pdesc, pcol) in enumerate(problems):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.8 + row * 2.5)
        
        c = add_card(s4, left, top, Inches(5.75), Inches(2.25), title=ptitle, border_color=pcol)
        tb = s4.shapes.add_textbox(left + Inches(0.2), top + Inches(0.65), Inches(5.35), Inches(1.4))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = pdesc
        p.font.size = Pt(9.5)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)
        
    add_speaker_notes(s4, 
        "Our requirements analysis identified four major bottlenecks: disconnected inventory leading to out-of-stock orders, "
        "manual ordering taking 1-2 days, repetitive technical customer inquiries overwhelming staff, and buyer hesitation "
        "due to widespread grey-market counterfeits and lack of transparent warranty documentation.")

    # =========================================================================
    # SLIDE 5: PROJECT AIM & 7 CORE EVALUATION OBJECTIVES
    # =========================================================================
    s5 = create_base_slide(prs, "Objectives & Scope", "Project Aim & Seven Core Engineering Objectives", "Formal system development benchmarks specified in Chapter 1 and evaluated in Chapter 8", 5, total_slides)
    
    # Left Hero Aim Card
    add_card(s5, Inches(0.8), Inches(1.8), Inches(4.3), Inches(4.9), title="Project Aim", border_color=ACCENT_BLUE)
    tba = s5.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(3.9), Inches(4.1))
    tfa = tba.text_frame
    tfa.word_wrap = True
    pa = tfa.paragraphs[0]
    pa.text = "To design, develop, and evaluate a scalable, web-based e-commerce platform for NV Shop combining a customer storefront, a real-time administrative command portal, multi-tier payment methods, and an intelligent customer care specialist."
    pa.font.size = Pt(11)
    pa.font.color.rgb = TEXT_WHITE
    pa.space_after = Pt(10)
    
    pa2 = tfa.add_paragraph()
    pa2.text = "Core Design Tenets:"
    pa2.font.bold = True
    pa2.font.size = Pt(10)
    pa2.font.color.rgb = ACCENT_CYAN
    pa2.space_after = Pt(4)
    
    for tenet in [
        "100% web-accessible without requiring native client installs",
        "Zero polling overhead via Server-Sent Events push",
        "Deterministic local fallbacks for high-availability AI",
        "ACID transactional boundaries across inventory decrements"
    ]:
        p = tfa.add_paragraph()
        p.text = f"• {tenet}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(3)
        
    # Right 7 Objectives (from Thesis Section 1.6 & 8.2)
    objs_7 = [
        ("Obj 1: Responsive Customer Storefront", "Provide dynamic catalog browsing, faceted filtering, and cart across mobile and desktop viewports."),
        ("Obj 2: Multi-Option Checkout & Invoicing", "Support Cash on Delivery, Koko BNPL, direct bank wire uploads, and automatic client-side PDF tax invoices."),
        ("Obj 3: User Authentication & Verification", "Secure customer and admin accounts with BCrypt hashing and Notify.lk Sri Lanka SMS OTP delivery."),
        ("Obj 4: Centralized Admin Command Center", "Enable stock level monitoring, low-stock alerts (<5 units), and order status pipeline transitions."),
        ("Obj 5: Real-Time Order Telemetry (SSE)", "Push live order updates to admin consoles and customer tracking screens in under 50 milliseconds."),
        ("Obj 6: Grounded AI Customer Care (RAG)", "Answer product, warranty, and showroom policy queries accurately with zero hallucinations."),
        ("Obj 7: Operational CMS & Review Moderation", "Allow store management to curate hero banners, showroom galleries, and moderate verified reviews.")
    ]
    for idx, (otitle, odesc) in enumerate(objs_7):
        top_o = Inches(1.8 + idx * 0.70)
        c_o = add_card(s5, Inches(5.4), top_o, Inches(7.1), Inches(0.64), border_color=CARD_BORDER)
        tb_o = s5.shapes.add_textbox(Inches(5.55), top_o + Inches(0.06), Inches(6.8), Inches(0.52))
        tf_o = tb_o.text_frame
        tf_o.word_wrap = True
        po = tf_o.paragraphs[0]
        r1 = po.add_run()
        r1.text = f"{otitle}: "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN if idx%2==0 else ACCENT_EMERALD
        r2 = po.add_run()
        r2.text = odesc
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s5, 
        "Our project aimed to solve NV Shop's operational challenges through seven concrete objectives defined in Section 1.6: "
        "a responsive storefront, flexible multi-payment checkout with PDF invoices, secure auth with SMS OTP, an administrative "
        "command dashboard, real-time SSE streaming, a grounded AI customer care specialist, and operational CMS controls.")

    # =========================================================================
    # SLIDE 6: THREE-TIER SYSTEM ARCHITECTURE
    # =========================================================================
    s6 = create_base_slide(prs, "System Architecture", "Three-Tier Decoupled Production Architecture", "Separating concerns between edge-cached presentation, enterprise logic, and cloud persistence", 6, total_slides)
    
    arch_tiers = [
        ("TIER 1: PRESENTATION LAYER", "Hosted on Vercel Global Edge CDN", [
            "Customer Storefront SPA (Port 5173 / Production URL)",
            "Store & Workshop Admin Portal (Port 5174 / Admin URL)",
            "React 18 / Vite 8 Build Tooling with sub-300ms HMR",
            "Zustand State Stores (useCartStore, useAuthStore, useFilterStore)",
            "Tailwind CSS Glassmorphism + Lucide React Iconography",
            "jsPDF + autoTable Client-Side Invoice Generator Engine"
        ], ACCENT_CYAN, Inches(0.8)),
        
        ("TIER 2: APPLICATION LAYER", "Spring Boot 4.1.0 on Railway Cloud", [
            "Spring Security (BCrypt Hashing, Role Guards, Public Whitelist)",
            "12 REST Controllers (Auth, Product, Order, AI, Admin, Supplier)",
            "OrderStreamService (Concurrent SseEmitter Registry for Live Push)",
            "RagService (Groq LPU Inference + Local Heuristic Fallbacks)",
            "SmsService (Notify.lk E.164 SMS API) & Transactional MailService",
            "ACID Transaction Boundaries (@Transactional) preventing race conditions"
        ], ACCENT_BLUE, Inches(4.8)),
        
        ("TIER 3: DATA & AI SERVICES", "Cloud Managed PostgreSQL & Hardware LPUs", [
            "PostgreSQL 17.11 on Supabase Cloud (ap-northeast-2 region)",
            "pgvector Extension (768-dimensional Cosine Similarity Search)",
            "HikariCP Connection Pool (Max 20 Connections, Ping Keepalive)",
            "Groq Cloud Language Processing Units (Qwen 3.8-27b <800ms)",
            "Google Gemini API (text-embedding-004 Semantic Vectors)",
            "Notify.lk Sri Lanka Telecom Mobile Gateway for 6-Digit OTPs"
        ], ACCENT_EMERALD, Inches(8.8))
    ]
    for th, tsh, titems, tcol, tleft in arch_tiers:
        add_card(s6, tleft, Inches(1.8), Inches(3.7), Inches(4.9), title=th, border_color=tcol, title_color=tcol)
        tbt = s6.shapes.add_textbox(tleft + Inches(0.2), Inches(2.4), Inches(3.3), Inches(4.1))
        tft = tbt.text_frame
        tft.word_wrap = True
        
        pt = tft.paragraphs[0]
        pt.text = tsh
        pt.font.bold = True
        pt.font.size = Pt(9.5)
        pt.font.color.rgb = TEXT_WHITE
        pt.space_after = Pt(8)
        
        for item in titems:
            p = tft.add_paragraph()
            p.text = f"•  {item}"
            p.font.size = Pt(8.8)
            p.font.color.rgb = TEXT_MUTED
            p.space_after = Pt(3.5)
            
    add_speaker_notes(s6, 
        "Our three-tier architecture guarantees high availability and strict decoupling. "
        "Tier 1 hosts our two React Single Page Applications on Vercel. Tier 2 is our Spring Boot 4 application on Railway, "
        "handling security, transactions, and SSE broadcasting. Tier 3 leverages Supabase PostgreSQL with the pgvector extension, "
        "alongside Groq hardware accelerators and Notify.lk SMS services.")

    # =========================================================================
    # SLIDE 7: ARCHITECTURAL EVOLUTION (JULY 2026 VS FINAL SYSTEM)
    # =========================================================================
    s7 = create_base_slide(prs, "Design Evolution", "Architectural Evolution: July Design vs Final Build", "Documenting engineering pivots and refinements made during development (Thesis Ch. 4.3.1 & 7.9)", 7, total_slides)
    
    evo_table = [
        ("Database Engine", "Local MySQL 8.0 on localhost", "Cloud Supabase PostgreSQL 17.11 with pgvector extension", "Enables mathematical cosine similarity search directly inside SQL; cloud accessibility"),
        ("Real-Time Telemetry", "HTTP Long Polling (Client pull every 5s)", "Server-Sent Events (SSE) Unidirectional Stream", "Eliminates repetitive HTTP headers; reduces status propagation latency from 5s to <35ms"),
        ("Customer Support", "Static rule-based decision tree", "Retrieval-Augmented Generation (Groq LPU + Gemini)", "Understands natural language questions; dynamically references live inventory and policies"),
        ("Frontend Bundling", "Traditional Webpack dev server", "Vite 8 Native ES Modules (ESM)", "Cut dev-server boot from 12s to <300ms; instant Hot Module Replacement on code edits"),
        ("State Management", "Prop drilling & React Context", "Zustand Functional Store Slices", "Eliminated context re-render storms; seamless LocalStorage persistence for Cart & Comparisons"),
        ("SMS & Auth Gateways", "Simulated mock OTPs in console", "Notify.lk Sri Lanka E.164 Telecom Gateway", "Dispatches genuine 6-digit verification codes to Sri Lankan mobile numbers (077/071/076)")
    ]
    
    tbl_shape7 = s7.shapes.add_table(7, 4, Inches(0.8), Inches(1.8), Inches(11.733), Inches(4.8))
    tbl7 = tbl_shape7.table
    tbl7.columns[0].width = Inches(2.0)
    tbl7.columns[1].width = Inches(2.7)
    tbl7.columns[2].width = Inches(3.2)
    tbl7.columns[3].width = Inches(3.833)
    
    headers7 = ["Architecture Area", "Initial Proposal / July Design", "Final Production Implementation", "Engineering Justification & Value"]
    for i, hn in enumerate(headers7):
        c = tbl7.cell(0, i)
        c.fill.solid()
        c.fill.fore_color.rgb = PILL_BG
        p = c.text_frame.paragraphs[0]
        p.text = hn
        p.font.name = FONT_HEADING
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = ACCENT_CYAN
        
    for r_i, (area, init_v, fin_v, just_v) in enumerate(evo_table):
        r_num = r_i + 1
        for c_i, val in enumerate([area, init_v, fin_v, just_v]):
            c = tbl7.cell(r_num, c_i)
            c.fill.solid()
            c.fill.fore_color.rgb = CARD_BG if r_i % 2 == 0 else CARD_BG_ALT
            p = c.text_frame.paragraphs[0]
            p.text = val
            p.font.name = FONT_BODY
            p.font.size = Pt(8.5)
            if c_i == 0:
                p.font.bold = True
                p.font.color.rgb = TEXT_WHITE
            elif c_i == 2:
                p.font.bold = True
                p.font.color.rgb = ACCENT_EMERALD
            else:
                p.font.color.rgb = TEXT_MUTED
                
    add_speaker_notes(s7, 
        "As documented in Thesis Section 4.3.1, our design evolved significantly after July 2026. "
        "We transitioned from a local MySQL setup to Supabase PostgreSQL to leverage pgvector for AI semantic search. "
        "We replaced HTTP polling with Server-Sent Events, adopted Zustand to eliminate React Context re-render lag, "
        "and integrated Notify.lk for genuine Sri Lankan mobile OTP verification.")

    # =========================================================================
    # SLIDE 8: COMPLETE TECHNOLOGY STACK
    # =========================================================================
    s8 = create_base_slide(prs, "Technology Stack", "Full-Stack Technology Stack & Framework Matrix", "Standardized enterprise libraries ensuring developer velocity, throughput, and security", 8, total_slides)
    
    stack_cols = [
        ("Customer Storefront", "React 18 / Vite 8, Zustand, Tailwind CSS, Lucide Icons, jsPDF, jspdf-autotable", [
            "Component-driven reactivity with zero runtime CSS-in-JS overhead",
            "Zustand stores: useCartStore, useAuthStore, useFilterStore, useComparisonStore",
            "Client-side vector PDF invoice generation directly in browser memory",
            "Google Lighthouse desktop score of 96 and mobile score of 91"
        ], ACCENT_CYAN, Inches(0.8)),
        
        ("Enterprise Backend", "Spring Boot 4.1.0, Java 17 LTS, Spring Data JPA, Spring Security, HikariCP", [
            "Modular layered architecture: 12 Controllers, 9 Services, 9 Repositories",
            "Hibernate batch fetching (@BatchSize(size = 50)) eliminating N+1 queries",
            "BCryptPasswordEncoder with 10 salt rounds for zero plaintext passwords",
            "HikariCP connection pool maintaining 20 active connections with keepalive"
        ], ACCENT_BLUE, Inches(4.8)),
        
        ("Data, Cloud & AI", "Supabase PostgreSQL, pgvector, Groq LPUs, Gemini, Notify.lk SMS", [
            "PostgreSQL 17.11 with 13 relational tables normalized to 3NF",
            "pgvector 768-dimensional cosine vector embeddings for store knowledge",
            "Groq Cloud LPUs running Qwen 27B model achieving <800ms generation",
            "Notify.lk Sri Lanka SMS Gateway with automatic E.164 phone formatting"
        ], ACCENT_EMERALD, Inches(8.8))
    ]
    for sh, st, sitems, scol, sleft in stack_cols:
        add_card(s8, sleft, Inches(1.8), Inches(3.7), Inches(4.9), title=sh, border_color=scol)
        tbs = s8.shapes.add_textbox(sleft + Inches(0.2), Inches(2.4), Inches(3.3), Inches(4.1))
        tfs = tbs.text_frame
        tfs.word_wrap = True
        
        p = tfs.paragraphs[0]
        p.text = st
        p.font.bold = True
        p.font.size = Pt(9.5)
        p.font.color.rgb = TEXT_WHITE
        p.space_after = Pt(6)
        
        for item in sitems:
            p = tfs.add_paragraph()
            p.text = f"✔ {item}"
            p.font.size = Pt(8.8)
            p.font.color.rgb = TEXT_MUTED
            p.space_after = Pt(4)
            
    add_speaker_notes(s8, 
        "Every framework in our technology matrix serves a distinct purpose. React 18 and Vite deliver instant client feedback. "
        "Spring Boot 4 on Java 17 guarantees type safety and ACID transaction boundaries. PostgreSQL with pgvector natively merges "
        "structured relational data with vector embeddings, avoiding the cost of a separate vector database.")

    # =========================================================================
    # SLIDE 9: MODULE DECOMPOSITION & TEAM ALLOCATION (SECTION 4.4)
    # =========================================================================
    s9 = create_base_slide(prs, "Module Architecture", "Module Decomposition & Work Allocation (Ch. 4.4)", "Six cohesive engineering modules aligned with functional requirements and member ownership", 9, total_slides)
    
    mod_cards = [
        ("Module 1: User Management & Authentication", "Owner: SST Perera & RMSA Rathnayake", "Customer & Admin registration, login, role-based route guards, BCrypt password hashing, and Notify.lk SMS OTP verification (FR1.1, FR1.8, FR2.1, FR2.8).", ACCENT_BLUE),
        ("Module 2: Product Catalog & Merchandising", "Owner: DAKHD Arachchi", "48 authentic tech SKUs, 11 categories, multi-facet filtering, rich description image collections, and category showcases (FR1.2, FR1.3, FR2.2, FR2.3).", ACCENT_CYAN),
        ("Module 3: Order Processing & State Pipeline", "Owner: JNL Asirini & RMSA Rathnayake", "Persistent Zustand cart, checkout workflow, transactional order persistence, and status history timeline (FR1.4, FR1.5, FR1.7, FR2.4).", ACCENT_EMERALD),
        ("Module 4: Payment Processing & PDF Invoicing", "Owner: HDMC Nawarathna", "Multi-tier payment gateway (Koko BNPL, Cards, Bank Wire Slip upload, COD), dynamic client-side PDF tax invoice synthesis (FR1.6, FR3.1-FR3.3).", ACCENT_AMBER),
        ("Module 5: Real-Time Telemetry & Admin Console", "Owner: HKOJ Gunasekara & RMSA Rathnayake", "Server-Sent Events streaming engine (<35ms latency), audio order chime, 2,200-line Admin.jsx dashboard, low-stock warnings (FR2.1, FR2.7).", ACCENT_PURPLE),
        ("Module 6: AI Customer Care & Operations CMS", "Owner: SST Perera & HKOJ Gunasekara", "Dual-model RAG customer care specialist ('NV Support'), pgvector similarity search, Groq LPUs, hero slider CMS, and review moderation (FR1.9, FR2.6).", ACCENT_BLUE)
    ]
    for i, (mtitle, mowner, mdesc, mcol) in enumerate(mod_cards):
        row = i // 3
        col = i % 3
        left = Inches(0.8 + col * 3.95)
        top = Inches(1.8 + row * 2.5)
        
        c = add_card(s9, left, top, Inches(3.8), Inches(2.3), border_color=mcol)
        tb = s9.shapes.add_textbox(left + Inches(0.2), top + Inches(0.18), Inches(3.4), Inches(1.95))
        tf = tb.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = mtitle
        p.font.name = FONT_HEADING
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = TEXT_WHITE
        p.space_after = Pt(1)
        
        po = tf.add_paragraph()
        po.text = mowner
        po.font.size = Pt(8.8)
        po.font.bold = True
        po.font.color.rgb = mcol
        po.space_after = Pt(3)
        
        pd = tf.add_paragraph()
        pd.text = mdesc
        pd.font.size = Pt(8.2)
        pd.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s9, 
        "In accordance with Table 4.1 in our thesis, the platform is decomposed into six modular subsystems. "
        "Each module has clear functional requirements and assigned owners. In the following slides, we will detail "
        "how each module was engineered, integrated, and verified.")

    # =========================================================================
    # SLIDE 10: MODULE 1: USER MANAGEMENT & AUTHENTICATION
    # =========================================================================
    s10 = create_base_slide(prs, "Module 1: Authentication", "User Management, Security & SMS OTP Verification", "BCrypt salted password hashing, stateless sessions, and Notify.lk Sri Lanka SMS integration", 10, total_slides)
    
    add_card(s10, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Authentication Architecture & Security", border_color=ACCENT_BLUE)
    tb10_1 = s10.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf10_1 = tb10_1.text_frame
    tf10_1.word_wrap = True
    
    sec_points = [
        ("Spring Security Whitelist:", "Configured in SecurityConfig.java. Public endpoints (/api/products/**, /api/auth/**, /api/orders/stream) permit open exploration, while /api/admin/** strictly requires admin authentication."),
        ("BCrypt Cryptographic Hashing:", "All passwords are salted and hashed via BCryptPasswordEncoder with a cost factor of 10 rounds prior to database write, completely neutralizing rainbow table attacks."),
        ("Stateless Role Validation:", "User entity encapsulates roles (ROLE_CUSTOMER, ROLE_ADMIN). Admin endpoints perform explicit role checks, returning HTTP 403 Forbidden on unauthorized access."),
        ("Account Status Toggles:", "Administrators can toggle customer account states (ACTIVE, PENDING_OTP, SUSPENDED) immediately terminating compromised sessions.")
    ]
    for idx, (sh, sd) in enumerate(sec_points):
        p = tf10_1.add_paragraph() if idx > 0 else tf10_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{sh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = sd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s10, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="Notify.lk Sri Lanka SMS Gateway (SmsService.java)", border_color=ACCENT_AMBER)
    tb10_2 = s10.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf10_2 = tb10_2.text_frame
    tf10_2.word_wrap = True
    
    sms_points = [
        ("Sri Lankan Telecom Gateway:", "Direct HTTP POST integration to https://app.notify.lk/api/v1/send, supporting Dialog, Mobitel, Airtel, and Hutch mobile networks."),
        ("Intelligent E.164 Normalization:", "Automatically parses local mobile inputs (e.g. '0771234567' or '771234567') into international E.164 format ('94771234567') before dispatch."),
        ("Time-Bounded 6-Digit OTP:", "Cryptographically generated 6-digit OTP code stored in temporary cache with a 5-minute expiration window."),
        ("Development Fallback Logging:", "When run locally with blank API credentials, SmsService logs OTPs directly to console, ensuring developers can test registration flows offline without SMS costs.")
    ]
    for idx, (sh, sd) in enumerate(sms_points):
        p = tf10_2.add_paragraph() if idx > 0 else tf10_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{sh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_AMBER
        r2 = p.add_run()
        r2.text = sd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s10, 
        "Module 1 handles user security. We used BCrypt with 10 salt rounds to hash all credentials. "
        "For Sri Lankan customers, mobile phone verification is essential. We integrated Notify.lk SMS gateway with automatic "
        "E.164 number formatting, delivering 6-digit OTP codes within 3 to 5 seconds.")

    # =========================================================================
    # SLIDE 11: MODULE 2: PRODUCT CATALOG & MERCHANDISING
    # =========================================================================
    s11 = create_base_slide(prs, "Module 2: Catalog", "Product Merchandising & Instant Faceted Filtering", "Curated catalog of 48 authentic SKUs with rich specifications and dynamic category showcases", 11, total_slides)
    
    add_card(s11, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Catalog Merchandising & Data Seeding", border_color=ACCENT_CYAN)
    tb11_1 = s11.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf11_1 = tb11_1.text_frame
    tf11_1.word_wrap = True
    
    cat_points = [
        ("48 Curated Tech SKUs:", "Seeded across 11 device categories: iPhone cases, Apple Watch straps, GaN fast wall chargers, braided USB-C cables, ANC earbuds, wireless power banks, and VR gear."),
        ("Brand Authority (Apple, Anker, UGREEN):", "Every listing highlights official warranty coverage (12 to 18 months), verified manufacturer origin, and authentic packaging badges."),
        ("Rich Gallery Collections:", "product_gallery_images table stores multi-angle product photography, while product_description_images powers rich visual technical explainers."),
        ("Automated Cold-Start Seeding:", "DataInitializer.java and ProductDescriptions.java automatically populate the Supabase PostgreSQL database on first boot if tables are empty.")
    ]
    for idx, (ch, cd) in enumerate(cat_points):
        p = tf11_1.add_paragraph() if idx > 0 else tf11_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{ch} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = cd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    # Right Side: Visual Showcase Card
    add_card(s11, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="Instant Multi-Facet Filtering Engine (Products.jsx)", border_color=ACCENT_BLUE)
    tb11_2 = s11.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf11_2 = tb11_2.text_frame
    tf11_2.word_wrap = True
    
    filter_points = [
        ("Zustand useFilterStore:", "Maintains reactive state for search queries, categories, brands, price range slider, inStock toggle, and minimum review ratings."),
        ("Zero Full-Page Reloads:", "Filters apply client-side in sub-10ms against cached catalog arrays, or dispatch query parameter requests to /api/products."),
        ("CategoryShowcaseExperience.jsx:", "Interactive visual showcase allowing customers to see curated wearable and audio setups before purchasing."),
        ("Stock Availability Badges:", "Displays real-time inventory count; automatically disables checkout buttons when stock falls to 0, preventing double-selling.")
    ]
    for idx, (fh, fd) in enumerate(filter_points):
        p = tf11_2.add_paragraph() if idx > 0 else tf11_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{fh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_BLUE
        r2 = p.add_run()
        r2.text = fd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s11, 
        "Module 2 delivers a fast product browsing experience. Our catalog contains 48 authentic SKUs across 11 categories. "
        "With Zustand-powered faceted filtering, customers can filter by brand, category, price slider, and in-stock status "
        "without triggering page reloads. Stock availability badges prevent customers from ordering depleted items.")

    # =========================================================================
    # SLIDE 12: MULTI-PRODUCT COMPARISON MATRIX
    # =========================================================================
    s12 = create_base_slide(prs, "Comparison Engine", "Side-by-Side Product Comparison Matrix", "Eliminating buyer cognitive load and multi-tab browsing for high-tech accessories", 12, total_slides)
    
    comp_prods = [
        ("Anker Prime 100W GaN Wall Charger", "LKR 18,500", "Anker (Official Sri Lanka)", "18 Months Official Replacement", "2x USB-C + 1x USB-A (100W Max)", "Free Express Delivery", ACCENT_BLUE),
        ("UGREEN Nexode Pro 65W GaN Charger", "LKR 12,900", "UGREEN Authorized", "12 Months Official Warranty", "2x USB-C + 1x USB-A (65W Max)", "Free Express Delivery", ACCENT_CYAN),
        ("Apple 35W Dual USB-C Power Adapter", "LKR 16,500", "Apple Genuine", "12 Months Apple Care Warranty", "Dual USB-C Port Dynamic Power", "LKR 450 Flat Delivery", ACCENT_EMERALD)
    ]
    for idx, (pname, pprice, pbrand, pwarr, pspec, pdel, pcol) in enumerate(comp_prods):
        left_p = Inches(0.8 + idx * 3.95)
        add_card(s12, left_p, Inches(1.8), Inches(3.8), Inches(3.6), title=f"Compared Item {idx+1}", border_color=pcol)
        tbp = s12.shapes.add_textbox(left_p + Inches(0.2), Inches(2.4), Inches(3.4), Inches(2.8))
        tfp = tbp.text_frame
        tfp.word_wrap = True
        
        p = tfp.paragraphs[0]
        p.text = pname
        p.font.bold = True
        p.font.size = Pt(10.5)
        p.font.color.rgb = TEXT_WHITE
        p.space_after = Pt(2)
        
        pp = tfp.add_paragraph()
        pp.text = pprice
        pp.font.bold = True
        pp.font.size = Pt(13)
        pp.font.color.rgb = pcol
        pp.space_after = Pt(5)
        
        specs = [
            ("Brand:", pbrand),
            ("Warranty:", pwarr),
            ("Output:", pspec),
            ("Delivery:", pdel)
        ]
        for slbl, sval in specs:
            sp = tfp.add_paragraph()
            r1 = sp.add_run()
            r1.text = f"{slbl} "
            r1.font.bold = True
            r1.font.size = Pt(9)
            r1.font.color.rgb = ACCENT_CYAN
            r2 = sp.add_run()
            r2.text = sval
            r2.font.size = Pt(8.8)
            r2.font.color.rgb = TEXT_MUTED
            sp.space_after = Pt(2)
            
    # Bottom Summary Card
    add_card(s12, Inches(0.8), Inches(5.6), Inches(11.733), Inches(1.15), title="Comparison Matrix Mechanics & AI Recommendation", border_color=ACCENT_PURPLE)
    tbb = s12.shapes.add_textbox(Inches(1.0), Inches(6.02), Inches(11.3), Inches(0.65))
    tfb = tbb.text_frame
    tfb.word_wrap = True
    pb = tfb.paragraphs[0]
    pb.text = "Implemented in Comparison.jsx and ComparisonFloatingButton.jsx. Customers select up to 3 accessories from any catalog card. The matrix visually highlights key specification differences (charging wattage, warranty length, return period), provides AI-generated buying advice, and enables one-click cart additions."
    pb.font.size = Pt(9)
    pb.font.color.rgb = TEXT_MUTED
    
    add_speaker_notes(s12, 
        "Consumers in Sri Lanka often have to open multiple tabs to compare chargers or smartwatches. "
        "We built an interactive side-by-side comparison matrix. It allows selecting up to three products, "
        "highlights specification deltas such as wattage and warranty length, and offers AI buying advice to speed up checkout.")

    # =========================================================================
    # SLIDE 13: MODULE 3: ORDER PROCESSING & TRANSACTIONAL INTEGRITY
    # =========================================================================
    s13 = create_base_slide(prs, "Module 3: Order Engine", "Order Processing & ACID Transactional Boundaries", "Managing shopping cart persistence, transactional inventory decrements, and order status transitions", 13, total_slides)
    
    add_card(s13, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Cart State & Checkout Lifecycle", border_color=ACCENT_EMERALD)
    tb13_1 = s13.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf13_1 = tb13_1.text_frame
    tf13_1.word_wrap = True
    
    order_points = [
        ("Zustand useCartStore:", "Synchronizes active cart items, quantity modifiers, and subtotal recalculations in LocalStorage across browser refreshes and session restarts."),
        ("Multi-Step Checkout Flow (Checkout.jsx):", "Collects customer delivery address, contact phone, promo coupon codes, and payment channel selection in a 3-step intuitive stepper."),
        ("VAT & Delivery Threshold Rules:", "Applies dynamic delivery fees based on order total. Automatically triggers FREE islandwide delivery when cart total exceeds LKR 10,000."),
        ("Instant Post-Order Reset:", "Upon receiving HTTP 200 from the backend, the store clears the active cart and transitions directly to the order tracking and invoice synthesis screen.")
    ]
    for idx, (oh, od) in enumerate(order_points):
        p = tf13_1.add_paragraph() if idx > 0 else tf13_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{oh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_EMERALD
        r2 = p.add_run()
        r2.text = od
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s13, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="Backend OrderService & State Machine", border_color=ACCENT_BLUE)
    tb13_2 = s13.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf13_2 = tb13_2.text_frame
    tf13_2.word_wrap = True
    
    tx_points = [
        ("ACID Transaction Boundaries (@Transactional):", "Order placement executes within a single database transaction. If any product stock is insufficient, the entire order is aborted, preventing partial writes."),
        ("Deterministic Inventory Decrement:", "Stock quantities in the products table are decremented atomically upon order creation, preventing race conditions during concurrent checkouts."),
        ("OrderStatusHistory Audit Trail:", "Every order status update creates a permanent record capturing the old status, new status (PLACED -> PROCESSING -> SHIPPED -> DELIVERED), admin username, and notes."),
        ("Real-Time Event Dispatch:", "Immediately triggers OrderStreamService.broadcastOrderUpdate(Order) to notify connected admin and customer browser tabs.")
    ]
    for idx, (th, td) in enumerate(tx_points):
        p = tf13_2.add_paragraph() if idx > 0 else tf13_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{th} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_BLUE
        r2 = p.add_run()
        r2.text = td
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s13, 
        "Module 3 handles order processing and transactional safety. By placing order creation inside Spring's @Transactional boundary, "
        "we ensure stock decrements and order record insertions either succeed completely or roll back entirely. "
        "Furthermore, every status transition writes an audit entry into OrderStatusHistory.")

    # =========================================================================
    # SLIDE 14: MODULE 4: MULTI-PAYMENT CHECKOUT & PDF INVOICING
    # =========================================================================
    s14 = create_base_slide(prs, "Module 4: Payments & Invoices", "Multi-Payment Gateway & Automated PDF Invoicing", "Accommodating regional Sri Lankan payment preferences with immediate client-side fiscal documentation", 14, total_slides)
    
    add_card(s14, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Supported Payment Channels", border_color=ACCENT_AMBER)
    tb14_1 = s14.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf14_1 = tb14_1.text_frame
    tf14_1.word_wrap = True
    
    pay_points = [
        ("Koko 3-Month BNPL:", "3-installment interest-free Buy Now Pay Later integration tailored for high-ticket electronics (smartwatches, Apple gear)."),
        ("Mintpay Split Payments:", "Alternative domestic BNPL mechanism popular with tech-savvy mobile users."),
        ("Direct Bank Wire with Receipt Upload:", "Provides shop bank accounts (Commercial Bank, Sampath Bank) with an image upload modal for deposit slip verification."),
        ("Cash on Delivery (COD):", "Islandwide COD courier delivery with zero upfront financial commitment for cautious online buyers."),
        ("Credit & Debit Cards:", "Direct payment gateway integration for Visa, MasterCard, and American Express settlement.")
    ]
    for idx, (ph, pd) in enumerate(pay_points):
        p = tf14_1.add_paragraph() if idx > 0 else tf14_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{ph} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_AMBER
        r2 = p.add_run()
        r2.text = pd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s14, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="Client-Side PDF Invoice Synthesis (invoicePdf.js)", border_color=ACCENT_CYAN)
    tb14_2 = s14.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf14_2 = tb14_2.text_frame
    tf14_2.word_wrap = True
    
    pdf_points = [
        ("Browser-Side Vector PDF Engine:", "Synthesized directly in the browser via jsPDF and jspdf-autotable, eliminating server rendering load and PDF generator latency."),
        ("Official Commercial Header:", "Embeds NVSHOP.LK logo, business registration number, physical showroom address (Ambalangoda), and customer care hotline."),
        ("Itemized Product & VAT Breakdown:", "Displays SKU names, quantities, unit prices, delivery fee, VAT calculations, and total amount in LKR."),
        ("Order Tracking QR Code:", "Encodes the unique order tracking URL for rapid scanning by couriers and customers."),
        ("Instant Auto-Download:", "Triggered automatically upon order placement and accessible anytime from the user's order history page.")
    ]
    for idx, (ph, pd) in enumerate(pdf_points):
        p = tf14_2.add_paragraph() if idx > 0 else tf14_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{ph} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = pd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s14, 
        "Module 4 addresses payment flexibility. We support credit cards, Koko 3-month interest-free BNPL, "
        "direct bank transfers with slip upload, and Cash on Delivery. To provide instant fiscal documentation, "
        "our browser-side jsPDF engine generates branded tax invoices complete with QR codes and tax breakdowns.")

    # =========================================================================
    # SLIDE 15: MODULE 5: REAL-TIME TELEMETRY (SERVER-SENT EVENTS)
    # =========================================================================
    s15 = create_base_slide(prs, "Module 5: Telemetry", "Real-Time Telemetry & Event-Driven Order Pipeline", "Low-latency streaming architecture eliminating polling overhead and stale order states", 15, total_slides)
    
    add_card(s15, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Why Server-Sent Events (SSE)?", border_color=ACCENT_CYAN)
    tb15_1 = s15.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf15_1 = tb15_1.text_frame
    tf15_1.word_wrap = True
    
    sse_points = [
        ("Unidirectional Protocol Fit:", "E-commerce order transitions originate exclusively on the administrative server. Full-duplex WebSocket complexity is unnecessary."),
        ("Standard HTTP/1.1 & HTTP/2 Transport:", "Operates seamlessly over port 443 through corporate proxies, firewalls, and mobile carrier NATs without special protocols."),
        ("Native Browser EventSource Reconnection:", "Client browsers automatically reconnect with exponential backoff if cellular connections drop on mobile devices."),
        ("Lightweight Server Footprint:", "Maintains persistent HTTP streaming connections without repetitive handshakes or heavy thread pooling."),
        ("Sub-50ms Status Propagation:", "Instant dispatch when orders move from PLACED -> PROCESSING -> SHIPPED -> DELIVERED.")
    ]
    for idx, (rh, rd) in enumerate(sse_points):
        p = tf15_1.add_paragraph() if idx > 0 else tf15_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{rh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = rd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s15, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="OrderStreamService Implementation Architecture", border_color=ACCENT_BLUE)
    tb15_2 = s15.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf15_2 = tb15_2.text_frame
    tf15_2.word_wrap = True
    
    pipe_points = [
        ("1. Client Handshake (/api/orders/stream):", "Spring Boot instantiates an SseEmitter with a 30-minute timeout and dispatches a CONNECTED handshake confirmation event."),
        ("2. Concurrent In-Memory Registry:", "OrderStreamService maintains ConcurrentHashMap<String, Set<SseEmitter>> mapping user emails to active browser tabs, plus an admin broadcast set."),
        ("3. Heartbeat & Garbage Collection:", "Registers onCompletion(), onTimeout(), and onError() hooks to automatically purge dead connections, preventing memory leaks."),
        ("4. Event Broadcast on State Transition:", "When admin updates order status, broadcastOrderUpdate() pushes 'ORDER_STATUS_UPDATE' with ID, status, and timestamp."),
        ("5. Reactive Audio & Visual UI Trigger:", "Admin portal sounds an audio chime on new orders, while customer order tracking updates dynamically without refresh.")
    ]
    for idx, (sh, sd) in enumerate(pipe_points):
        p = tf15_2.add_paragraph() if idx > 0 else tf15_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{sh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_BLUE
        r2 = p.add_run()
        r2.text = sd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s15, 
        "Module 5 implements real-time order telemetry using Server-Sent Events. In Spring Boot, OrderStreamService "
        "registers client SseEmitters in thread-safe maps with complete lifecycle cleanup. When an admin transitions an order status, "
        "the update arrives at the customer's screen in under 35 milliseconds, accompanied by live audio chimes in the admin console.")

    # =========================================================================
    # SLIDE 16: MODULE 5: ADMINISTRATIVE COMMAND CENTER (Admin.jsx)
    # =========================================================================
    s16 = create_base_slide(prs, "Module 5: Admin Portal", "Store & Workshop Admin Command Center", "Over 2,200 lines of reactive operational governance in Admin.jsx for real-time store control", 16, total_slides)
    
    admin_cards = [
        ("1. Real-Time Telemetry Dashboard", 
         "Live statistical KPI cards showing Total Revenue (LKR), Total Orders, Pending Orders, Completed Orders, Catalog Count, and Low-Stock Warnings (<5 units) with live trend metrics.",
         ACCENT_EMERALD),
        ("2. Order Pipeline & Audit Trail", 
         "Comprehensive order table with status filtering. Admins transition orders (PLACED -> PROCESSING -> SHIPPED -> DELIVERED) with one click, entering audit notes into OrderStatusHistory.",
         ACCENT_BLUE),
        ("3. Product Catalog & Asset Manager", 
         "Complete CRUD management for products. Features modal forms for pricing, discounts, warranty terms, VAT rates, and dynamic URL arrays for rich description and gallery imagery.",
         ACCENT_CYAN),
        ("4. User Access & Permission Guards", 
         "Dedicated views for managing registered customer profiles and workshop administrators, featuring instant account status toggles (ACTIVE / SUSPENDED) and role validation.",
         ACCENT_PURPLE)
    ]
    for i, (atitle, adesc, acol) in enumerate(admin_cards):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.8 + row * 2.5)
        
        c = add_card(s16, left, top, Inches(5.75), Inches(2.25), title=atitle, border_color=acol)
        tb = s16.shapes.add_textbox(left + Inches(0.2), top + Inches(0.65), Inches(5.35), Inches(1.4))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = adesc
        p.font.size = Pt(9.5)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)
        
    add_speaker_notes(s16, 
        "Our administrative console in admin_frontend/src/pages/Admin.jsx comprises over 2,200 lines of reactive code. "
        "It provides store managers with instant KPI cards, live order status management with audio cues, complete catalog CRUD, "
        "and customer access controls, fully addressing the owner's operational requirements.")

    # =========================================================================
    # SLIDE 17: SUPPLY CHAIN, REVIEW MODERATION & SHOWROOM CMS
    # =========================================================================
    s17 = create_base_slide(prs, "Operations & CMS", "Supply Chain, Review Moderation & Showroom CMS", "Empowering retail managers to govern vendor directories, customer feedback, and showroom branding", 17, total_slides)
    
    c1 = add_card(s17, Inches(0.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Supplier Ledger Management", border_color=ACCENT_CYAN)
    tb1 = s17.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf1 = tb1.text_frame
    tf1.word_wrap = True
    p = tf1.paragraphs[0]
    p.text = "Vendor Directory (SuppliersTab.jsx):"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_CYAN
    p.space_after = Pt(4)
    for line in [
        "Tracks official authorized distributors (Apple, Anker, UGREEN)",
        "Direct contact person, phone, email, and facility address records",
        "Itemized catalog items supplied by each partner",
        "Low-stock reorder triggers when warehouse items fall below 5 units"
    ]:
        p = tf1.add_paragraph()
        p.text = f"• {line}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)

    c2 = add_card(s17, Inches(4.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Verified Review Moderation", border_color=ACCENT_AMBER)
    tb2 = s17.shapes.add_textbox(Inches(5.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf2 = tb2.text_frame
    tf2.word_wrap = True
    p = tf2.paragraphs[0]
    p.text = "Feedback Governance Queue:"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_AMBER
    p.space_after = Pt(4)
    for line in [
        "All customer reviews enter a 'PENDING' moderation state",
        "Admins verify purchase validity before publishing to storefront",
        "Protects against spam, foul language, and competitor smear attacks",
        "Approved ratings dynamically recalculate average product scores"
    ]:
        p = tf2.add_paragraph()
        p.text = f"• {line}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)

    c3 = add_card(s17, Inches(8.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Dynamic Showroom & Hero CMS", border_color=ACCENT_PURPLE)
    tb3 = s17.shapes.add_textbox(Inches(9.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf3 = tb3.text_frame
    tf3.word_wrap = True
    p = tf3.paragraphs[0]
    p.text = "Showroom Visual Customizer:"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_PURPLE
    p.space_after = Pt(4)
    for line in [
        "Manage active Hero Carousel banners and CTA buttons",
        "Upload and curate VR Lounge and sound testing showroom photos",
        "Update shop hotlines (+94 77 123 4567) and business hours",
        "Trigger on-demand RAG vector embedding re-synchronization"
    ]:
        p = tf3.add_paragraph()
        p.text = f"• {line}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)
        
    add_speaker_notes(s17, 
        "Operational governance extends beyond simple product listings. The admin portal features a supplier directory "
        "tracking authorized partners like Apple and Anker, a review moderation queue ensuring verified testimonials, "
        "and a visual CMS to update hero banners and showroom photos.")

    # =========================================================================
    # SLIDE 18: MODULE 6: AI CUSTOMER CARE & RAG PIPELINE
    # =========================================================================
    s18 = create_base_slide(prs, "Module 6: Generative AI", "Dual-Model RAG Customer Care Specialist", "Domain-grounded retail intelligence powered by Groq LPUs, Gemini embeddings & pgvector", 18, total_slides)
    
    add_card(s18, Inches(0.8), Inches(1.8), Inches(7.5), Inches(4.9), title="4-Stage Retrieval-Augmented Generation Pipeline", border_color=ACCENT_PURPLE)
    tbr = s18.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(7.1), Inches(4.1))
    tfr = tbr.text_frame
    tfr.word_wrap = True
    
    rag_steps = [
        ("Stage 1: Semantic Vector & Inventory Retrieval", 
         "Incoming customer query is compared against shop_knowledge chunks in PostgreSQL via pgvector cosine distance (1 - [embedding <=> query]). Live product catalog is concurrently queried for keyword matches."),
        ("Stage 2: Dynamic Context Synthesis", 
         "Top 4 vector chunks (covering warranty policies, Ambalangoda showroom address at 185/1/2B New Road, business hours) and matching in-stock products are assembled into a factual grounding prompt."),
        ("Stage 3: Persona Governance & Strict Safety Guardrails", 
         "System prompt enforces an authoritative retail tech advisor persona. Strict system rule: ZERO EMOJIS anywhere in responses to maintain enterprise-grade professionalism."),
        ("Stage 4: Hardware Accelerated Inference & Graceful Fallback", 
         "Groq Cloud LPUs run Qwen 27B model achieving <800ms response latency. If third-party APIs experience rate limits, an automated heuristic state machine synthesizes answers directly from database records.")
    ]
    for idx, (stitle, sdesc) in enumerate(rag_steps):
        p = tfr.add_paragraph() if idx > 0 else tfr.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{stitle}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = sdesc
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s18, Inches(8.7), Inches(1.8), Inches(3.8), Inches(4.9), title="AI System Metrics", border_color=ACCENT_CYAN)
    tbm = s18.shapes.add_textbox(Inches(8.9), Inches(2.4), Inches(3.4), Inches(4.1))
    tfm = tbm.text_frame
    tfm.word_wrap = True
    
    rag_stats = [
        ("< 800ms", "Groq LPU Natural Language Inference Latency"),
        ("768 Dimensions", "Google Gemini text-embedding-004 vector representation"),
        ("0% Hallucinations", "Direct factual grounding on verified store policies & stock"),
        ("100% Uptime", "Graceful context fallback state machine when offline")
    ]
    for idx, (sval, sdesc) in enumerate(rag_stats):
        p = tfm.add_paragraph() if idx > 0 else tfm.paragraphs[0]
        p.text = sval
        p.font.bold = True
        p.font.size = Pt(13)
        p.font.color.rgb = ACCENT_PURPLE if idx%2==0 else ACCENT_CYAN
        p2 = tfm.add_paragraph()
        p2.text = sdesc
        p2.font.size = Pt(8.8)
        p2.font.color.rgb = TEXT_MUTED
        p2.space_after = Pt(7)
        
    add_speaker_notes(s18, 
        "Module 6 features our AI assistant, 'NV Support'. We implemented Retrieval-Augmented Generation to eliminate "
        "hallucinations. Customer questions retrieve store policy and inventory embeddings using pgvector, synthesize a factual prompt, "
        "and generate responses in under 800ms via Groq LPUs. A deterministic fallback ensures 100% uptime even during network interruptions.")

    # =========================================================================
    # SLIDE 19: RELATIONAL & VECTOR DATABASE DESIGN (ERD)
    # =========================================================================
    s19 = create_base_slide(prs, "Database Design", "Relational Schema & Vector Persistence (ERD)", "Thirteen normalized tables in Supabase PostgreSQL with pgvector cosine similarity integration", 19, total_slides)
    
    add_card(s19, Inches(0.8), Inches(1.8), Inches(6.5), Inches(4.9), title="Relational Data Architecture (13 Core Tables)", border_color=ACCENT_BLUE)
    tbe1 = s19.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.1), Inches(4.1))
    tfe1 = tbe1.text_frame
    tfe1.word_wrap = True
    
    tables_list = [
        ("users & admins:", "Stores customer and admin credentials, BCrypt password hashes, and verified phone/email."),
        ("products & images:", "Normalized 1:N relations for product_gallery_images and product_description_images."),
        ("orders & order_items:", "ACID parent-child relationship capturing totals, tax, shipping, and itemized items."),
        ("order_status_history:", "Chronological audit trail recording each status transition, notes, and admin user."),
        ("payment_transactions:", "Tracks payment methods (Koko, PayHere, COD, Bank Transfer) and transaction IDs."),
        ("reviews & suppliers:", "Product reviews with verified purchase flags and supply chain supplier ledgers."),
        ("shop_details & cms:", "Singleton configuration table, hero_slides, and showroom_photos.")
    ]
    for idx, (th, td) in enumerate(tables_list):
        p = tfe1.add_paragraph() if idx > 0 else tfe1.paragraphs[0]
        p.space_after = Pt(3)
        r1 = p.add_run()
        r1.text = f"• {th} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = td
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s19, Inches(7.6), Inches(1.8), Inches(4.9), Inches(4.9), title="Optimization & Vector Capabilities", border_color=ACCENT_EMERALD)
    tbe2 = s19.shapes.add_textbox(Inches(7.8), Inches(2.4), Inches(4.5), Inches(4.1))
    tfe2 = tbe2.text_frame
    tfe2.word_wrap = True
    
    db_opts = [
        ("pgvector Extension:", "Stores 768-dimensional mathematical embeddings in shop_knowledge. Performs native cosine distance queries in SQL using the <=> operator."),
        ("Elimination of N+1 Queries:", "Configured Hibernate @BatchSize(size = 50) and default_batch_fetch_size=50 on collections, cutting database roundtrips by >80%."),
        ("HikariCP Connection Pool:", "Maintains an optimized pool of 20 concurrent connections with aggressive heartbeat validation, preventing pool exhaustion under burst loads."),
        ("Strategic B-Tree Indexing:", "Indexes on orders(user_email), orders(created_at), products(category), and products(brand) ensure sub-10ms query execution.")
    ]
    for idx, (oh, od) in enumerate(db_opts):
        p = tfe2.add_paragraph() if idx > 0 else tfe2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"{oh}\n"
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_EMERALD
        r2 = p.add_run()
        r2.text = od
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s19, 
        "Our database schema is normalized to 3NF across 13 core tables on Supabase Cloud PostgreSQL. "
        "To solve the common N+1 query performance bottleneck when loading galleries, we configured Hibernate batch fetching. "
        "Crucially, the pgvector extension enables us to store 768-dimensional embeddings and query them natively in SQL.")

    # =========================================================================
    # SLIDE 20: VERIFICATION, TESTING & QUALITY ASSURANCE
    # =========================================================================
    s20 = create_base_slide(prs, "Verification & Testing", "System Verification & Test Execution Audit", "Comprehensive test pyramid coverage validating functional reliability and security compliance", 20, total_slides)
    
    test_cases = [
        ("TC-01", "Auth / Register", "Submit registration with valid Sri Lankan phone", "User saved with PENDING_OTP; SMS OTP dispatched", "PASSED"),
        ("TC-02", "Auth / OTP", "Submit invalid or expired verification code", "HTTP 400 Bad Request: 'Invalid verification code'", "PASSED"),
        ("TC-03", "Auth / BCrypt", "Inspect password column in PostgreSQL", "60-char BCrypt hash ($2a$10$...); plaintext absent", "PASSED"),
        ("TC-04", "Catalog / Filter", "Filter Category='Power Banks', inStock=true", "Returns only in-stock items matching category", "PASSED"),
        ("TC-05", "Comparison", "Attempt to add 4th item to comparison matrix", "Rejected with MAX_REACHED; UI toast shown", "PASSED"),
        ("TC-06", "Cart Persistence", "Add items to cart and refresh browser tab", "Zustand state preserved accurately in localStorage", "PASSED"),
        ("TC-07", "Order Checkout", "Submit checkout with Cash on Delivery (COD)", "Order created; stock decremented; invoice ready", "PASSED"),
        ("TC-08", "Telemetry / SSE", "Admin transitions order status to SHIPPED", "Client tab receives update in <35ms without refresh", "PASSED"),
        ("TC-09", "AI / RAG Query", "Inquire: 'What is the warranty for Anker chargers?'", "AI answers: '18 Months Official Warranty' (No emojis)", "PASSED"),
        ("TC-10", "AI / Fallback", "Simulate Groq API cloud connection outage", "Gracefully falls back to local database context", "PASSED")
    ]
    
    tbl_shape20 = s20.shapes.add_table(11, 5, Inches(0.8), Inches(1.8), Inches(11.733), Inches(4.8))
    tbl20 = tbl_shape20.table
    tbl20.columns[0].width = Inches(1.1)
    tbl20.columns[1].width = Inches(1.8)
    tbl20.columns[2].width = Inches(4.0)
    tbl20.columns[3].width = Inches(3.633)
    tbl20.columns[4].width = Inches(1.2)
    
    th_names20 = ["Test ID", "Target Module", "Test Input / Scenario Action", "Observed System Response", "Status"]
    for i, hn in enumerate(th_names20):
        c = tbl20.cell(0, i)
        c.fill.solid()
        c.fill.fore_color.rgb = PILL_BG
        p = c.text_frame.paragraphs[0]
        p.text = hn
        p.font.name = FONT_HEADING
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = ACCENT_CYAN
        
    for r_i, (tid, tmod, tact, texp, tstat) in enumerate(test_cases):
        r_num = r_i + 1
        for c_i, val in enumerate([tid, tmod, tact, texp, tstat]):
            c = tbl20.cell(r_num, c_i)
            c.fill.solid()
            c.fill.fore_color.rgb = CARD_BG if r_i % 2 == 0 else CARD_BG_ALT
            p = c.text_frame.paragraphs[0]
            p.text = val
            p.font.name = FONT_BODY
            p.font.size = Pt(8.5)
            if c_i == 4:
                p.font.bold = True
                p.font.color.rgb = ACCENT_EMERALD
            elif c_i == 0:
                p.font.bold = True
                p.font.color.rgb = ACCENT_CYAN
            else:
                p.font.color.rgb = TEXT_WHITE if c_i == 1 else TEXT_MUTED
                
    add_speaker_notes(s20, 
        "Quality assurance followed the testing pyramid model using JUnit 5, Mockito, and manual acceptance testing. "
        "Our test matrix verified critical paths across authentication, cart persistence, transactional checkout, "
        "sub-35ms SSE propagation, and AI fallback resilience, achieving a 100% pass rate.")

    # =========================================================================
    # SLIDE 21: PERFORMANCE BENCHMARKS & METRICS
    # =========================================================================
    s21 = create_base_slide(prs, "Performance & Stress Testing", "System Benchmarks & Stress Test Results", "Empirical validation of API throughput, connection pool stability, and frontend responsiveness", 21, total_slides)
    
    metrics_top = [
        ("84 ms", "Average REST Read Latency", "<190ms 99th percentile across 1,000 requests", ACCENT_CYAN),
        ("< 35 ms", "SSE Push Propagation", "Real-time latency from admin edit to client view", ACCENT_EMERALD),
        ("250 Users", "Concurrent SSE Streams", "Zero connection drops; stable ~380MB heap", ACCENT_BLUE),
        ("96 / 100", "Google Lighthouse Score", "Desktop performance score; 91/100 on mobile", ACCENT_PURPLE)
    ]
    for idx, (mval, mtitle, msub, mcol) in enumerate(metrics_top):
        left_m = Inches(0.8 + idx * 2.98)
        add_card(s21, left_m, Inches(1.8), Inches(2.8), Inches(1.8), border_color=mcol)
        tbm = s21.shapes.add_textbox(left_m + Inches(0.15), Inches(1.9), Inches(2.5), Inches(1.5))
        tfm = tbm.text_frame
        tfm.word_wrap = True
        
        p = tfm.paragraphs[0]
        p.text = mval
        p.font.bold = True
        p.font.size = Pt(22)
        p.font.color.rgb = mcol
        p.space_after = Pt(2)
        
        p2 = tfm.add_paragraph()
        p2.text = mtitle
        p2.font.bold = True
        p2.font.size = Pt(10)
        p2.font.color.rgb = TEXT_WHITE
        p2.space_after = Pt(2)
        
        p3 = tfm.add_paragraph()
        p3.text = msub
        p3.font.size = Pt(8.5)
        p3.font.color.rgb = TEXT_MUTED
        
    add_card(s21, Inches(0.8), Inches(3.8), Inches(11.733), Inches(2.9), title="Detailed Stress Testing Insights", border_color=CARD_BORDER)
    tbi = s21.shapes.add_textbox(Inches(1.0), Inches(4.35), Inches(11.3), Inches(2.2))
    tfi = tbi.text_frame
    tfi.word_wrap = True
    
    insights = [
        ("HikariCP Connection Pool Saturation:", "Under sustained peak traffic of 50 concurrent transactional database writes, HikariCP pool utilization peaked at 62%, with zero connection timeout exceptions and an average wait time under 12ms."),
        ("Vite Asset Optimization:", "Tree-shaking and Rollup production bundling resulted in a production client payload of under 320KB gzipped, enabling instant sub-1.2s First Contentful Paint (FCP) on 4G networks."),
        ("Server-Sent Events Memory Retention:", "Continuous 4-hour soak testing with 250 active browser connections proved zero memory leakage; JVM garbage collection remained flat thanks to onCompletion() emitter cleanup."),
        ("Groq LPU Inference Stability:", "Average natural language generation latency for RAG support questions remained steady at 740ms, providing near-instant responses compared to typical 3-5 second cloud LLM turnarounds.")
    ]
    for idx, (ih, idesc) in enumerate(insights):
        p = tfi.add_paragraph() if idx > 0 else tfi.paragraphs[0]
        p.space_after = Pt(3)
        r1 = p.add_run()
        r1.text = f"{ih} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = idesc
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s21, 
        "Stress testing validated our non-functional goals: average REST API read latency was 84 milliseconds, "
        "SSE order propagation took less than 35ms, and the backend held 250 concurrent streaming connections with zero leaks. "
        "Frontend Lighthouse score achieved a 96 on desktop and 91 on mobile.")

    # =========================================================================
    # SLIDE 22: PROJECT MANAGEMENT, BUDGET & CONVERSION PLAN (CH. 7)
    # =========================================================================
    s22 = create_base_slide(prs, "Project Management", "Budget, Resource Allocation & Conversion Strategy", "Examining financial feasibility (Ch. 7.11) and proposed parallel store implementation (Ch. 7.12)", 22, total_slides)
    
    # 3 Cards: Budget Breakdown, Risk Management, Parallel Conversion
    add_card(s22, Inches(0.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Budget Analysis (Thesis 7.11)", border_color=ACCENT_EMERALD)
    tb22_1 = s22.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf22_1 = tb22_1.text_frame
    tf22_1.word_wrap = True
    p = tf22_1.paragraphs[0]
    p.text = "Capital Cost Evaluation:"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_EMERALD
    p.space_after = Pt(3)
    
    budget_items = [
        ("Domain & TLS Cert:", "LKR 6,500"),
        ("Cloud Infrastructure:", "LKR 18,000 (Railway/Vercel/Supabase)"),
        ("SMS Gateway API:", "LKR 5,000 (Notify.lk balance)"),
        ("Contingency (10%):", "LKR 3,850"),
        ("Total Estimated:", "LKR 42,350"),
        ("Client Budget Range:", "LKR 40,000 – 50,000 (MET ✔)")
    ]
    for b_item, b_val in budget_items:
        p = tf22_1.add_paragraph()
        p.text = f"• {b_item} {b_val}"
        p.font.size = Pt(8.8)
        p.font.color.rgb = TEXT_WHITE if "MET" in b_val else TEXT_MUTED
        p.space_after = Pt(3)

    add_card(s22, Inches(4.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Risk Management (Thesis 7.8)", border_color=ACCENT_AMBER)
    tb22_2 = s22.shapes.add_textbox(Inches(5.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf22_2 = tb22_2.text_frame
    tf22_2.word_wrap = True
    p = tf22_2.paragraphs[0]
    p.text = "Identified Risks & Mitigation:"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_AMBER
    p.space_after = Pt(3)
    for line in [
        "Risk: Technology unfamiliarity in Week 1-2 -> Mitigated by structured module research",
        "Risk: Local MySQL schema drift -> Resolved by migrating to unified Supabase PostgreSQL",
        "Risk: Payment gateway credential delays -> Mitigated by robust multi-payment fallback options",
        "Risk: Non-technical staff errors -> Mitigated by simplified Admin dashboard with confirmation modals"
    ]:
        p = tf22_2.add_paragraph()
        p.text = f"⚠ {line}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(3.5)

    add_card(s22, Inches(8.8), Inches(1.8), Inches(3.7), Inches(4.9), title="Parallel Conversion Plan (7.12)", border_color=ACCENT_CYAN)
    tb22_3 = s22.shapes.add_textbox(Inches(9.0), Inches(2.4), Inches(3.3), Inches(4.1))
    tf22_3 = tb22_3.text_frame
    tf22_3.word_wrap = True
    p = tf22_3.paragraphs[0]
    p.text = "Proposed 8-Week Transition:"
    p.font.bold = True
    p.font.size = Pt(9.5)
    p.font.color.rgb = ACCENT_CYAN
    p.space_after = Pt(3)
    for line in [
        "Weeks 1–4: Parallel running; walk-in sales recorded in web platform while spreadsheet continues",
        "Weeks 5–6: Verification of inventory accuracy between physical stock and cloud database",
        "Week 7: Staff training on live order handling and status transitions",
        "Week 8: Full cutover; web platform becomes primary inventory truth; spreadsheet retired"
    ]:
        p = tf22_3.add_paragraph()
        p.text = f"✔ {line}"
        p.font.size = Pt(8.5)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(3.5)
        
    add_speaker_notes(s22, 
        "In Chapter 7, we performed cost and risk analysis. The estimated total cost of LKR 42,350 is within the client's "
        "LKR 40,000–50,000 budget. For implementation, we proposed an 8-week parallel conversion technique so the Ambalangoda showroom "
        "maintains uninterrupted daily cash flow while staff transition from manual spreadsheets to the web platform.")

    # =========================================================================
    # SLIDE 23: SYSTEM EVALUATION & ACHIEVEMENT MATRIX (CH. 8)
    # =========================================================================
    s23 = create_base_slide(prs, "Evaluation & Discussion", "System Evaluation: Achievement of Objectives (Ch. 8)", "Formal audit against seven project objectives and comparison with pre-project manual baseline", 23, total_slides)
    
    eval_matrix = [
        ("Obj 1: Storefront", "Faceted search, 48 products, 11 categories, responsive design", "MET", "Fully implemented in React 18/Vite; 96 Lighthouse performance"),
        ("Obj 2: Multi-Payment", "Koko BNPL, Card, Bank wire slip upload, COD & jsPDF invoices", "MET", "Synthesizes commercial PDF invoices with tax breakdown and QR codes"),
        ("Obj 3: Authentication", "BCrypt 10 salt rounds, role guards, Notify.lk SMS OTP", "MET", "Genuine SMS delivery to Sri Lankan numbers; zero plaintext passwords"),
        ("Obj 4: Admin Dashboard", "Live KPI cards, order transitions, low-stock reorder badges", "MET", "Over 2,200 lines in Admin.jsx with chronological OrderStatusHistory"),
        ("Obj 5: Real-Time SSE", "Server-Sent Events streaming to admin and customer displays", "MET", "Sub-35ms status propagation latency with live audio chimes"),
        ("Obj 6: RAG AI Assistant", "Domain-grounded support with zero hallucinations", "MET", "Groq Qwen 27B + pgvector cosine search; local heuristic fallback"),
        ("Obj 7: Operations CMS", "Hero slides customizer, showroom gallery, review moderation", "MET", "Full CRUD control over promotional banners and verified feedback")
    ]
    
    tbl_shape23 = s23.shapes.add_table(8, 4, Inches(0.8), Inches(1.8), Inches(11.733), Inches(4.8))
    tbl23 = tbl_shape23.table
    tbl23.columns[0].width = Inches(2.2)
    tbl23.columns[1].width = Inches(4.3)
    tbl23.columns[2].width = Inches(1.3)
    tbl23.columns[3].width = Inches(3.933)
    
    headers23 = ["Project Objective", "Documented Implementation Deliverables", "Audit Status", "Observed Verification Evidence"]
    for i, hn in enumerate(headers23):
        c = tbl23.cell(0, i)
        c.fill.solid()
        c.fill.fore_color.rgb = PILL_BG
        p = c.text_frame.paragraphs[0]
        p.text = hn
        p.font.name = FONT_HEADING
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = ACCENT_CYAN
        
    for r_i, (obj_n, deliv, stat, evid) in enumerate(eval_matrix):
        r_num = r_i + 1
        for c_i, val in enumerate([obj_n, deliv, stat, evid]):
            c = tbl23.cell(r_num, c_i)
            c.fill.solid()
            c.fill.fore_color.rgb = CARD_BG if r_i % 2 == 0 else CARD_BG_ALT
            p = c.text_frame.paragraphs[0]
            p.text = val
            p.font.name = FONT_BODY
            p.font.size = Pt(8.5)
            if c_i == 2:
                p.font.bold = True
                p.font.color.rgb = ACCENT_EMERALD
            elif c_i == 0:
                p.font.bold = True
                p.font.color.rgb = TEXT_WHITE
            else:
                p.font.color.rgb = TEXT_MUTED
                
    add_speaker_notes(s23, 
        "Chapter 8 critically evaluated the system against the seven objectives established at the outset. "
        "As summarized in this audit matrix, all seven objectives were fully met with concrete implementation "
        "and verification evidence documented across our testing suites and cloud deployments.")

    # =========================================================================
    # SLIDE 24: LIVE DEMONSTRATION SCENARIOS & WALKTHROUGH
    # =========================================================================
    s24 = create_base_slide(prs, "System Demonstration", "Live Demonstration: End-to-End User Journeys", "Key operational walkthroughs ready for examiner evaluation and system inspection", 24, total_slides)
    
    demo_scenarios = [
        ("Journey 1: Customer Browsing & Instant Faceted Filter", 
         "Demonstrating reactive search across 48 items, brand filtering (Apple, Anker, UGREEN), price slider adjustments, and side-by-side comparison of 3 accessories with spec delta highlighting.",
         ACCENT_CYAN),
        ("Journey 2: Multi-Payment Checkout & Vector PDF Synthesis", 
         "Selecting items into cart, triggering free delivery threshold (>LKR 10,000), choosing Koko BNPL or Cash on Delivery, submitting order, and observing immediate client-side PDF invoice generation.",
         ACCENT_BLUE),
        ("Journey 3: Real-Time SSE Telemetry & Audio Alert Chime", 
         "Observing the admin command dashboard play an audio chime the instant the customer places the order. Admin transitions order to 'SHIPPED', and customer tracking tab updates in <35ms.",
         ACCENT_EMERALD),
        ("Journey 4: RAG AI Customer Care Specialist ('NV Support')", 
         "Asking technical questions ('What is the warranty for Anker chargers?', 'Where is your showroom?'). Observing sub-second Groq LPU inference, zero emojis, and verified store grounding.",
         ACCENT_PURPLE)
    ]
    for i, (dtitle, ddesc, dcol) in enumerate(demo_scenarios):
        row = i // 2
        col = i % 2
        left = Inches(0.8 + col * 5.95)
        top = Inches(1.8 + row * 2.5)
        
        c = add_card(s24, left, top, Inches(5.75), Inches(2.25), title=dtitle, border_color=dcol)
        tb = s24.shapes.add_textbox(left + Inches(0.2), top + Inches(0.65), Inches(5.35), Inches(1.4))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = ddesc
        p.font.size = Pt(9.5)
        p.font.color.rgb = TEXT_MUTED
        p.space_after = Pt(4)
        
    add_speaker_notes(s24, 
        "For our live demonstration, we have structured four core scenarios: 1) Product exploration and side-by-side comparison, "
        "2) Checkout with instant commercial PDF tax invoice generation, 3) Real-time order push via Server-Sent Events with admin audio chimes, "
        "and 4) Interactive questioning of our grounded RAG customer care specialist.")

    # =========================================================================
    # SLIDE 25: LESSONS LEARNED & FUTURE ROADMAP (CH. 9)
    # =========================================================================
    s25 = create_base_slide(prs, "Conclusion & Roadmap", "Academic Learnings & Strategic System Roadmap", "Key software engineering competencies mastered and planned enhancements (Thesis Ch. 9)", 25, total_slides)
    
    # 2 Cards: Academic Reflection & Future Roadmap
    add_card(s25, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.9), title="Key Academic & Engineering Learnings", border_color=ACCENT_BLUE)
    tb25_1 = s25.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.1))
    tf25_1 = tb25_1.text_frame
    tf25_1.word_wrap = True
    
    learn_points = [
        ("Decoupled Micro-Architectures:", "Learned the immense benefits of decoupling client SPAs from Spring Boot APIs, enabling independent scaling and eliminating UI thread bottlenecks."),
        ("Event-Driven Real-Time Streaming:", "Mastered persistent Server-Sent Events, lifecycle garbage collection, and thread safety in high-concurrency Java microservices."),
        ("Production RAG & Vector Embeddings:", "Gained practical engineering experience integrating pgvector similarity search, prompt grounding, and deterministic heuristic fallbacks."),
        ("ACID Integrity & Performance Tuning:", "Understood how to eliminate N+1 query bottlenecks with Hibernate batch size settings and enforce strict transactional boundaries.")
    ]
    for idx, (lh, ld) in enumerate(learn_points):
        p = tf25_1.add_paragraph() if idx > 0 else tf25_1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"✔ {lh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = ld
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_card(s25, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.9), title="Future Roadmap & Planned Enhancements", border_color=ACCENT_EMERALD)
    tb25_2 = s25.shapes.add_textbox(Inches(7.0), Inches(2.4), Inches(5.3), Inches(4.1))
    tf25_2 = tb25_2.text_frame
    tf25_2.word_wrap = True
    
    road_points = [
        ("Phase 1: React Native Mobile Storefront:", "Develop native iOS and Android apps with biometric authentication (Face ID) and Firebase push notifications."),
        ("Phase 2: Augmented Reality (AR) Previews:", "Integrate WebXR to allow customers to preview smartwatches on their wrist and check 3D dimensions of multi-port desktop chargers."),
        ("Phase 3: Automated Supplier Restocking:", "Machine learning predictive restocking triggers that auto-generate purchase orders to Apple, Anker, and UGREEN when sales velocity spikes."),
        ("Phase 4: Central Bank LANKAQR Standard:", "Integrate direct Sri Lanka LANKAQR scanning for frictionless mobile digital wallet checkout.")
    ]
    for idx, (rh, rd) in enumerate(road_points):
        p = tf25_2.add_paragraph() if idx > 0 else tf25_2.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"• {rh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_EMERALD
        r2 = p.add_run()
        r2.text = rd
        r2.font.size = Pt(8.8)
        r2.font.color.rgb = TEXT_MUTED
        
    add_speaker_notes(s25, 
        "This project provided invaluable software engineering experience across decoupled architectures, "
        "real-time SSE streaming, and production RAG pipelines. Looking ahead, our roadmap includes a React Native mobile app, "
        "WebXR augmented reality product placement, and predictive supplier restocking.")

    # =========================================================================
    # SLIDE 26: ACKNOWLEDGMENTS, CONCLUSION & Q&A
    # =========================================================================
    s26 = create_base_slide(prs, "Conclusion & Defense", "Project Conclusion & Defense Q&A", "NVSHOP.LK represents an enterprise-grade, validated omni-channel retail reference implementation", 26, total_slides)
    
    # Left Card: Summary of Deliverables
    add_card(s26, Inches(0.8), Inches(1.8), Inches(6.0), Inches(4.9), title="Summary of Delivered Engineering Assets", border_color=ACCENT_BLUE)
    tbc1 = s26.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.6), Inches(4.1))
    tfc1 = tbc1.text_frame
    tfc1.word_wrap = True
    
    delivs = [
        ("Dual Reactive SPAs:", "Customer Storefront + Admin Command Center in React 18 / Vite 8."),
        ("Enterprise REST API:", "12 Controllers, 9 Services, 13 Entities, and 9 Repositories in Spring Boot."),
        ("Event-Driven Telemetry:", "Sub-35ms reactive Server-Sent Events order update stream with audio chimes."),
        ("Grounded AI Assistant:", "Dual-model RAG specialist powered by Groq LPUs & Supabase pgvector."),
        ("Production Cloud Deployments:", "Live on Railway, Vercel, and Supabase PostgreSQL."),
        ("Comprehensive Thesis Report:", "147-page formal academic thesis documenting analysis, design, and testing.")
    ]
    for idx, (dh, dd) in enumerate(delivs):
        p = tfc1.add_paragraph() if idx > 0 else tfc1.paragraphs[0]
        p.space_after = Pt(4)
        r1 = p.add_run()
        r1.text = f"✔ {dh} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = dd
        r2.font.size = Pt(9)
        r2.font.color.rgb = TEXT_WHITE
        
    # Right Card: Acknowledgments & Q&A
    add_card(s26, Inches(7.1), Inches(1.8), Inches(5.4), Inches(4.9), title="Acknowledgments & Examiner Q&A", border_color=ACCENT_EMERALD)
    tbc2 = s26.shapes.add_textbox(Inches(7.3), Inches(2.4), Inches(5.0), Inches(4.1))
    tfc2 = tbc2.text_frame
    tfc2.word_wrap = True
    
    p = tfc2.paragraphs[0]
    p.text = "Sincere Acknowledgments:"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = TEXT_WHITE
    p.space_after = Pt(6)
    
    ack_lines = [
        ("Project Supervisor:", "Mrs. SCM De S Sirisuriya (Faculty of Computing, KDU)"),
        ("Retail Client:", "Owner & Staff of NV Shop (185/1/2B New Road, Ambalangoda)"),
        ("Academic Institution:", "Department of Computer Science, Faculty of Computing, KDU"),
        ("Module & Group:", "CS2993 Group Project in Software Development • Group 11"),
        ("Source Code:", "github.com/ThenujayaPerera/2nd-Year-Software-Project")
    ]
    for albl, aval in ack_lines:
        p = tfc2.add_paragraph()
        p.space_after = Pt(2.5)
        r1 = p.add_run()
        r1.text = f"{albl} "
        r1.font.bold = True
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = ACCENT_CYAN
        r2 = p.add_run()
        r2.text = aval
        r2.font.size = Pt(9)
        r2.font.color.rgb = TEXT_MUTED
        
    p_qa = tfc2.add_paragraph()
    p_qa.space_before = Pt(12)
    p_qa.text = "Thank you. The floor is now open for questions and live demonstration."
    p_qa.font.bold = True
    p_qa.font.size = Pt(10.5)
    p_qa.font.color.rgb = ACCENT_AMBER
    
    add_speaker_notes(s26, 
        "In conclusion, NVSHOP.LK proves that decoupled architectures, event-driven streaming, and retrieval-augmented "
        "generative AI can modernize regional commerce while staying strictly within commercial client budgets. "
        "We sincerely thank our supervisor Mrs. SCM De S Sirisuriya and the staff of NV Shop. "
        "We are now ready for your questions and the live demonstration.")

    # -------------------------------------------------------------------------
    # SAVE PRESENTATION
    # -------------------------------------------------------------------------
    output_filename = "NVSHOP_Group_11_Second_Year_Software_Project_Presentation.pptx"
    output_path = os.path.join(root_dir, output_filename)
    prs.save(output_path)
    print(f"Successfully generated Group 11 presentation with {len(prs.slides)} slides at: {output_path}")
    return output_path

if __name__ == "__main__":
    build_presentation()
