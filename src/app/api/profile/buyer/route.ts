import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/profile/buyer?token=xxx
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'buyer') {
      return NextResponse.json(
        { error: 'This endpoint is for buyers only' },
        { status: 403 }
      );
    }

    if (!user.buyerProfile) {
      return NextResponse.json(
        { error: 'Buyer profile not found' },
        { status: 404 }
      );
    }

    const profile = {
      ...user.buyerProfile,
      categoriesOfInterest: JSON.parse(user.buyerProfile.categoriesOfInterest),
      preferredFabrics: JSON.parse(user.buyerProfile.preferredFabrics),
      additionalPrefs: JSON.parse(user.buyerProfile.additionalPrefs),
    };

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error fetching buyer profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch buyer profile' },
      { status: 500 }
    );
  }
}

// PUT /api/profile/buyer?token=xxx
export async function PUT(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'buyer') {
      return NextResponse.json(
        { error: 'This endpoint is for buyers only' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      businessType,
      industry,
      categoriesOfInterest,
      preferredFabrics,
      typicalOrderQty,
      budgetRange,
      additionalPrefs,
    } = body;

    const profile = await db.buyerProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        businessType: businessType || '',
        industry: industry || '',
        categoriesOfInterest: JSON.stringify(categoriesOfInterest || []),
        preferredFabrics: JSON.stringify(preferredFabrics || []),
        typicalOrderQty: typicalOrderQty || '',
        budgetRange: budgetRange || '',
        additionalPrefs: JSON.stringify(additionalPrefs || {}),
      },
      update: {
        ...(businessType !== undefined && { businessType }),
        ...(industry !== undefined && { industry }),
        ...(categoriesOfInterest !== undefined && {
          categoriesOfInterest: JSON.stringify(categoriesOfInterest),
        }),
        ...(preferredFabrics !== undefined && {
          preferredFabrics: JSON.stringify(preferredFabrics),
        }),
        ...(typicalOrderQty !== undefined && { typicalOrderQty }),
        ...(budgetRange !== undefined && { budgetRange }),
        ...(additionalPrefs !== undefined && {
          additionalPrefs: JSON.stringify(additionalPrefs),
        }),
      },
    });

    // Mark user as onboarded
    await db.user.update({
      where: { id: user.id },
      data: { isOnboarded: true },
    });

    const updatedProfile = {
      ...profile,
      categoriesOfInterest: JSON.parse(profile.categoriesOfInterest),
      preferredFabrics: JSON.parse(profile.preferredFabrics),
      additionalPrefs: JSON.parse(profile.additionalPrefs),
    };

    return NextResponse.json({ profile: updatedProfile });
  } catch (error) {
    console.error('Error updating buyer profile:', error);
    return NextResponse.json(
      { error: 'Failed to update buyer profile' },
      { status: 500 }
    );
  }
}
