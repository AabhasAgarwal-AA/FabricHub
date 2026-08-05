import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/products/[slug]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await db.product.findUnique({
      where: { slug },
      include: {
        category: { select: { name: true, slug: true } },
        supplier: { select: { businessName: true, id: true, userId: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...product,
      images: JSON.parse(product.images),
      colors: JSON.parse(product.colors),
      specifications: JSON.parse(product.specifications),
      categoryName: product.category.name,
      categorySlug: product.category.slug,
      supplierBusinessName: product.supplier.businessName,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// PUT /api/products/[slug]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier') {
      return NextResponse.json(
        { error: 'Only suppliers can update products' },
        { status: 403 }
      );
    }

    const { slug } = await params;
    const existing = await db.product.findUnique({ where: { slug } });

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (existing.supplierId !== user.supplierProfile?.id) {
      return NextResponse.json(
        { error: 'You can only update your own products' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      price,
      categoryId,
      images,
      colors,
      specifications,
      stock,
      moq,
      isAvailable,
      isFeatured,
    } = body;

    const product = await db.product.update({
      where: { slug },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(categoryId !== undefined && { categoryId }),
        ...(images !== undefined && { images: JSON.stringify(images) }),
        ...(colors !== undefined && { colors: JSON.stringify(colors) }),
        ...(specifications !== undefined && {
          specifications: JSON.stringify(specifications),
        }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
        ...(moq !== undefined && { moq: parseInt(moq) }),
        ...(isAvailable !== undefined && { isAvailable }),
        ...(isFeatured !== undefined && { isFeatured }),
      },
      include: {
        category: { select: { name: true, slug: true } },
        supplier: { select: { businessName: true } },
      },
    });

    return NextResponse.json({
      ...product,
      images: JSON.parse(product.images),
      colors: JSON.parse(product.colors),
      specifications: JSON.parse(product.specifications),
      categoryName: product.category.name,
      categorySlug: product.category.slug,
      supplierBusinessName: product.supplier.businessName,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[slug]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier') {
      return NextResponse.json(
        { error: 'Only suppliers can delete products' },
        { status: 403 }
      );
    }

    const { slug } = await params;
    const existing = await db.product.findUnique({ where: { slug } });

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (existing.supplierId !== user.supplierProfile?.id) {
      return NextResponse.json(
        { error: 'You can only delete your own products' },
        { status: 403 }
      );
    }

    await db.product.delete({ where: { slug } });

    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
