import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// POST /api/ai-chat — uses AI models via direct fetch
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, token } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'message is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI service is not configured. Set OPENROUTER_API_KEY in .env' },
        { status: 503 }
      );
    }

    // Fetch marketplace data for context
    const [products, categories] = await Promise.all([
      db.product.findMany({
        where: { isAvailable: true },
        include: {
          category: { select: { name: true } },
          supplier: { select: { businessName: true } },
        },
        take: 50,
        orderBy: { createdAt: 'desc' },
      }),
      db.category.findMany({ orderBy: { name: 'asc' } }),
    ]);

    const productSummaries = products.map((p) => ({
      name: p.name,
      slug: p.slug,
      price: p.price,
      category: p.category.name,
      supplier: p.supplier.businessName,
      stock: p.stock,
      moq: p.moq,
      description: p.description,
      colors: JSON.parse(p.colors),
      featured: p.isFeatured,
    }));

    const categoryList = categories.map((c) => c.name);

    // Get user context if authenticated
    let userContext = '';
    const user = await getUserFromToken(token || null);
    if (user) {
      if (user.role === 'buyer' && user.buyerProfile) {
        const bp = user.buyerProfile;
        userContext = `\nBuyer context: Name: ${user.name}, Business type: ${bp.businessType}, Industry: ${bp.industry}, Preferred fabrics: ${bp.preferredFabrics}, Typical order quantity: ${bp.typicalOrderQty}, Budget range: ${bp.budgetRange}`;
      } else if (user.role === 'supplier' && user.supplierProfile) {
        userContext = `\nSupplier context: Name: ${user.name}, Business: ${user.supplierProfile.businessName}`;
      }
    }

    const systemPrompt = `You are a helpful AI assistant for FabricHub, a fabric marketplace platform connecting buyers with fabric suppliers. Your role is to help users find fabrics, compare products, and answer questions about the marketplace.

CURRENT MARKETPLACE DATA:

Categories: ${categoryList.join(', ')}

Available Products (${products.length} total, showing latest):
${JSON.stringify(productSummaries, null, 2)}

INSTRUCTIONS:
- Help buyers find fabrics matching their needs (type, color, price range, quantity)
- Compare products when asked
- Provide recommendations based on preferences
- Answer questions about fabric types, specifications, and ordering
- Be conversational but concise
- Reference specific products by name and price when relevant
- If a user asks about something not in the data, be honest about it
- For price inquiries, mention MOQ (minimum order quantity) requirements
- If authenticated as a buyer, use their profile context to personalize recommendations${userContext}

Always respond in the same language the user uses.`;

    // --- OpenRouter (OpenAI-compatible API) ---
    const model = process.env.OPENROUTER_MODEL || 'google/gemma-4-31b-it:free';

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error('OpenRouter API error:', res.status, errBody);
      return NextResponse.json(
        { error: `AI service returned ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const responseText =
      data?.choices?.[0]?.message?.content ??
      'Sorry, I could not generate a response.';

    return NextResponse.json({ response: responseText });
  } catch (error) {
    console.error('Error in AI chat:', error);
    return NextResponse.json(
      { error: 'Failed to generate AI response' },
      { status: 500 }
    );
  }
}
