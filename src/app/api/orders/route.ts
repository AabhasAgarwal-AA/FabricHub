import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/orders?token=xxx
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let orders;

    if (user.role === 'buyer') {
      orders = await db.order.findMany({
        where: { userId: user.id },
        include: {
          items: {
            include: {
              product: {
                include: {
                  category: { select: { name: true } },
                  supplier: { select: { businessName: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (user.role === 'supplier') {
      // Find orders that contain products from this supplier
      const myProductIds = await db.product
        .findMany({
          where: { supplierId: user.supplierProfile!.id },
          select: { id: true },
        })
        .then((ps) => ps.map((p) => p.id));

      orders = await db.order.findMany({
        where: {
          items: {
            some: {
              productId: { in: myProductIds },
            },
          },
        },
        include: {
          user: { select: { name: true, email: true } },
          items: {
            include: {
              product: {
                include: {
                  category: { select: { name: true } },
                  supplier: { select: { businessName: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      orders = [];
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST /api/orders?token=xxx (create order from cart)
export async function POST(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'buyer') {
      return NextResponse.json(
        { error: 'Only buyers can create orders' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { shippingInfo = {} } = body;

    // Get cart items
    const cartItems = await db.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Validate stock
    for (const item of cartItems) {
      if (!item.product.isAvailable || item.product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Product '${item.product.name}' is out of stock or insufficient quantity` },
          { status: 400 }
        );
      }
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    // Generate order number: ORD-YYYY-NNN
    const year = new Date().getFullYear();
    const orderCount = await db.order.count();
    const orderNumber = `ORD-${year}-${String(orderCount + 1).padStart(3, '0')}`;

    // Create order with items in a transaction
    const order = await db.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: 'pending',
          shippingInfo: JSON.stringify(shippingInfo),
          totalAmount,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  category: { select: { name: true } },
                  supplier: { select: { businessName: true } },
                },
              },
            },
          },
        },
      });

      // Update stock
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({ where: { userId: user.id } });

      return newOrder;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
