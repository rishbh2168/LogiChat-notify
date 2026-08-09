// api/notify-whatsapp.js
import { Resend } from "resend";

export default async function handler(req, res) {
  // Allow cross-origin requests from the Expo web app
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Browsers send a preflight OPTIONS request before the real POST
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }
  if (!body) {
    return res.status(400).json({ error: "Missing request body" });
  }

  const { origin, destination, cargoType, quantity, ticketRef } = body;
  if (!origin || !destination || !ticketRef) {
    return res.status(400).json({ error: "Missing required fields", received: body });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const result = await resend.emails.send({
      from: "LogiChat Pro <onboarding@resend.dev>",
      to: process.env.MIDDLEMAN_EMAIL,
      subject: `New inquiry #${ticketRef} — ${origin} to ${destination}`,
      html: `
        <h2>New shipping inquiry needs a reply</h2>
        <p><strong>Ticket:</strong> #${ticketRef}</p>
        <p><strong>Route:</strong> ${origin} &rarr; ${destination}</p>
        <p><strong>Cargo:</strong> ${cargoType}</p>
        <p><strong>Quantity:</strong> ${quantity}</p>
        <p>Reply from the dashboard to respond to the customer.</p>
      `,
    });

    return res.status(200).json({ success: true, id: result.data?.id });
  } catch (error) {
    console.error("Email send failed:", error);
    return res.status(500).json({ error: error.message });
  }
}