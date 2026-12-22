// Receives the contact form and emails it. Runs as a Vercel function.
// Settings (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY  required, from resend.com
//   CONTACT_FROM    required, a sender on a domain verified in Resend, e.g. "TAI website <website@tai.co.nz>"
//   CONTACT_TO      optional, overrides the address below
const DEFAULT_TO = "jonathong@tai.co.nz";

const FIELDS = {
  name: { label: "Your Name", max: 100, required: true },
  phone: { label: "Phone Number", max: 40, required: true },
  email: { label: "Email", max: 200, required: true },
  company: { label: "Your Company", max: 150, required: true },
  subject: { label: "Subject", max: 150, required: true },
  message: { label: "Your message", max: 5000 },
};

export function validate(data) {
  const errors = {};
  for (const [name, { label, max, required }] of Object.entries(FIELDS)) {
    if (required && !data[name]) errors[name] = `${label} is required.`;
    else if (data[name].length > max) errors[name] = `${label} is too long.`;
  }
  if (!errors.email && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email)) errors.email = "Please enter a valid email address.";
  if (!errors.phone && data.phone.replace(/\D/g, "").length < 6) errors.phone = "Please enter a valid phone number.";
  if (!errors.message && (data.message.match(/https?:\/\//gi) ?? []).length > 3) errors.message = "Please include no more than three links.";
  return errors;
}

export async function POST(request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const fail = (status, message, errors = {}) =>
    wantsJson
      ? Response.json({ message, errors }, { status })
      : new Response([message, ...Object.values(errors), "Use your browser's Back button to return to the form."].join("\n"), {
          status,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
  const succeed = () =>
    wantsJson
      ? Response.json({ ok: true })
      : new Response(null, { status: 303, headers: { Location: "/contact-us/thank-you/" } });

  // Browsers always send Origin on a POST. Refuse posts from other websites.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) return fail(403, "Request not allowed.");

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "The form could not be read.");
  }
  const text = (name) => String(form.get(name) ?? "").trim();

  // Hidden field that people never see: only bots fill it in. Pretend it worked.
  if (text("website")) return succeed();
  // Nobody completes the form in under two seconds. Real people simply press Send again.
  if (text("elapsed") && Number(text("elapsed")) < 2000) return fail(429, "That was very quick. Please press Send again.");

  const data = Object.fromEntries(Object.keys(FIELDS).map((name) => [name, text(name)]));
  // Single-line fields must stay on one line so they cannot alter email headers.
  for (const name of Object.keys(FIELDS)) if (name !== "message") data[name] = data[name].replace(/[\r\n]+/g, " ");
  const errors = validate(data);
  if (Object.keys(errors).length) return fail(400, "Please check the highlighted fields.", errors);

  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env;
  const sorry = "Sorry, your message could not be sent. Please email us instead.";
  if (!RESEND_API_KEY || !CONTACT_FROM) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_FROM is not set.");
    return fail(500, sorry);
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO || DEFAULT_TO],
        reply_to: data.email,
        subject: `Website enquiry: ${data.subject}`,
        text: Object.entries(FIELDS).map(([name, { label }]) => `${label}: ${data[name] || "-"}`).join("\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return succeed();
    console.error("Contact form: Resend returned", response.status, await response.text());
  } catch (error) {
    console.error("Contact form:", error);
  }
  return fail(502, sorry);
}
