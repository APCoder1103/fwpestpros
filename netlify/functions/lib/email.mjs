// Builds the branded alert emails for FW Pest Pros form submissions.
// Table layout + inline styles so it renders the same in Gmail, iPhone Mail and Outlook.

const RED = "#DD151C";
const BLACK = "#111111";
const GRAY = "#6B6B6B";
const LINE = "#E6E6E6";
const SITE = "https://fwpestpros.com";
const LOGO = `${SITE}/img/logo-horizontal.png`;

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const clean = (v) => String(v ?? "").trim();
const digits = (v) => clean(v).replace(/[^\d+]/g, "");

function prettyPhone(v) {
  const d = clean(v).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : clean(v);
}

function centralTime(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleString("en-US", {
    timeZone: "America/Chicago",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Flags obvious test submissions so they never get mistaken for real leads.
function looksLikeTest(data) {
  const fields = [data.name, data.phone, data.details, data["contact-name"], data.company];
  return fields.some((f) => /^\s*test\s*$/i.test(String(f ?? "")));
}

function button(href, label, primary) {
  const bg = primary ? RED : "#FFFFFF";
  const fg = primary ? "#FFFFFF" : BLACK;
  const border = primary ? RED : BLACK;
  return `<td style="padding:4px;" width="33%">
    <a href="${esc(href)}" style="display:block;background:${bg};color:${fg};border:2px solid ${border};border-radius:10px;padding:13px 6px;font:700 15px/1 Arial,Helvetica,sans-serif;text-align:center;text-decoration:none;">${esc(label)}</a>
  </td>`;
}

function row(label, value, opts = {}) {
  if (!clean(value)) return "";
  const shown = opts.html ?? esc(value);
  return `<tr>
    <td style="padding:12px 0;border-top:1px solid ${LINE};font:600 12px/1.4 Arial,Helvetica,sans-serif;color:${GRAY};text-transform:uppercase;letter-spacing:.06em;width:110px;vertical-align:top;">${esc(label)}</td>
    <td style="padding:12px 0;border-top:1px solid ${LINE};font:400 16px/1.45 Arial,Helvetica,sans-serif;color:${BLACK};vertical-align:top;">${shown}</td>
  </tr>`;
}

function shell({ preheader, badge, badgeColor, title, subtitle, buttons, rows, tip, footerNote }) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#F2F2F2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F2F2;">
<tr><td align="center" style="padding:20px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:14px;overflow:hidden;">

  <tr><td style="padding:18px 24px;background:#FFFFFF;border-bottom:4px solid ${RED};">
    <a href="${SITE}"><img src="${LOGO}" width="170" height="53" alt="FW Pest Pros" style="display:block;border:0;width:170px;height:auto;"></a>
  </td></tr>

  <tr><td style="padding:24px 24px 8px;">
    <span style="display:inline-block;background:${badgeColor};color:#FFFFFF;font:700 11px/1 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:7px 10px;border-radius:999px;">${esc(badge)}</span>
    <h1 style="margin:14px 0 6px;font:800 26px/1.2 Arial,Helvetica,sans-serif;color:${BLACK};">${title}</h1>
    <p style="margin:0;font:400 15px/1.5 Arial,Helvetica,sans-serif;color:${GRAY};">${subtitle}</p>
  </td></tr>

  ${buttons.length ? `<tr><td style="padding:14px 20px 4px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${buttons.join("")}</tr></table>
  </td></tr>` : ""}

  <tr><td style="padding:12px 24px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join("")}</table>
  </td></tr>

  ${tip ? `<tr><td style="padding:8px 24px 24px;">
    <div style="background:#FFF4F4;border-left:4px solid ${RED};border-radius:8px;padding:12px 14px;font:400 14px/1.5 Arial,Helvetica,sans-serif;color:${BLACK};">${tip}</div>
  </td></tr>` : ""}

  <tr><td style="padding:16px 24px;background:${BLACK};font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#BDBDBD;">
    ${footerNote}<br>
    <a href="${SITE}" style="color:#FFFFFF;text-decoration:none;font-weight:700;">fwpestpros.com</a>
  </td></tr>

</table>
</td></tr></table>
</body></html>`;
}

const URGENCY = {
  "As soon as possible": { badge: "Urgent · ASAP", color: RED },
  "This week": { badge: "This week", color: "#E8590C" },
  "Within a month": { badge: "Within a month", color: BLACK },
  "Just comparing prices": { badge: "Comparing prices", color: GRAY },
};

export function quoteRequestEmail(data, createdAt) {
  const test = looksLikeTest(data);
  const name = clean(data.name) || "Homeowner";
  const first = name.split(/\s+/)[0];
  const pest = clean(data.pest) || "Pest problem";
  const zip = clean(data.zip);
  const timing = clean(data.timing);
  const phone = digits(data.phone);
  const email = clean(data.email);
  const u = URGENCY[timing] || { badge: "New lead", color: RED };
  const when = centralTime(createdAt);

  const buttons = [];
  if (phone.length >= 10) {
    buttons.push(button(`tel:${phone}`, `Call ${first}`, true));
    buttons.push(button(`sms:${phone}`, "Text", false));
  }
  if (email) {
    const subj = encodeURIComponent(`Your ${pest.toLowerCase()} quote request – FW Pest Pros`);
    buttons.push(button(`mailto:${email}?subject=${subj}`, "Email", buttons.length === 0));
  }

  const rows = [
    row("Name", name),
    row("Phone", data.phone, phone.length >= 10 ? { html: `<a href="tel:${esc(phone)}" style="color:${RED};font-weight:700;text-decoration:none;">${esc(prettyPhone(data.phone))}</a>` } : {}),
    row("Email", email, email ? { html: `<a href="mailto:${esc(email)}" style="color:${RED};text-decoration:none;">${esc(email)}</a>` } : {}),
    row("Pest", pest),
    row("ZIP", zip),
    row("Timing", timing),
    row("Notes", data.details, { html: esc(data.details).replace(/\n/g, "<br>") }),
    row("Came from", data.page ? `${data.page} page` : ""),
  ];

  const prefix = test ? "[TEST] " : "";
  return {
    subject: `${prefix}New lead: ${pest}${zip ? ` in ${zip}` : ""}${timing ? ` · ${timing}` : ""}`,
    replyTo: email,
    html: shell({
      preheader: `${name} · ${pest} · ${zip} · ${timing}`,
      badge: test ? "Test submission" : u.badge,
      badgeColor: test ? GRAY : u.color,
      title: `${esc(pest)} quote request`,
      subtitle: `${esc(name)}${zip ? ` · ZIP ${esc(zip)}` : ""} · ${esc(when)}`,
      buttons,
      rows,
      tip: test
        ? "This looks like a test. No follow-up needed."
        : "<b>Next step:</b> reach out fast. Leads contacted within 5 minutes are far more likely to book.",
      footerNote: "Quote request from the FW Pest Pros website. Hit Reply to answer the homeowner directly.",
    }),
  };
}

export function claimListingEmail(data, createdAt) {
  const test = looksLikeTest(data);
  const company = clean(data.company) || "A pest company";
  const contact = clean(data["contact-name"]);
  const phone = digits(data.phone);
  const email = clean(data.email);
  const when = centralTime(createdAt);
  const services = Array.isArray(data.services) ? data.services.join(", ") : clean(data.services);

  const buttons = [];
  if (phone.length >= 10) buttons.push(button(`tel:${phone}`, `Call ${contact.split(/\s+/)[0] || "them"}`, true));
  if (email) buttons.push(button(`mailto:${email}?subject=${encodeURIComponent(`Your FW Pest Pros listing – ${company}`)}`, "Email", buttons.length === 0));
  if (clean(data["company-url"])) buttons.push(button(clean(data["company-url"]), "See listing", false));

  const rows = [
    row("Company", company),
    row("Contact", contact),
    row("Phone", data.phone, phone.length >= 10 ? { html: `<a href="tel:${esc(phone)}" style="color:${RED};font-weight:700;text-decoration:none;">${esc(prettyPhone(data.phone))}</a>` } : {}),
    row("Email", email, email ? { html: `<a href="mailto:${esc(email)}" style="color:${RED};text-decoration:none;">${esc(email)}</a>` } : {}),
    row("Website", data.website),
    row("Services", services),
    row("Areas", data.areas),
    row("Notes", data.notes, { html: esc(data.notes).replace(/\n/g, "<br>") }),
  ];

  return {
    subject: `${test ? "[TEST] " : ""}Listing claim: ${company}`,
    replyTo: email,
    html: shell({
      preheader: `${company} wants to claim or update their listing`,
      badge: test ? "Test submission" : "Listing claim",
      badgeColor: test ? GRAY : BLACK,
      title: `${esc(company)} claimed their listing`,
      subtitle: `${contact ? `${esc(contact)} · ` : ""}${esc(when)}`,
      buttons,
      rows,
      tip: test
        ? "This looks like a test. No follow-up needed."
        : "<b>Next step:</b> check the details, update their page, then ask what matters most to them: more calls, better ranking, or featured placement.",
      footerNote: "Listing claim from the FW Pest Pros website. Hit Reply to answer the company directly.",
    }),
  };
}

export function buildEmail(formName, data, createdAt) {
  if (formName === "quote-request") return quoteRequestEmail(data, createdAt);
  if (formName === "claim-listing") return claimListingEmail(data, createdAt);
  return null;
}
