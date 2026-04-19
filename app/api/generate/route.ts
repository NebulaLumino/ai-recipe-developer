import { NextRequest, NextResponse } from 'next/server';

let _client: any = null;
async function getClient() {
  if (!_client) {
    const { default: OpenAI } = await import('openai');
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
  }
  return _client;
}

export async function POST(req: NextRequest) {
  try {
    const { ingredients, cuisine, diet, difficulty, mealType } = await req.json();
    const client = await getClient();

    const prompt = `You are an expert molecular gastronomer and recipe developer. Create a complete, production-ready recipe and flavor profile for:

**Available Ingredients:** ${ingredients || 'Various ingredients'}
**Cuisine Style:** ${cuisine || 'Any fusion'}
**Dietary Restrictions:** ${diet || 'None'}
**Skill Level:** ${difficulty || 'Intermediate'}
**Meal Type:** ${mealType || 'Dinner'}

Provide a comprehensive cookbook-quality recipe package:

## RECIPE NAME & DESCRIPTION
A compelling name for the dish plus a 2-3 sentence description of what it is and what makes it special.

## FLAVOR PROFILE ANALYSIS
Detailed breakdown of:
- **Primary flavors:** The dominant taste sensations
- **Secondary flavors:** Supporting flavor notes
- **Aroma compounds:** What it smells like and why
- **Texture profile:** How it feels in the mouth
- **Temperature considerations:** Ideal serving temperature
- **Flavor balance:** Sweet/sour/salt/bitter/umami ratios

## COMPLETE RECIPE
### Ingredients (with precise measurements)
List all ingredients with metric and imperial measurements

### Equipment Needed
Specialty equipment required

### Method (Step-by-Step)
Numbered instructions with:
- Prep time, cook time, total time
- Specific temperatures and timings
- Technique notes
- Common mistakes to avoid
- How to know when each step is done correctly

### Plating & Presentation
How to plate attractively
Garnish suggestions with purpose (flavor, texture, color)

## MOLECULAR gastronomy NOTES (if ${difficulty} is Intermediate or above)
- Any relevant technique explanations
- Science behind key cooking decisions
- Flavor compound interactions

## WINE/DRINK PAIRING SUGGESTIONS
Non-alcoholic and alcoholic pairing options with specific varietals/categories

## VARIATIONS & ADAPTATIONS
- ${diet} substitutions for key ingredients
- 2-3 alternate versions
- How to scale for different serving sizes

## STORAGE & REHEATING GUIDE
How to store leftovers, shelf life, best reheating methods

Make this a recipe someone could follow without any prior cooking knowledge. Be precise with measurements and times.`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
