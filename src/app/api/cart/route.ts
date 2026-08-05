import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/cart?token=xxx
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cartItems = await db.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: {
          include: {
            category: { select: { name: true, slug: true } },
            supplier: { select: { businessName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedItems = cartItems.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      product: {
        ...item.product,
        images: JSON.parse(item.product.images),
        colors: JSON.parse(item.product.colors),
        specifications: JSON.parse(item.product.specifications),
        categoryName: item.product.category.name,
        categorySlug: item.product.category.slug,
        supplierBusinessName: item.product.supplier.businessName,
      },
    }));

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    return NextResponse.json({
      items: formattedItems,
      totalItems: cartItems.length,
      totalAmount,
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

// POST /api/cart?token=xxx (add to cart)
export async function POST(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productId, quantity = 1 } = body;

    if (!productId) {
      return NextResponse.json(
        { error: 'productId is required' },
        { status: 400 }
      );
    }

    const product = await db.product.findUnique({ where: { id: productId } });

    if (!product || !product.isAvailable) {
      return NextResponse.json(
        { error: 'Product not available' },
        { status: 404 }
      );
    }

    const qty = Math.max(1, parseInt(quantity) || 1);

    // Check if already in cart
    const existing = await db.cartItem.findFirst({
      where: { userId: user.id, productId },
    });

    let cartItem;
    if (existing) {
      cartItem = await db.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + qty },
        include: {
          product: {
            include: {
              category: { select: { name: true, slug: true } },
              supplier: { select: { businessName: true } },
            },
          },
        },
      });
    } else {
      cartItem = await db.cartItem.create({
        data: { userId: user.id, productId, quantity: qty },
        include: {
          product: {
            include: {
              category: { select: { name: true, slug: true } },
              supplier: { select: { businessName: true } },
            },
          },
        },
      });
    }

    return NextResponse.json(
      {
        id: cartItem.id,
        quantity: cartItem.quantity,
        product: {
          ...cartItem.product,
          images: JSON.parse(cartItem.product.images),
          colors: JSON.parse(cartItem.product.colors),
          specifications: JSON.parse(cartItem.product.specifications),
          categoryName: cartItem.product.category.name,
          categorySlug: cartItem.product.category.slug,
          supplierBusinessName: cartItem.product.supplier.businessName,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    );
  }
}

// PUT /api/cart?token=xxx (update quantity)
export async function PUT(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { cartItemId, quantity } = body;

    if (!cartItemId || quantity === undefined) {
      return NextResponse.json(
        { error: 'cartItemId and quantity are required' },
        { status: 400 }
      );
    }

    const qty = Math.max(1, parseInt(quantity));

    const existing = await db.cartItem.findFirst({
      where: { id: cartItemId, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    const cartItem = await db.cartItem.update({
      where: { id: cartItemId },
      data: { quantity: qty },
      include: {
        product: {
          include: {
            category: { select: { name: true, slug: true } },
            supplier: { select: { businessName: true } },
          },
        },
      },
    });

    return NextResponse.json({
      id: cartItem.id,
      quantity: cartItem.quantity,
      product: {
        ...cartItem.product,
        images: JSON.parse(cartItem.product.images),
        colors: JSON.parse(cartItem.product.colors),
        specifications: JSON.parse(cartItem.product.specifications),
        categoryName: cartItem.product.category.name,
        categorySlug: cartItem.product.category.slug,
        supplierBusinessName: cartItem.product.supplier.businessName,
      },
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart?token=xxx&cartItemId=xxx
export async function DELETE(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const cartItemId = request.nextUrl.searchParams.get('cartItemId');

    if (!cartItemId) {
      return NextResponse.json(
        { error: 'cartItemId query parameter is required' },
        { status: 400 }
      );
    }

    const existing = await db.cartItem.findFirst({
      where: { id: cartItemId, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    await db.cartItem.delete({ where: { id: cartItemId } });

    return NextResponse.json({ message: 'Cart item removed' });
  } catch (error) {
    console.error('Error removing cart item:', error);
    return NextResponse.json(
      { error: 'Failed to remove cart item' },
      { status: 500 }
    );
  }
}
