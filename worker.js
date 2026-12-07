export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "https://benbalit2001-ops.github.io";
    const cors = {
      "Access-Control-Allow-Origin": origin === allowed ? origin : allowed,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405, cors);
    if (!env.OPENAI_API_KEY) return json({ error: "Clé API non configurée sur le serveur." }, 503, cors);

    try {
      const body = await request.json();
      const image = body?.image;
      if (typeof image !== "string" || !/^data:image\/(jpeg|jpg|png|webp);base64,/.test(image)) {
        return json({ error: "Image invalide. Utilise une photo JPG, PNG ou WEBP." }, 400, cors);
      }
      if (image.length > 8_000_000) return json({ error: "Photo trop volumineuse. Essaie une image plus légère." }, 413, cors);

      const prompt = `Tu es un assistant d'estimation nutritionnelle. Analyse la photo du repas.
Réponds UNIQUEMENT avec un objet JSON valide, sans markdown, de cette forme :
{
 "foods":[
  {"name":"nom précis","grams":150,"kcal100":165,"p100":31,"c100":0,"f100":3.6,"preparation":"cuit / grillé","confidence":"moyenne"}
 ],
 "coach_tip":"une phrase courte, drôle, gentille et utile en français"
}
Règles :
- Décompose le plat en ingrédients visibles distincts, y compris fromage, sauces, huile, beurre, panure et accompagnements lorsqu'ils sont visibles.
- Estime le poids comestible de CHAQUE ingrédient en grammes, pas le poids total de l'assiette.
- Les valeurs nutritionnelles *_100 sont pour 100 g de l'aliment dans l'état indiqué (cuit ou cru).
- Pour les aliments cuits (riz, pâtes, viande), indique clairement l'état dans preparation et utilise les valeurs pour aliment cuit.
- Estime les calories et macros pour 100 g à partir de valeurs nutritionnelles usuelles cohérentes.
- Ne prétends pas connaître un grammage exact : la photo ne donne pas une échelle fiable. Choisis une estimation prudente et une confiance faible/moyenne/élevée.
- Si huile, sauce ou ingrédients cachés ne sont pas clairement visibles, ne les invente pas; mentionne l'incertitude dans coach_tip.
- N'ajoute pas d'aliment non visible. Si tu ne peux pas identifier le repas, renvoie foods vide.
- Les nombres doivent être numériques, positifs et réalistes.`;

      const ai = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-6.1-terra",
          input: [{
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: image, detail: "high" }
            ]
          }],
          max_output_tokens: 1200
        })
      });
      const result = await ai.json();
      if (!ai.ok) return json({ error: result?.error?.message || "Erreur du service IA." }, 502, cors);

      const outputText = result.output_text || (result.output || [])
        .flatMap(item => item.content || [])
        .filter(part => part.type === "output_text")
        .map(part => part.text).join("\n");
      const parsed = JSON.parse(outputText);
      const foods = (Array.isArray(parsed.foods) ? parsed.foods : []).slice(0, 20).map(food => ({
        name: String(food.name || "Aliment").slice(0, 80),
        grams: clamp(food.grams, 1, 2000, 100),
        kcal100: clamp(food.kcal100, 0, 900, 0),
        p100: clamp(food.p100, 0, 100, 0),
        c100: clamp(food.c100, 0, 100, 0),
        f100: clamp(food.f100, 0, 100, 0),
        preparation: String(food.preparation || "").slice(0, 60),
        confidence: ["faible", "moyenne", "élevée"].includes(String(food.confidence).toLowerCase()) ? String(food.confidence).toLowerCase() : "moyenne"
      }));
      return json({ foods, coach_tip: String(parsed.coach_tip || "Bon appétit !").slice(0, 240) }, 200, cors);
    } catch (error) {
      return json({ error: "Analyse impossible : " + (error?.message || "erreur inconnue") }, 500, cors);
    }
  }
};

function clamp(value, min, max, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
