import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUserFromToken } from '@/app/api/auth/route';

interface ProductFilters {
  search?: string;
  category?: string;
  featured?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

// GET /api/products
export async function GET(request: NextRequest) {
  try {
    const {
      search,
      category,
      featured,
      minPrice,
      maxPrice,
      sort,
      page = '1',
      limit = '12',
    } = request.nextUrl.searchParams as unknown as ProductFilters;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = { isAvailable: true };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (minPrice || maxPrice) {
      where.price = {} as Record<string, number>;
      if (minPrice) (where.price as Record<string, number>).gte = parseFloat(minPrice);
      if (maxPrice) (where.price as Record<string, number>).lte = parseFloat(maxPrice);
    }

    const orderBy: Record<string, string> =
    sort === 'price-asc'
      ? { price: 'asc' }
      : sort === 'price-desc'
        ? { price: 'desc' }
        : sort === 'newest'
          ? { createdAt: 'desc' }
          : { createdAt: 'desc' };

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: { select: { name: true, slug: true } },
          supplier: { select: { businessName: true } },
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      db.product.count({ where }),
    ]);

    const formattedProducts = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
      colors: JSON.parse(p.colors),
      specifications: JSON.parse(p.specifications),
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      supplierBusinessName: p.supplier.businessName,
    }));

    return NextResponse.json({
      products: formattedProducts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST /api/products (auth required, supplier only)
export async function POST(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get('token');
    const user = await getUserFromToken(token);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'supplier') {
      return NextResponse.json(
        { error: 'Only suppliers can create products' },
        { status: 403 }
      );
    }

    if (!user.supplierProfile) {
      return NextResponse.json(
        { error: 'Supplier profile not found' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      name,
      slug,
      description,
      price,
      categoryId,
      images,
      colors,
      specifications,
      stock,
      moq,
      isFeatured,
    } = body;

    if (!name || !slug || !price || !categoryId) {
      return NextResponse.json(
        { error: 'Name, slug, price, and categoryId are required' },
        { status: 400 }
      );
    }

    const existing = await db.product.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: 'Product with this slug already exists' },
        { status: 409 }
      );
    }

    const categoryExists = await db.category.findUnique({
      where: { id: categoryId },
    });
    if (!categoryExists) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        name,
        slug,
        description: description || '',
        price: parseFloat(price),
        categoryId,
        supplierId: user.supplierProfile.id,
        images: JSON.stringify(images || []),
        colors: JSON.stringify(colors || []),
        specifications: JSON.stringify(specifications || {}),
        stock: parseInt(stock) || 0,
        moq: parseInt(moq) || 1,
        isFeatured: isFeatured === true,
      },
      include: {
        category: { select: { name: true, slug: true } },
        supplier: { select: { businessName: true } },
      },
    });

    return NextResponse.json(
      {
        ...product,
        images: JSON.parse(product.images),
        colors: JSON.parse(product.colors),
        specifications: JSON.parse(product.specifications),
        categoryName: product.category.name,
        categorySlug: product.category.slug,
        supplierBusinessName: product.supplier.businessName,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
