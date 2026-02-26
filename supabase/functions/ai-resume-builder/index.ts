import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, details, resumeText } = await req.json();

    let prompt: string;
    if (action === "create") {
      prompt = `Create a professional, well-structured resume for the following person. Use clear sections (Summary, Experience, Education, Skills). Return only the resume text.\n\nDetails:\nName: ${details.fullName}\nEmail: ${details.email}\nPhone: ${details.phone}\nLinkedIn: ${details.linkedin}\nGitHub: ${details.github}\nSummary: ${details.summary}\nExperience: ${details.experience}\nEducation: ${details.education}\nSkills: ${details.skills}`;
    } else {
      prompt = `Format and improve the following resume. Make it professional, well-structured with clear sections, and ATS-friendly. Return only the formatted resume text.\n\nResume:\n${resumeText}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are an expert resume writer. Return only the resume text, no commentary." },
          { role: "user", content: prompt }
        ],
      }),
    });

    const data = await response.json();
    const text = data.choices[0].message.content;

    return new Response(JSON.stringify({ text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
