// Worker muusica-contacto: recibe el formulario (vía service binding desde Pages,
// que no admite send_email) y lo envía a hola@muusica.com con Cloudflare Email Sending.
// Deploy: npx wrangler deploy -c workers/contacto/wrangler.toml
interface Env { EMAIL: { send(m: Record<string, unknown>): Promise<{ messageId: string }> } }

export default { async fetch(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const f = await request.formData();
  if (f.get('_honey')) return Response.json({ ok: true }); // bot
  const email = String(f.get('email') ?? '').trim();
  const mensaje = String(f.get('mensaje') ?? '').trim().slice(0, 5000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !mensaje) {
    return Response.json({ ok: false, error: 'Datos inválidos' }, { status: 400 });
  }
  try {
    await env.EMAIL.send({
      from: { email: 'no-reply@muusica.com', name: 'Muusica.com Corporativo' },
      to: 'hola@muusica.com',
      replyTo: email,
      subject: `Plan Corporativo · contacto de ${email}`,
      text: `Correo: ${email}\n\nMensaje:\n${mensaje}`,
    });
    return Response.json({ ok: true });
  } catch (e) {
    console.error('contacto', (e as { code?: string }).code, e);
    return Response.json({ ok: false }, { status: 500 });
  }
} };
