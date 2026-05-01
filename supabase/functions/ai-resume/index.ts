// AI helper edge function: summary, bullets, skills via Lovable AI Gateway
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { mode, jobTitle, experience, summary, context } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    let systemPrompt = "You are an expert resume writer focused on ATS-friendly, action-driven content.";
    let userPrompt = "";

    if (mode === "summary") {
      userPrompt = `Write a concise, powerful 3-4 sentence professional summary for a ${jobTitle || "professional"}. ${experience ? `Experience context: ${experience}.` : ""} Use first-person implicit voice (no "I"). Output plain text only — no preamble, no markdown.`;
    } else if (mode === "bullets") {
      userPrompt = `Generate 5 strong, ATS-optimized resume bullet points for the role: ${jobTitle}. ${context ? `Context: ${context}.` : ""} Each bullet must start with an action verb, include a metric or impact when possible, and be one line. Output ONLY the bullets, one per line, no numbering, no dashes.`;
    } else if (mode === "skills") {
      userPrompt = `List 12 relevant, in-demand skills for a ${jobTitle}. Mix hard and soft skills. Output ONLY a comma-separated list, no numbering, no extra text.`;
    } else if (mode === "improve") {
      userPrompt = `Rewrite the following resume text to be more impactful, concise and ATS-friendly. Keep the same intent. Output only the rewritten text.\n\n${summary}`;
    } else {
      throw new Error("Invalid mode");
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (res.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit reached. Try again shortly." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (res.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits to continue." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI gateway error: ${text}`);
    }

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? "";

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-resume error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
