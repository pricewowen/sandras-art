"""Build docs/handover/admin-guide.docx for PROJ-406 / 407 / 408.

Comprehensive Admin and Super admin guide in plain language.
Screenshot slots are placeholders for manual capture (view-only).
"""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

OUT = Path(__file__).resolve().parent / "admin-guide.docx"


def set_run_font(run, size=11, bold=False, italic=False, color=None):
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color is not None:
        run.font.color.rgb = color


def add_title(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, 24, True)
    p.paragraph_format.space_after = Pt(4)


def add_subtitle(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, 11, False, color=RGBColor(0x55, 0x55, 0x55))
    p.paragraph_format.space_after = Pt(16)


def add_h1(doc, text):
    p = doc.add_heading(text, level=1)
    for run in p.runs:
        set_run_font(run, 16, True)


def add_h2(doc, text):
    p = doc.add_heading(text, level=2)
    for run in p.runs:
        set_run_font(run, 13, True)


def add_h3(doc, text):
    p = doc.add_heading(text, level=3)
    for run in p.runs:
        set_run_font(run, 12, True)


def add_p(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, 11, False)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        run = p.add_run(item)
        set_run_font(run, 11, False)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        run = p.add_run(item)
        set_run_font(run, 11, False)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = ""
        run = cell.paragraphs[0].add_run(h)
        set_run_font(run, 11, True)
    for r_i, row in enumerate(rows):
        for c_i, val in enumerate(row):
            cell = table.rows[r_i + 1].cells[c_i]
            cell.text = ""
            run = cell.paragraphs[0].add_run(val)
            set_run_font(run, 11, False)
    doc.add_paragraph()


def _set_cell_shading(cell, fill_hex: str):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill_hex)
    shd.set(qn("w:val"), "clear")
    tc_pr.append(shd)


def add_screenshot_slot(doc, caption: str, hint: str = ""):
    """Empty box for a manual screenshot, plus what to capture underneath."""
    table = doc.add_table(rows=1, cols=1)
    table.style = "Table Grid"
    cell = table.rows[0].cells[0]
    _set_cell_shading(cell, "F3F3F3")
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("[ Screenshot ]")
    set_run_font(run, 12, True, color=RGBColor(0x88, 0x88, 0x88))
    # Spacer lines so the box is tall enough to drop an image into
    for _ in range(4):
        sp = cell.add_paragraph()
        sp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = sp.add_run(" ")
        set_run_font(r, 14)

    cap = doc.add_paragraph()
    run = cap.add_run("Screenshot: ")
    set_run_font(run, 10, True, color=RGBColor(0x44, 0x44, 0x44))
    run = cap.add_run(caption)
    set_run_font(run, 10, False, italic=True, color=RGBColor(0x44, 0x44, 0x44))
    cap.paragraph_format.space_before = Pt(4)
    cap.paragraph_format.space_after = Pt(4)

    if hint:
        hp = doc.add_paragraph()
        run = hp.add_run(hint)
        set_run_font(run, 10, False, color=RGBColor(0x66, 0x66, 0x66))
        hp.paragraph_format.space_after = Pt(14)
    else:
        doc.add_paragraph()


def all_text(doc: Document) -> str:
    parts = [p.text for p in doc.paragraphs]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                parts.append(cell.text)
    return "\n".join(parts)


def build() -> None:
    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.9)
        section.bottom_margin = Inches(0.9)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)
    style.paragraph_format.space_after = Pt(8)

    add_title(doc, "Admin guide for Sandra")
    add_subtitle(
        doc,
        "Sandra Armstrong website  |  Admin and Super admin  |  Updated July 27, 2026",
    )

    add_p(
        doc,
        "This guide walks through the admin desk in plain language. Use it when you "
        "update art, answer commission requests, check orders, or manage accounts.",
    )
    add_p(
        doc,
        "Gray boxes marked Screenshot are places to paste photos of the live desk. "
        "The line under each box says what to capture. Open pages and look around. "
        "Do not save edits, delete pieces, send offers, decline requests, or change "
        "order status while you take photos.",
    )

    # --- TOC style overview ---
    add_h1(doc, "1. What this guide covers")
    add_bullets(
        doc,
        [
            "Sign in and the admin menu",
            "Admin vs Super admin",
            "Dashboard",
            "Shop listings and Portfolio works",
            "Commission requests",
            "Shop orders",
            "Users (customers for Admin, staff for Super admin)",
            "Account settings and Studio settings",
            "AI helpers",
            "Paying online overview",
            "What you can change yourself",
        ],
    )

    # --- Sign in ---
    add_h1(doc, "2. Sign in")
    add_numbered(
        doc,
        [
            "Open the website and go to Sign in.",
            "Enter the email and password for your staff account.",
            "You can check Remember me if you want the browser to keep you signed in.",
            "After a successful sign-in you land on the admin Dashboard.",
        ],
    )
    add_p(
        doc,
        "Customers use the same Sign in page. A staff login opens the admin desk. "
        "A customer login opens their personal account area.",
    )
    add_p(
        doc,
        "If you forget your password and can still sign in, change it under Account "
        "settings. If you cannot sign in, use Forgot password on the Sign in page. "
        "Ask the team only if email reset is not working.",
    )
    add_screenshot_slot(
        doc,
        "Sign in page with the email and password fields visible.",
        "Hint: use /sign-in. Do not need to be signed in yet for this photo.",
    )

    # --- Roles ---
    add_h1(doc, "3. Admin vs Super admin")
    add_p(doc, "There are two kinds of staff accounts.")
    add_bullets(
        doc,
        [
            "Admin is the everyday account for art, commissions, orders, customers, "
            "Account settings, and Studio settings.",
            "Super admin can do everything Admin can, plus manage other staff "
            "accounts (add or edit admins).",
        ],
    )
    add_p(
        doc,
        "Sandra’s day-to-day login should be Admin. Super admin is mainly for the "
        "capstone team.",
    )
    add_table(
        doc,
        ["Task", "Admin", "Super admin"],
        [
            ["Dashboard, Listings, Works, Requests, Orders", "Yes", "Yes"],
            ["View and edit customer accounts", "Yes", "Yes"],
            ["Studio settings and Account settings", "Yes", "Yes"],
            ["See admin accounts in Users", "No", "Yes"],
            ["Add a new admin", "No", "Yes"],
            ["Edit or disable another admin", "No", "Yes"],
        ],
    )

    # --- Menu ---
    add_h1(doc, "4. Finding your way around")
    add_p(
        doc,
        "Across the top of the desk you will see Dashboard, Listings, Works, "
        "Requests, and Orders.",
    )
    add_p(
        doc,
        "Open the account menu (your name or account control) for Users, Studio "
        "settings, Account settings, View as customer, and Sign out.",
    )
    add_bullets(
        doc,
        [
            "Dashboard is the home overview.",
            "Listings is the Shop. These pieces can show a price and be bought online.",
            "Works is the Portfolio. These pieces are for showing art only. They do "
            "not show prices on the public site.",
            "Requests is the commission inbox.",
            "Orders shows shop purchases after payment completes.",
            "Users is people on the site (customers for everyone, staff for Super admin).",
            "Studio settings holds AI help and Instagram connection options.",
            "Account settings is your own profile, email, and password.",
            "View as customer opens the public site while you stay signed in as staff.",
        ],
    )
    add_screenshot_slot(
        doc,
        "Admin desk with the top nav and account menu open so Users, Studio "
        "settings, and Account settings are visible.",
        "Hint: any /admin page works. Open the account menu for the photo.",
    )

    # --- Dashboard ---
    add_h1(doc, "5. Dashboard")
    add_p(
        doc,
        "The Dashboard gives a quick look at what needs attention. You may see "
        "today’s focus, recent requests, recent orders, counts at a glance, and "
        "shortcuts to the public site.",
    )
    add_p(
        doc,
        "Use it to jump into Requests or Orders. You do not change art or send "
        "replies from this page alone.",
    )
    add_screenshot_slot(
        doc,
        "Full Dashboard page after sign-in (/admin/dashboard).",
        "Hint: scroll so Today’s focus and At a glance are both visible if they fit.",
    )

    # --- Listings ---
    add_h1(doc, "6. Shop listings")
    add_p(
        doc,
        "Use Listings when a piece is ready to sell online. Each row shows whether "
        "the piece is Listed or Sold.",
    )

    add_h2(doc, "Browse and find pieces")
    add_p(
        doc,
        "You can search, sort, and filter by availability, category, shape, size, "
        "and price. Click a row to open the edit form.",
    )
    add_screenshot_slot(
        doc,
        "Shop listings list with search or filters visible (/admin/listings).",
        "Hint: include at least one Listed and one Sold row if your local data has both.",
    )

    add_h2(doc, "Add a new listing")
    add_numbered(
        doc,
        [
            "Open Listings and choose Add listing.",
            "Upload clear photos. You can reorder them.",
            "Fill in title, category (Wall Art or Tables), shape, size, medium, "
            "style, description, and price.",
            "Set Shop status to Available or Sold.",
            "Save with Add listing when you are ready (skip save while taking screenshots).",
        ],
    )
    add_p(
        doc,
        "If AI help is on, you may see Suggest category, style & description. "
        "Treat suggestions as drafts. Review them before you keep anything.",
    )
    add_screenshot_slot(
        doc,
        "Empty or open Add listing form (/admin/artworks/new with shop listing).",
        "Hint: open the form only. Do not upload files or click Add listing.",
    )

    add_h2(doc, "Edit a listing")
    add_numbered(
        doc,
        [
            "Open Listings and click the piece.",
            "Change photos, wording, price, or Shop status as needed.",
            "Save changes when finished (skip save while taking screenshots).",
        ],
    )
    add_screenshot_slot(
        doc,
        "Edit listing form for an existing shop piece.",
        "Hint: open an existing piece. Do not click Save changes, Save as sold, or Delete.",
    )

    add_h2(doc, "Mark sold or delete")
    add_p(
        doc,
        "To mark a piece sold, change Shop status to Sold and save when prompted. "
        "Sold pieces can still appear in the Shop in a muted style.",
    )
    add_p(
        doc,
        "Delete listing removes the piece from the site. Prefer Sold when the work "
        "sold or is reserved. Only delete when you are sure it should leave.",
    )

    # --- Works ---
    add_h1(doc, "7. Portfolio works")
    add_p(
        doc,
        "Use Works for pieces you want people to see but not buy online. Portfolio "
        "cards do not show prices.",
    )
    add_p(
        doc,
        "The flow matches Listings. Use Add work, search and sort, open a piece to "
        "edit, and delete only when you no longer want it in the Portfolio.",
    )
    add_p(
        doc,
        "Tip: Keep Shop and Portfolio clear. If something is for sale, put it in "
        "Listings. If it is for display only, put it in Works.",
    )
    add_screenshot_slot(
        doc,
        "Portfolio works list (/admin/works).",
        "Hint: same idea as listings. Browse only.",
    )
    add_screenshot_slot(
        doc,
        "Add work or edit work form for a portfolio piece.",
        "Hint: open the form. Do not save or delete.",
    )

    # --- Commissions ---
    add_h1(doc, "8. Commission requests")
    add_p(
        doc,
        "When someone fills out the commission form, the request lands in Requests. "
        "You do not need a spreadsheet to track these.",
    )

    add_h2(doc, "Status meanings")
    add_table(
        doc,
        ["Status you may see", "What it means"],
        [
            ["Needs reply", "New or waiting for your decision"],
            ["Awaiting payment", "You sent an offer. The customer still needs to pay"],
            ["In Progress", "Payment is in and the work can proceed"],
            ["Closed", "The request is finished or was declined"],
        ],
    )
    add_p(
        doc,
        "You may also see Paid or Unpaid on a request. That shows whether the "
        "customer has paid the offer.",
    )

    add_h2(doc, "Browse the inbox")
    add_p(
        doc,
        "Search, sort by newest or oldest, filter by status, and filter by date "
        "received. Click a row to open the full request.",
    )
    add_screenshot_slot(
        doc,
        "Commission requests list with status filters visible (/admin/commissions).",
        "Hint: show a few rows with different statuses if you have them.",
    )

    add_h2(doc, "Open a request")
    add_p(
        doc,
        "The detail page shows the project brief, reference photos, customer "
        "details, and activity. If the request still Needs reply, you will see "
        "controls to Accept or Decline.",
    )
    add_screenshot_slot(
        doc,
        "Commission request detail page (project brief and customer area visible).",
        "Hint: open any request. Do not click Send reply, Accept, Decline, or Unassign.",
    )

    add_h2(doc, "Send an offer (Accept)")
    add_p(
        doc,
        "If you want to take the work, choose Accept, enter the full offer amount "
        "in Canadian dollars, write a short message if you want, then send the reply.",
    )
    add_numbered(
        doc,
        [
            "Open the request while it Needs reply.",
            "Choose Accept and enter the offer amount.",
            "Add a message to the customer if you like.",
            "Send the reply when ready. The customer is emailed. The request moves "
            "to Awaiting payment.",
            "The customer pays that full amount online to start the work.",
        ],
    )
    add_p(
        doc,
        "After payment, continue details by email as usual. Do not send a reply "
        "while you are only taking screenshots.",
    )
    add_screenshot_slot(
        doc,
        "Your response area on a Needs reply request, showing Accept / Decline "
        "and offer amount fields.",
        "Hint: leave fields empty or filled but do not submit Send reply.",
    )

    add_h2(doc, "Decline a request")
    add_p(
        doc,
        "If the project is not a fit, choose Decline and send the reply. The "
        "request closes. You can still email the person using the contact details "
        "on the request.",
    )

    add_h2(doc, "Assignment")
    add_p(
        doc,
        "When you successfully update a request, it may be assigned to you. Super "
        "admin can unassign. Prefer not to unassign during screenshot capture.",
    )

    # --- Orders ---
    add_h1(doc, "9. Shop orders")
    add_p(
        doc,
        "Orders lists purchases from the Shop after card payment completes. Use "
        "this list to see what sold and to update fulfillment as you pack or "
        "hand off the piece.",
    )

    add_h2(doc, "Order statuses")
    add_table(
        doc,
        ["Status", "Typical meaning"],
        [
            ["Pending", "New paid order waiting to be worked"],
            ["Preparing", "You are getting the piece ready"],
            ["Ready", "Ready for pickup or delivery as arranged"],
            ["Completed", "Handed off or finished"],
            ["Cancelled", "Order cancelled"],
        ],
    )

    add_h2(doc, "Browse orders")
    add_p(
        doc,
        "Search, sort, filter by status, date, and price. Click a row for the "
        "full order.",
    )
    add_screenshot_slot(
        doc,
        "Orders list (/admin/orders).",
        "Hint: show search or status filters if they fit.",
    )

    add_h2(doc, "Update an order")
    add_p(
        doc,
        "On the order detail page you can change fulfillment status and save. "
        "The customer may get an email when the status changes. Cancelling an "
        "order uses a separate confirm step.",
    )
    add_p(
        doc,
        "Shipping and meetup details still happen between you and the buyer. "
        "The site records the order and status.",
    )
    add_screenshot_slot(
        doc,
        "Order detail page with customer info and fulfillment status visible.",
        "Hint: do not click Update status, Cancel order, or Unassign.",
    )

    # --- Users ---
    add_h1(doc, "10. Users")
    add_p(
        doc,
        "Users is where you look up people on the site. Both Admin and Super admin "
        "can work with customers. Only Super admin can manage staff admin accounts.",
    )

    add_h2(doc, "Customer accounts (Admin and Super admin)")
    add_p(
        doc,
        "Open Users to search and filter customers. You can filter by enabled or "
        "disabled and by whether their email is verified.",
    )
    add_p(
        doc,
        "Open a customer to view or update name, phone, address, and whether the "
        "account is Enabled or Disabled. Email is read-only here.",
    )
    add_screenshot_slot(
        doc,
        "Users list showing customer rows (/admin/users).",
        "Hint: signed in as Admin is fine for this photo.",
    )
    add_screenshot_slot(
        doc,
        "Customer details form for one customer.",
        "Hint: open a customer. Do not click Save changes or disable anyone.",
    )

    add_h2(doc, "Staff accounts (Super admin only)")
    add_p(
        doc,
        "When you are signed in as Super admin, Users also shows admin accounts "
        "and an Add admin action.",
    )
    add_bullets(
        doc,
        [
            "Add admin creates a new Admin login (name, email, phone, password).",
            "Open an admin to edit name, phone, and Enabled / Disabled. Email stays "
            "read-only. Password changes happen in Account settings or Forgot password, "
            "not on this edit screen.",
        ],
    )
    add_p(
        doc,
        "Sandra does not need Super admin for daily art and commissions. This "
        "section is for the team (or for Sandra only if you later create a second "
        "staff login).",
    )
    add_screenshot_slot(
        doc,
        "Users list as Super admin, with admin rows or Add admin visible.",
        "Hint: sign in as Super admin for this photo, then switch back if needed.",
    )
    add_screenshot_slot(
        doc,
        "Add admin form (empty, not submitted).",
        "Hint: /admin/users/new. Do not click Add admin.",
    )
    add_screenshot_slot(
        doc,
        "Edit admin form for an existing staff account.",
        "Hint: do not save or disable.",
    )

    # --- Account ---
    add_h1(doc, "11. Account settings")
    add_p(
        doc,
        "Account settings is your own desk profile. Open it from the account menu.",
    )
    add_bullets(
        doc,
        [
            "Update first name, last name, and phone, then Save profile.",
            "Change email by entering your current password and the new address. "
            "You will get a confirmation email.",
            "Change password by entering your current password and a new one, then "
            "Update password.",
        ],
    )
    add_p(
        doc,
        "Your profile name should be filled in before you send commission replies "
        "or update orders.",
    )
    add_screenshot_slot(
        doc,
        "Account settings page showing profile and Change password cards "
        "(/admin/account).",
        "Hint: do not submit Save profile, Send confirmation, or Update password.",
    )

    # --- Studio ---
    add_h1(doc, "12. Studio settings")
    add_p(
        doc,
        "Studio settings holds optional connections for AI help and the Instagram "
        "feed on the public site.",
    )
    add_bullets(
        doc,
        [
            "Enable AI help turns desk suggestions on or off.",
            "OpenRouter AI key is saved here when the team provides one.",
            "Instagram token connects the live feed. There may be a Renew with Meta "
            "option when that flow is set up.",
        ],
    )
    add_p(
        doc,
        "Leave keys alone unless Erin or the capstone team asks you to update them. "
        "Wrong values can turn helpers or the feed off.",
    )
    add_screenshot_slot(
        doc,
        "Studio settings page (/admin/settings).",
        "Hint: blur or crop any secret key text before sharing the doc outside the team. "
        "Do not Save, toggle Enable, or Renew while capturing.",
    )

    # --- AI ---
    add_h1(doc, "13. AI helpers")
    add_p(
        doc,
        "When AI help is on, the desk can suggest draft wording and help you scan "
        "requests. Suggestions are drafts only. You always have the final say.",
    )
    add_bullets(
        doc,
        [
            "On artwork forms: Suggest category, style & description.",
            "On a commission request: summarize or check the customer message, and "
            "optional follow-up questions you can insert into your reply.",
        ],
    )
    add_p(
        doc,
        "Never paste private customer details into tools outside this site. Use "
        "the built-in helpers when you want AI support.",
    )
    add_screenshot_slot(
        doc,
        "Any one AI control on the desk (artwork Suggest button or commission "
        "Summarize / Check message), without applying a change you care about.",
        "Hint: optional. Skip if AI is off locally.",
    )

    # --- Payments ---
    add_h1(doc, "14. Paying online (short overview)")
    add_p(
        doc,
        "Card payments run through Stripe, a Canadian payment company. Buyers pay "
        "by card on the site for Shop pieces and for accepted commission offers.",
    )
    add_bullets(
        doc,
        [
            "The card fee is meant to be added for the buyer so you still receive "
            "the listed price or the agreed offer.",
            "Real charges work after your Stripe business account is connected and "
            "the live key is set on the server.",
            "Until that is ready, demo mode does not take a real card payment.",
        ],
    )
    add_p(
        doc,
        "A fuller payments note sits with the other handover files. A later guide "
        "will expand Stripe steps and Instagram tips.",
    )

    # --- View as customer ---
    add_h1(doc, "15. View as customer")
    add_p(
        doc,
        "From the account menu, View as customer opens the public website while you "
        "stay signed in as staff. Use Back to dashboard in the account menu when "
        "you want to return to the desk.",
    )
    add_screenshot_slot(
        doc,
        "Public site while signed in as staff, with Back to dashboard visible in "
        "the account menu.",
        "Hint: optional but helpful for the walkthrough.",
    )

    # --- Can / cannot ---
    add_h1(doc, "16. What you can change yourself")
    add_table(
        doc,
        ["You can do this in the admin area", "Ask the development team for this"],
        [
            [
                "Add, edit, or remove Shop listings and Portfolio works",
                "Change Home, About, or Contact wording and layout",
            ],
            [
                "Send an offer or decline a commission",
                "Change branding, colours, or overall design",
            ],
            [
                "Update shop order fulfillment status",
                "Set up or change the live Stripe connection",
            ],
            [
                "Edit customer contact details and enable or disable customers",
                "Connect or fix the custom domain name",
            ],
            [
                "Update your Account settings (profile, email, password)",
                "Fix site outages or server problems",
            ],
            [
                "Adjust Studio settings when the team asks you to",
                "Create the first Super admin recovery if everyone is locked out",
            ],
            [
                "Super admin only: add or edit other admin accounts",
                "Deep payment or Instagram setup beyond Studio fields",
            ],
        ],
    )

    # --- Questions ---
    add_h1(doc, "17. Questions")
    add_p(
        doc,
        "Feel free to email the capstone team through Erin with any questions. "
        "We are happy to help and will keep this guide up to date.",
    )
    add_p(
        doc,
        "Related handover notes in the same folder: MVP feature list, Paying "
        "online, and How the site is managed.",
    )

    text = all_text(doc)
    em_dashes = text.count("\u2014") + text.count("—")
    semis = text.count(";")
    if em_dashes or semis:
        raise SystemExit(
            f"Forbidden punctuation found: em_dashes={em_dashes} semicolons={semis}"
        )

    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
