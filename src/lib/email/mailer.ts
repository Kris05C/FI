import nodemailer from "nodemailer";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

const FOUNDER_EMAIL = process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "chaurasiyakrishn05@gmail.com";
const FOUNDER_NAME = process.env.NEXT_PUBLIC_FOUNDER_NAME || "Krishna Chaurasiya";
const FOUNDER_PHONE = process.env.NEXT_PUBLIC_FOUNDER_PHONE || "+91 7559315089";

/** CFO receives all support desk queries, issues, and refund escalations alongside CEO */
const CFO_EMAIL = process.env.CFO_EMAIL || "edeathshree27@gmail.com";
const CFO_NAME = process.env.CFO_NAME || "Shree";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getExecutiveRecipients(): string[] {
  const unique = new Set(
    [FOUNDER_EMAIL, CFO_EMAIL]
      .map((addr) => addr.trim())
      .filter(Boolean)
  );
  return Array.from(unique);
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass && !pass.includes("your-app-password")) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return null;
}

export function isSmtpConfigured(): boolean {
  return Boolean(getTransporter());
}

export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const from = process.env.SMTP_FROM || `Fi Platform <${FOUNDER_EMAIL}>`;
  const transporter = getTransporter();
  const toStr = Array.isArray(options.to) ? options.to.join(", ") : options.to;

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from,
        to: toStr,
        replyTo: options.replyTo,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
      console.log(`[Email Dispatcher] Sent to ${toStr}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (err: any) {
      console.error("[Email Dispatcher] SMTP error:", err);
      return { success: false, error: err.message };
    }
  }

  console.warn(`[Email Dispatcher] SMTP not configured — queued/logged email for ${toStr}: ${options.subject}`);
  return { success: false, error: "SMTP is not configured" };
}

function buildAdminTicketHtml({
  ticketId,
  name,
  email,
  phone,
  category,
  priority,
  subject,
  message,
  recipientLabel,
}: {
  ticketId: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  priority: string;
  subject: string;
  message: string;
  recipientLabel: string;
}) {
  const priorityColor =
    priority === "HIGH" ? "#fb7185" : priority === "LOW" ? "#94a3b8" : "#f59e0b";

  return `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;padding:28px;background:#0b0f19;color:#f8fafc;border-radius:14px;border:1px solid #1e293b;">
  <div style="display:flex;align-items:center;gap:14px;margin-bottom:22px;">
    <div style="background:#4f46e5;color:#fff;width:40px;height:40px;border-radius:10px;text-align:center;line-height:40px;font-weight:900;font-size:18px;">Fi</div>
    <div>
      <div style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#818cf8;font-weight:700;">Support Desk — ${escapeHtml(recipientLabel)}</div>
      <div style="font-size:18px;font-weight:700;color:#fff;margin-top:2px;">New Query / Issue Received</div>
    </div>
  </div>

  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
    <tr><td style="padding:7px 0;color:#94a3b8;width:130px;"><strong>Ticket ID</strong></td>
        <td style="padding:7px 0;color:#818cf8;font-family:monospace;font-weight:700;">${escapeHtml(ticketId)}</td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Priority</strong></td>
        <td style="padding:7px 0;color:${priorityColor};font-weight:700;">${escapeHtml(priority)}</td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Customer</strong></td>
        <td style="padding:7px 0;color:#f1f5f9;">${escapeHtml(name)}</td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Email</strong></td>
        <td style="padding:7px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#818cf8;">${escapeHtml(email)}</a></td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Phone / WA</strong></td>
        <td style="padding:7px 0;color:#34d399;font-weight:600;">${escapeHtml(phone)}</td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Category</strong></td>
        <td style="padding:7px 0;color:#f1f5f9;">${escapeHtml(category)}</td></tr>
    <tr><td style="padding:7px 0;color:#94a3b8;"><strong>Subject</strong></td>
        <td style="padding:7px 0;color:#f1f5f9;">${escapeHtml(subject)}</td></tr>
  </table>

  <div style="background:#020617;padding:16px;border-radius:10px;border:1px solid #1e293b;margin-bottom:20px;">
    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;">Customer Message</div>
    <p style="font-size:14px;color:#e2e8f0;line-height:1.65;margin:0;white-space:pre-wrap;">${escapeHtml(message)}</p>
  </div>

  <p style="font-size:12px;color:#64748b;">
    Reply to this email to respond directly to <strong style="color:#94a3b8;">${escapeHtml(email)}</strong>.
    Phone/WhatsApp: <strong style="color:#34d399;">${escapeHtml(phone)}</strong>
  </p>
</div>`;
}

/**
 * Dispatches support desk notification to BOTH CEO & CFO and an acknowledgment to customer.
 */
export async function sendSupportTicketEmails({
  ticketId,
  name,
  email,
  phone,
  category,
  priority = "MEDIUM",
  subject,
  message,
}: {
  ticketId: string;
  name: string;
  email: string;
  phone?: string;
  category: string;
  priority?: string;
  subject: string;
  message: string;
}): Promise<{ executiveResult: EmailResult; customerResult: EmailResult }> {
  const phoneDisplay = phone || "Not provided";
  const executiveRecipients = getExecutiveRecipients();

  const executiveResult = await sendEmail({
    to: executiveRecipients,
    replyTo: email,
    subject: `[Fi Support ${ticketId}] [${priority}] ${subject} — ${name}`,
    html: buildAdminTicketHtml({
      ticketId,
      name,
      email,
      phone: phoneDisplay,
      category,
      priority,
      subject,
      message,
      recipientLabel: `CEO (${FOUNDER_NAME}) & CFO (${CFO_NAME})`,
    }),
    text: `New Ticket: ${ticketId}\nPriority: ${priority}\nFrom: ${name} (${email})\nPhone: ${phoneDisplay}\nCategory: ${category}\nSubject: ${subject}\n\n${message}`,
  });

  const customerResult = await sendEmail({
    to: email,
    subject: `Fi has received your support ticket [${ticketId}]`,
    html: `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;padding:28px;background:#0b0f19;color:#f8fafc;border-radius:14px;border:1px solid #1e293b;">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
    <div style="background:#4f46e5;color:#fff;width:38px;height:38px;border-radius:10px;text-align:center;line-height:38px;font-weight:900;font-size:17px;">Fi</div>
    <h2 style="margin:0;font-size:18px;color:#fff;">Thank you for contacting Fi</h2>
  </div>

  <p style="font-size:14px;color:#cbd5e1;line-height:1.65;">
    Hello <strong>${escapeHtml(name)}</strong>,<br/><br/>
    Your support ticket <strong style="color:#818cf8;">${escapeHtml(ticketId)}</strong> has been logged and routed to our
    <strong>CEO (${escapeHtml(FOUNDER_NAME)})</strong> and <strong>CFO (${escapeHtml(CFO_NAME)})</strong>.
    You can expect a response within <strong>24 business hours</strong>.
  </p>

  <div style="background:#020617;padding:16px;border-radius:10px;border:1px solid #1e293b;margin:16px 0;font-size:13px;">
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Category:</strong> ${escapeHtml(category)}</p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Priority:</strong> ${escapeHtml(priority)}</p>
    <p style="margin:0;color:#94a3b8;"><strong>Status:</strong> <span style="color:#34d399;font-weight:600;">OPEN — Under Review</span></p>
  </div>

  <p style="font-size:13px;color:#94a3b8;line-height:1.6;">
    Direct Escalation Contacts:<br/>
    CEO (${escapeHtml(FOUNDER_NAME)}): <strong style="color:#34d399;">${escapeHtml(FOUNDER_PHONE)}</strong> ·
    <a href="mailto:${escapeHtml(FOUNDER_EMAIL)}" style="color:#818cf8;">${escapeHtml(FOUNDER_EMAIL)}</a><br/>
    CFO (${escapeHtml(CFO_NAME)}):
    <a href="mailto:${escapeHtml(CFO_EMAIL)}" style="color:#a78bfa;">${escapeHtml(CFO_EMAIL)}</a>
  </p>

  <hr style="border:0;border-top:1px solid #1e293b;margin:22px 0;"/>
  <p style="font-size:11px;color:#64748b;margin:0;">Fi • Full-Stack Learning &amp; AI Subscription Platform • ${escapeHtml(FOUNDER_NAME)}, Founder &amp; CEO</p>
</div>`,
    text: `Hello ${name},\n\nYour ticket ${ticketId} (${priority}) has been received. CEO (${FOUNDER_EMAIL}) and CFO (${CFO_EMAIL}) have both been notified.\n\nUrgent: ${FOUNDER_PHONE} | ${FOUNDER_EMAIL} | ${CFO_EMAIL}\n\nFi Support`,
  });

  return { executiveResult, customerResult };
}

export async function sendTicketStatusUpdateEmail({
  ticketId,
  customerName,
  customerEmail,
  newStatus,
  adminNote,
}: {
  ticketId: string;
  customerName: string;
  customerEmail: string;
  newStatus: string;
  adminNote?: string;
}): Promise<EmailResult> {
  const colorMap: Record<string, string> = {
    OPEN: "#6366f1",
    IN_PROGRESS: "#f59e0b",
    RESOLVED: "#10b981",
    CLOSED: "#64748b",
  };
  const statusColor = colorMap[newStatus] || "#6366f1";

  return sendEmail({
    to: customerEmail,
    subject: `[Fi Ticket ${ticketId}] Status updated → ${newStatus}`,
    html: `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;padding:28px;background:#0b0f19;color:#f8fafc;border-radius:14px;border:1px solid #1e293b;">
  <h2 style="color:#fff;margin-top:0;font-size:18px;">Your support ticket has been updated</h2>
  <p style="font-size:14px;color:#cbd5e1;">Hello <strong>${escapeHtml(customerName)}</strong>, ticket <strong style="color:#818cf8;">${escapeHtml(ticketId)}</strong>:</p>
  <div style="background:#020617;padding:16px;border-radius:10px;border:1px solid #1e293b;margin:16px 0;">
    <p style="margin:0 0 8px;font-size:14px;color:#94a3b8;"><strong>New Status:</strong>
      <span style="color:${statusColor};font-weight:700;"> ${escapeHtml(newStatus)}</span></p>
    ${adminNote ? `<p style="margin:0;font-size:13px;color:#e2e8f0;white-space:pre-wrap;line-height:1.6;"><strong>Note from Fi team:</strong><br/>${escapeHtml(adminNote)}</p>` : ""}
  </div>
  <p style="font-size:12px;color:#64748b;">Questions? Reply to this email or contact CEO (<a href="mailto:${escapeHtml(FOUNDER_EMAIL)}" style="color:#818cf8;">${escapeHtml(FOUNDER_EMAIL)}</a>) or CFO (<a href="mailto:${escapeHtml(CFO_EMAIL)}" style="color:#a78bfa;">${escapeHtml(CFO_EMAIL)}</a>).</p>
  <hr style="border:0;border-top:1px solid #1e293b;margin:22px 0;"/>
  <p style="font-size:11px;color:#64748b;margin:0;">Fi • Full-Stack Learning &amp; AI Subscription Platform</p>
</div>`,
    text: `Hello ${customerName},\n\nTicket ${ticketId} status → ${newStatus}${adminNote ? `\n\nNote: ${adminNote}` : ""}\n\nFi Support`,
  });
}

/**
 * Alerts CEO & CFO when a customer submits a refund request to the desk.
 */
export async function sendRefundRequestAlertEmail({
  refundId,
  orderId,
  customerName,
  customerEmail,
  amountFormatted,
  reason,
  details,
}: {
  refundId: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  amountFormatted: string;
  reason: string;
  details?: string;
}): Promise<EmailResult> {
  const executiveRecipients = getExecutiveRecipients();
  return sendEmail({
    to: executiveRecipients,
    replyTo: customerEmail,
    subject: `[Fi Refund Desk ${refundId}] ${amountFormatted} — ${customerName}`,
    html: `
<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;padding:28px;background:#0b0f19;color:#f8fafc;border-radius:14px;border:1px solid #1e293b;">
  <h2 style="color:#fff;margin-top:0;font-size:18px;">New Refund Request Submitted</h2>
  <p style="font-size:13px;color:#94a3b8;">Routed to CEO (${escapeHtml(FOUNDER_NAME)}) &amp; CFO (${escapeHtml(CFO_NAME)}) for financial review.</p>
  <div style="background:#020617;padding:16px;border-radius:10px;border:1px solid #1e293b;margin:16px 0;font-size:13px;">
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Refund ID:</strong> <span style="color:#818cf8;font-family:monospace;">${escapeHtml(refundId)}</span></p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Order ID:</strong> <span style="color:#e2e8f0;font-family:monospace;">${escapeHtml(orderId)}</span></p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Customer:</strong> ${escapeHtml(customerName)} (${escapeHtml(customerEmail)})</p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Amount:</strong> <span style="color:#fbbf24;font-weight:700;">${escapeHtml(amountFormatted)}</span></p>
    <p style="margin:0 0 6px;color:#94a3b8;"><strong>Reason:</strong> ${escapeHtml(reason)}</p>
    ${details ? `<p style="margin:0;color:#cbd5e1;"><strong>Details:</strong> ${escapeHtml(details)}</p>` : ""}
  </div>
</div>`,
    text: `New Refund Request: ${refundId}\nOrder: ${orderId}\nCustomer: ${customerName} (${customerEmail})\nAmount: ${amountFormatted}\nReason: ${reason}${details ? `\nDetails: ${details}` : ""}`,
  });
}
