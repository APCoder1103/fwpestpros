// Runs automatically on every verified (non-spam) Netlify form submission.
// Builds a branded alert email and hands it to Zapier, which sends it from paul@fwpestpros.com.
import { buildEmail } from "./lib/email.mjs";

const ALERT_TO = process.env.LEAD_ALERT_TO || "paul@fwpestpros.com";

export const handler = async (event) => {
  try {
    const { payload } = JSON.parse(event.body || "{}");
    const formName = payload?.form_name;
    const data = payload?.data || {};
    const email = buildEmail(formName, data, payload?.created_at);
    if (!email) return { statusCode: 200, body: "ignored form" };

    const hook = process.env.ZAPIER_LEAD_HOOK;
    if (!hook) {
      console.log("ZAPIER_LEAD_HOOK not set; skipping branded alert");
      return { statusCode: 200, body: "no hook" };
    }

    const res = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: ALERT_TO,
        subject: email.subject,
        html: email.html,
        reply_to: email.replyTo || "",
        form: formName,
        submission_id: payload?.id || "",
      }),
    });
    console.log(`alert for ${formName} sent to Zapier: ${res.status}`);
    return { statusCode: 200, body: "ok" };
  } catch (err) {
    // Never fail the submission because of an alert problem.
    console.error("branded alert failed", err);
    return { statusCode: 200, body: "error logged" };
  }
};
