import type { Lead } from "@/lib/lead";

const BRAND = "#1A8C95";
const INK = "#17323a";
const BODY = "#3d4a4f";
const MUTED = "#55646a";
const LINE = "#dde5e6";
const TINT = "#e9f7f8";
const WHATSAPP = "#25d366";

const santiagoNow = () =>
  new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });

/**
 * Chilean phone as typed by a visitor → digits for wa.me / tel:.
 * Returns null when the shape isn't a mobile we can dial with confidence,
 * so the email shows the number as typed instead of a broken link.
 */
export function chileanPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.replace(/^0+/, "");
  if (digits.startsWith("56")) digits = digits.slice(2);
  if (digits.length === 9 && digits.startsWith("9")) return `56${digits}`;
  if (digits.length === 8) return `569${digits}`;
  return null;
}

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Plain-text version. Always sent alongside the HTML. */
export function leadText(lead: Lead): string {
  const utm = Object.entries(lead.utm)
    .map(([key, value]) => `  ${key}: ${value}`)
    .join("\n");

  return [
    "Nueva solicitud de llamada desde orasalud.com",
    "",
    `Nombre: ${lead.name}`,
    `Teléfono: ${lead.phone}`,
    `Servicio: ${lead.service?.title ?? "No indicado"}`,
    "",
    `Fecha: ${santiagoNow()}`,
    `Página: ${lead.pageUrl ?? "-"}`,
    `UTM:${utm ? `\n${utm}` : " -"}`,
  ].join("\n");
}

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:10px 0;border-top:1px solid ${LINE};font:400 14px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${MUTED};width:38%;vertical-align:top">${escape(label)}</td>
    <td style="padding:10px 0;border-top:1px solid ${LINE};font:400 14px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${BODY};vertical-align:top">${value}</td>
  </tr>`;
}

function button(href: string, label: string, background: string): string {
  return `<td style="padding-right:10px">
    <a href="${href}" style="display:inline-block;background:${background};color:#ffffff;text-decoration:none;font:600 15px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;padding:14px 22px;border-radius:999px">${escape(label)}</a>
  </td>`;
}

/** Branded notification sent to Orasalud when someone asks for a callback. */
export function leadHtml(lead: Lead): string {
  const dialable = chileanPhone(lead.phone);
  const phoneLink = dialable
    ? `<a href="tel:+${dialable}" style="color:${INK};text-decoration:none">${escape(lead.phone)}</a>`
    : escape(lead.phone);

  const greeting = `Hola ${lead.name.split(" ")[0]}, lo llamamos de Orasalud por su solicitud de enfermería a domicilio.`;
  const actions = dialable
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        ${button(`https://wa.me/${dialable}?text=${encodeURIComponent(greeting)}`, "Escribir por WhatsApp", WHATSAPP)}
        ${button(`tel:+${dialable}`, "Llamar", BRAND)}
      </tr></table>`
    : `<p style="margin:0;font:400 14px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${MUTED}">El número no tiene formato de celular chileno, así que no hay botón directo. Márquelo a mano.</p>`;

  const utmRows = Object.entries(lead.utm)
    .map(([key, value]) => row(key.replace("utm_", "Origen · "), escape(value)))
    .join("");

  const pageRow = lead.pageUrl
    ? row(
        "Página",
        `<a href="${escape(lead.pageUrl)}" style="color:${BRAND}">${escape(lead.pageUrl.replace(/^https?:\/\//, ""))}</a>`,
      )
    : "";

  return `<!doctype html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nueva solicitud de llamada</title></head>
<body style="margin:0;padding:0;background:#f4f8f9">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escape(lead.name)} · ${escape(lead.phone)} · ${escape(lead.service?.title ?? "Servicio no indicado")}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f4f8f9">
    <tr><td align="center" style="padding:28px 16px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:14px">

        <tr><td style="padding:22px 26px;background:${TINT};border-radius:13px 13px 0 0">
          <div style="font:700 22px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${BRAND};letter-spacing:-0.02em">orasalud</div>
          <div style="margin-top:6px;font:400 14px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${MUTED}">Nueva solicitud de llamada desde el sitio</div>
        </td></tr>

        <tr><td style="padding:26px 26px 6px">
          <div style="font:700 26px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK}">${escape(lead.name)}</div>
          <div style="margin-top:8px;font:600 22px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK}">${phoneLink}</div>
        </td></tr>

        <tr><td style="padding:16px 26px 22px">${actions}</td></tr>

        <tr><td style="padding:0 26px 8px">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
            ${row("Servicio", escape(lead.service?.title ?? "No indicado"))}
            ${row("Recibido", escape(santiagoNow()))}
            ${pageRow}
            ${utmRows}
          </table>
        </td></tr>

        <tr><td style="padding:16px 26px 26px">
          <div style="font:400 13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${MUTED};border-top:1px solid ${LINE};padding-top:16px">
            La persona pidió que la llamaran. El compromiso del sitio es contactarla dentro de una hora en horario de atención.
          </div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body></html>`;
}
