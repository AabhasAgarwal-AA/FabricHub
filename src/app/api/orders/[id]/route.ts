import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

// GET /api/orders/[id]?token=xxx
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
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

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Buyers can only see their own orders
    if (user.role === 'buyer' && order.userId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Suppliers can only see orders containing their products
    if (user.role === 'supplier' && user.supplierProfile) {
      const hasMyProduct = order.items.some(
        (item) => item.product.supplierId === user.supplierProfile!.id
      );
      if (!hasMyProduct) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// PUT /api/orders/[id]?token=xxx (update order status - supplier only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier' || !user.supplierProfile) {
      return NextResponse.json(
        { error: 'Only suppliers can update order status' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = [
      'pending',
      'accepted',
      'preparing',
      'ready',
      'dispatched',
      'completed',
    ];

    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const order = await db.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Check that the order contains this supplier's products
    const hasMyProduct = order.items.some(
      (item) => item.product.supplierId === user.supplierProfile!.id
    );

    if (!hasMyProduct) {
      return NextResponse.json(
        { error: 'You can only update orders containing your products' },
        { status: 403 }
      );
    }

    const updatedOrder = await db.order.update({
      where: { id },
      data: { status },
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
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
