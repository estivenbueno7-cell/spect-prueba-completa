interface Env {
  WORKER_SECRET: string;
  EMAIL_API_KEY: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") return new Response("Not allowed", { status: 405 });
    if (request.headers.get("x-secret") !== env.WORKER_SECRET)
      return new Response("Unauthorized", { status: 401 });

    const { to, subject, html } = (await request.json()) as {
      to: string;
      subject: string;
      html: string;
    };

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.EMAIL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: "TaskNotify <onboarding@resend.dev>", to, subject, html }),
    });

    return new Response(await res.text(), { status: res.status });
  },
};