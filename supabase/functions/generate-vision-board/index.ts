import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  financial: string;
  fun: string;
  relationships: string;
  contribution: string;
  career: string;
  health: string;
  personal: string;
  uploadedImage?: string | null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body: RequestBody = await req.json();
    const { financial, fun, relationships, contribution, career, health, personal, uploadedImage } = body;

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      throw new Error("OpenAI API key not configured");
    }

    const sections = [
      { label: "Financial / Income Goals", value: financial },
      { label: "Fun / Travel / Lifestyle", value: fun },
      { label: "Relationships / Family", value: relationships },
      { label: "Contribution / Legacy", value: contribution },
      { label: "Career / Business Goals", value: career },
      { label: "Health / Fitness", value: health },
      { label: "Personal Growth / Purchases", value: personal },
    ].filter(section => section.value && section.value.trim());

    if (sections.length === 0) {
      return new Response(
        JSON.stringify({ error: "Please fill in at least one goal." }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    let prompt = `You are VisionBoard-GPT. Create a premium HD vision board collage based on the user's life goals.

User's Life Goals:
${sections.map((s, i) => `${i + 1}. ${s.label}:\n${s.value}`).join('\n\n')}

INSTRUCTIONS:

- Generate ONE cohesive vision board collage (not 7 separate images)
- Each section should visually represent one life area
- Arrange sections in an attractive grid/collage layout
- Use premium, cinematic, inspirational imagery
- Include motivational visual elements for each goal area`;

    if (uploadedImage) {
      prompt += `
- The attached photo shows the REAL person this vision board is for.
- Show THIS SAME PERSON as the main person in 3 to 5 of the scenes, living her goals.
- Keep her identity exactly: same face, facial features, skin tone, hair (colour, length, curls), body type and age. Do not make her slimmer, younger or change her ethnicity.
- She can wear different outfits that suit each scene.
- Do not add any other person as the main subject; other people may appear only in the background (e.g. an audience).
- The rest of the collage can use symbolic imagery for the goals.`;
    } else {
      prompt += `
- No user photo provided
- Generate a premium vision board with symbolic imagery representing success and achievement
- Use diverse, aspirational visuals that universally represent the goals
- Focus on scenes of success, achievement, and fulfillment`;
    }

    prompt += `

STYLE REQUIREMENTS:
- Premium quality
- Cinematic lighting
- Motivational and inspiring
- Clean, professional composition
- Balanced color palette
- High resolution (landscape)

Create a single, powerful vision board image that combines all these life areas into one cohesive, inspiring collage.`;

    const imageRequestBody: Record<string, unknown> = {
      model: "gpt-image-2.5-sunburst",
      prompt: prompt,
      n: 1,
      size: "1536x1024",
      quality: "medium",
      output_format: "jpeg",
      output_compression: 85,
    };

    const endpoint = uploadedImage
      ? "https://api.openai.com/v1/images/edits"
      : "https://api.openai.com/v1/images/generations";

    if (uploadedImage) {
      imageRequestBody.images = [{ image_url: uploadedImage }];
    }

    const openaiResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(imageRequestBody),
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => null);
      console.error("OpenAI API Error:", errorData);
      if (openaiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "busy" }),
          {
            status: 429,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
            },
          }
        );
      }
      return new Response(
        JSON.stringify({ error: "failed" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const openaiData = await openaiResponse.json();
    const b64 = openaiData.data?.[0]?.b64_json;

    if (!b64) {
      throw new Error("No image data in OpenAI response");
    }

    const imageUrl = `data:image/jpeg;base64,${b64}`;

    return new Response(
      JSON.stringify({ imageUrl }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error("Error generating vision board:", error);
    return new Response(
      JSON.stringify({ error: "failed" }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
