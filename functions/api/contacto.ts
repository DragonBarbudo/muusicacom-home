// Pages no admite send_email: se reenvía al Worker muusica-contacto (workers/contacto).
interface Env { CONTACTO: { fetch(r: Request): Promise<Response> } }
export const onRequestPost = ({ request, env }: { request: Request; env: Env }) => env.CONTACTO.fetch(request);
