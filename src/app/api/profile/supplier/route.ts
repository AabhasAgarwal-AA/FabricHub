import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/profile/supplier?token=xxx
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier') {
      return NextResponse.json(
        { error: 'This endpoint is for suppliers only' },
        { status: 403 }
      );
    }

    if (!user.supplierProfile) {
      return NextResponse.json(
        { error: 'Supplier profile not found' },
        { status: 404 }
      );
    }

    const profile = {
      ...user.supplierProfile,
      contactInfo: JSON.parse(user.supplierProfile.contactInfo),
      businessAddress: JSON.parse(user.supplierProfile.businessAddress),
      productCategories: JSON.parse(user.supplierProfile.productCategories),
      fabricTypes: JSON.parse(user.supplierProfile.fabricTypes),
      additionalInfo: JSON.parse(user.supplierProfile.additionalInfo),
    };

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error fetching supplier profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch supplier profile' },
      { status: 500 }
    );
  }
}

// PUT /api/profile/supplier?token=xxx
export async function PUT(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier') {
      return NextResponse.json(
        { error: 'This endpoint is for suppliers only' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      businessName,
      businessType,
      contactInfo,
      businessAddress,
      operatingHours,
      productCategories,
      fabricTypes,
      minOrderQty,
      additionalInfo,
    } = body;

    const profile = await db.supplierProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        businessName: businessName || '',
        businessType: businessType || '',
        contactInfo: JSON.stringify(contactInfo || {}),
        businessAddress: JSON.stringify(businessAddress || {}),
        operatingHours: operatingHours || '',
        productCategories: JSON.stringify(productCategories || []),
        fabricTypes: JSON.stringify(fabricTypes || []),
        minOrderQty: minOrderQty || '',
        additionalInfo: JSON.stringify(additionalInfo || {}),
      },
      update: {
        ...(businessName !== undefined && { businessName }),
        ...(businessType !== undefined && { businessType }),
        ...(contactInfo !== undefined && {
          contactInfo: JSON.stringify(contactInfo),
        }),
        ...(businessAddress !== undefined && {
          businessAddress: JSON.stringify(businessAddress),
        }),
        ...(operatingHours !== undefined && { operatingHours }),
        ...(productCategories !== undefined && {
          productCategories: JSON.stringify(productCategories),
        }),
        ...(fabricTypes !== undefined && {
          fabricTypes: JSON.stringify(fabricTypes),
        }),
        ...(minOrderQty !== undefined && { minOrderQty }),
        ...(additionalInfo !== undefined && {
          additionalInfo: JSON.stringify(additionalInfo),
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
      contactInfo: JSON.parse(profile.contactInfo),
      businessAddress: JSON.parse(profile.businessAddress),
      productCategories: JSON.parse(profile.productCategories),
      fabricTypes: JSON.parse(profile.fabricTypes),
      additionalInfo: JSON.parse(profile.additionalInfo),
    };

    return NextResponse.json({ profile: updatedProfile });
  } catch (error) {
    console.error('Error updating supplier profile:', error);
    return NextResponse.json(
      { error: 'Failed to update supplier profile' },
      { status: 500 }
    );
  }
}
