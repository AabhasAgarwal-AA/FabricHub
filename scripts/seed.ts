import "dotenv/config";
import { db } from '../src/lib/db';

async function simpleHash(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function main() {
  // Clear existing data
  await db.cartItem.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.product.deleteMany();
  await db.buyerProfile.deleteMany();
  await db.supplierProfile.deleteMany();
  await db.category.deleteMany();
  await db.user.deleteMany();

  // Create Categories
  const categories = await Promise.all([
    db.category.create({ data: { name: 'Cotton', slug: 'cotton', description: 'Soft, breathable, and versatile cotton fabrics for all purposes.', image: '/images/cotton.jpg' } }),
    db.category.create({ data: { name: 'Silk', slug: 'silk', description: 'Luxurious silk fabrics with natural sheen and drape.', image: '/images/silk.jpg' } }),
    db.category.create({ data: { name: 'Linen', slug: 'linen', description: 'Elegant linen fabrics perfect for warm weather.', image: '/images/linen.jpg' } }),
    db.category.create({ data: { name: 'Wool', slug: 'wool', description: 'Warm and durable wool fabrics for all seasons.', image: '/images/wool.jpg' } }),
    db.category.create({ data: { name: 'Synthetic', slug: 'synthetic', description: 'High-performance synthetic fabrics for active wear.', image: '/images/synthetic.jpg' } }),
    db.category.create({ data: { name: 'Blends', slug: 'blends', description: 'Premium blend fabrics combining the best of multiple fibers.', image: '/images/blends.jpg' } }),
  ]);

  const supplierPassword = await simpleHash('supplier123');
  const buyerPassword = await simpleHash('buyer123');

  // Create Supplier Users
  const suppliers = await Promise.all([
    db.user.create({
      data: {
        email: 'premium@fabrics.com', name: 'Premium Textiles Co.', password: supplierPassword, role: 'supplier', isOnboarded: true,
        supplierProfile: { create: {
          businessName: 'Premium Textiles Co.', businessType: 'Manufacturer',
          contactInfo: JSON.stringify({ phone: '+91-9876543210', email: 'contact@premiumtextiles.com', website: 'premiumtextiles.com' }),
          businessAddress: JSON.stringify({ street: '42 Industrial Area', city: 'Mumbai', state: 'Maharashtra', zip: '400001', country: 'India' }),
          operatingHours: 'Mon-Sat: 9:00 AM - 6:00 PM',
          productCategories: JSON.stringify(['cotton', 'silk', 'blends']),
          fabricTypes: JSON.stringify(['Organic Cotton', 'Mulberry Silk', 'Cotton-Silk Blend']),
          minOrderQty: '50 meters',
          additionalInfo: JSON.stringify({ gstNumber: '27AABCU9603R1ZM', yearEstablished: '2005', certifications: ['OEKO-TEX', 'GOTS'] }),
        }},
      }, include: { supplierProfile: true },
    }),
    db.user.create({
      data: {
        email: 'weavecraft@fabrics.com', name: 'WeaveCraft Industries', password: supplierPassword, role: 'supplier', isOnboarded: true,
        supplierProfile: { create: {
          businessName: 'WeaveCraft Industries', businessType: 'Wholesaler',
          contactInfo: JSON.stringify({ phone: '+91-8765432109', email: 'info@weavecraft.com', website: 'weavecraft.com' }),
          businessAddress: JSON.stringify({ street: '15 Textile Market', city: 'Surat', state: 'Gujarat', zip: '395002', country: 'India' }),
          operatingHours: 'Mon-Fri: 10:00 AM - 7:00 PM',
          productCategories: JSON.stringify(['synthetic', 'blends', 'wool']),
          fabricTypes: JSON.stringify(['Polyester', 'Nylon', 'Wool-Blend']),
          minOrderQty: '100 meters',
          additionalInfo: JSON.stringify({ gstNumber: '24AABCU9603R1ZM', yearEstablished: '2010', certifications: ['ISO 9001'] }),
        }},
      }, include: { supplierProfile: true },
    }),
  ]);

  // Create Products
  const products = [
    { name: 'Organic Cotton Voile', slug: 'organic-cotton-voile', description: 'Lightweight and breathable organic cotton voile, perfect for summer dresses, blouses, and scarves. This fabric is GOTS certified and eco-friendly, offering a soft hand feel with excellent drape.', price: 4.50, categoryId: categories[0].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1528459105426-b9548367069b?w=600', 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600']), colors: JSON.stringify(['White', 'Cream', 'Sky Blue', 'Blush Pink']), specifications: JSON.stringify({ width: '58 inches', weight: '120 GSM', composition: '100% Organic Cotton', care: 'Machine wash cold, tumble dry low', weave: 'Plain Weave' }), stock: 500, moq: 50, isAvailable: true, isFeatured: true },
    { name: 'Premium Cotton Twill', slug: 'premium-cotton-twill', description: 'Durable cotton twill with a distinctive diagonal weave pattern. Ideal for trousers, jackets, and home decor. Features a sturdy construction with a soft brushed finish.', price: 6.00, categoryId: categories[0].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600']), colors: JSON.stringify(['Navy', 'Charcoal', 'Olive', 'Tan']), specifications: JSON.stringify({ width: '60 inches', weight: '250 GSM', composition: '100% Cotton', care: 'Machine wash warm, hang dry', weave: 'Twill Weave' }), stock: 300, moq: 30, isAvailable: true, isFeatured: true },
    { name: 'Cotton Poplin - Printed', slug: 'cotton-poplin-printed', description: 'Vibrant printed cotton poplin with contemporary geometric patterns. Lightweight yet crisp, this fabric is perfect for shirts, dresses, and craft projects.', price: 3.75, categoryId: categories[0].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600']), colors: JSON.stringify(['Multi-color Print A', 'Multi-color Print B', 'Floral', 'Abstract']), specifications: JSON.stringify({ width: '44 inches', weight: '110 GSM', composition: '100% Cotton', care: 'Machine wash cold', weave: 'Plain Weave', print: 'Reactive Digital Print' }), stock: 750, moq: 20, isAvailable: true, isFeatured: false },
    { name: 'Mulberry Silk Charmeuse', slug: 'mulberry-silk-charmeuse', description: 'Exquisite mulberry silk charmeuse with a luxurious satin finish. This premium fabric drapes beautifully and is perfect for evening gowns, bridal wear, and high-end lingerie.', price: 25.00, categoryId: categories[1].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600', 'https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=600']), colors: JSON.stringify(['Champagne Gold', 'Ruby Red', 'Midnight Black', 'Ivory']), specifications: JSON.stringify({ width: '45 inches', weight: '19 momme', composition: '100% Mulberry Silk', care: 'Dry clean only', weave: 'Satin Weave', grade: 'AAAA' }), stock: 150, moq: 10, isAvailable: true, isFeatured: true },
    { name: 'Dupioni Silk', slug: 'dupioni-silk', description: 'Rich dupioni silk with natural slubs and a subtle sheen. Creates stunning structured garments, drapery, and upholstery. Each piece has unique texture variations.', price: 18.00, categoryId: categories[1].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=600']), colors: JSON.stringify(['Emerald', 'Burgundy', 'Royal Blue', 'Silver Grey']), specifications: JSON.stringify({ width: '54 inches', weight: '16 momme', composition: '100% Silk Dupioni', care: 'Dry clean recommended', weave: 'Plain Weave with slubs' }), stock: 200, moq: 15, isAvailable: true, isFeatured: false },
    { name: 'French Linen - Natural', slug: 'french-linen-natural', description: 'Authentic French linen in its natural ecru shade. Pre-washed for softness with a beautiful lived-in texture. Perfect for trousers, blazers, and relaxed summer shirts.', price: 9.50, categoryId: categories[2].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1528459105426-b9548367069b?w=600']), colors: JSON.stringify(['Natural Ecru', 'Light Grey', 'Sage', 'Dusty Rose']), specifications: JSON.stringify({ width: '58 inches', weight: '180 GSM', composition: '100% French Linen', care: 'Machine wash gentle, air dry', weave: 'Plain Weave', origin: 'France' }), stock: 400, moq: 25, isAvailable: true, isFeatured: true },
    { name: 'Merino Wool Suiting', slug: 'merino-wool-suiting', description: 'Super 120s merino wool suiting fabric with a smooth finish. Lightweight yet warm, this fabric is ideal for bespoke suits, blazers, and formal trousers.', price: 22.00, categoryId: categories[3].id, supplierId: suppliers[1].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600']), colors: JSON.stringify(['Charcoal', 'Navy Pinstripe', 'Dark Grey', 'Midnight Blue']), specifications: JSON.stringify({ width: '60 inches', weight: '280 GSM', composition: '100% Super 120s Merino Wool', care: 'Dry clean only', weave: 'Twill Weave', finish: 'Worsted' }), stock: 180, moq: 20, isAvailable: true, isFeatured: true },
    { name: 'Cashmere Wool Blend', slug: 'cashmere-wool-blend', description: 'Luxurious cashmere-wool blend offering exceptional softness and warmth. Perfect for coats, scarves, and premium knitwear.', price: 35.00, categoryId: categories[3].id, supplierId: suppliers[1].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600']), colors: JSON.stringify(['Camel', 'Black', 'Oatmeal', 'Forest Green']), specifications: JSON.stringify({ width: '56 inches', weight: '320 GSM', composition: '70% Wool, 30% Cashmere', care: 'Dry clean only', weave: 'Double Knit' }), stock: 100, moq: 10, isAvailable: true, isFeatured: false },
    { name: 'Performance Polyester', slug: 'performance-polyester', description: 'High-performance polyester fabric with moisture-wicking and quick-dry properties. Ideal for sportswear, activewear, and outdoor apparel.', price: 5.50, categoryId: categories[4].id, supplierId: suppliers[1].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600']), colors: JSON.stringify(['Black', 'White', 'Neon Green', 'Coral Red']), specifications: JSON.stringify({ width: '60 inches', weight: '150 GSM', composition: '100% Recycled Polyester', care: 'Machine wash cold, no fabric softener', weave: 'Jersey Knit', features: ['Moisture-wicking', 'UV Protection 50+', '4-Way Stretch'] }), stock: 1000, moq: 100, isAvailable: true, isFeatured: true },
    { name: 'Silk-like Satin Polyester', slug: 'silk-like-satin-polyester', description: 'Affordable polyester satin that mimics the look and feel of silk. Perfect for lining, evening wear, and decorative purposes. Easy to care for and colorfast.', price: 3.00, categoryId: categories[4].id, supplierId: suppliers[1].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600']), colors: JSON.stringify(['Red', 'Gold', 'Silver', 'Royal Blue', 'Black', 'White']), specifications: JSON.stringify({ width: '58 inches', weight: '95 GSM', composition: '100% Polyester', care: 'Machine wash cold', weave: 'Satin Weave' }), stock: 2000, moq: 50, isAvailable: true, isFeatured: false },
    { name: 'Cotton-Silk Blend', slug: 'cotton-silk-blend', description: 'Premium cotton-silk blend combining the breathability of cotton with the luster of silk. Ideal for fusion wear, elegant blouses, and lightweight formal wear.', price: 12.00, categoryId: categories[5].id, supplierId: suppliers[0].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600', 'https://images.unsplash.com/photo-1528459105426-b9548367069b?w=600']), colors: JSON.stringify(['Mauve', 'Teal', 'Peach', 'Lavender']), specifications: JSON.stringify({ width: '54 inches', weight: '140 GSM', composition: '60% Cotton, 40% Silk', care: 'Hand wash or gentle machine wash', weave: 'Plain Weave' }), stock: 350, moq: 30, isAvailable: true, isFeatured: true },
    { name: 'Poly-Wool Suiting', slug: 'poly-wool-suiting', description: 'Durable poly-wool suiting fabric with excellent wrinkle resistance. A practical choice for everyday business wear, school uniforms, and corporate attire.', price: 8.50, categoryId: categories[5].id, supplierId: suppliers[1].supplierProfile!.id, images: JSON.stringify(['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600']), colors: JSON.stringify(['Grey', 'Black', 'Navy', 'Brown']), specifications: JSON.stringify({ width: '60 inches', weight: '260 GSM', composition: '65% Polyester, 35% Wool', care: 'Dry clean recommended', weave: 'Twill Weave', features: ['Wrinkle Resistant', 'Color Fast'] }), stock: 600, moq: 50, isAvailable: true, isFeatured: false },
  ];

  for (const p of products) {
    await db.product.create({ data: p });
  }

  // Create Buyer User with profile and orders
  const buyer1 = await db.user.create({
    data: {
      email: 'buyer@example.com', name: 'Rahul Sharma', password: buyerPassword, role: 'buyer', isOnboarded: true,
      buyerProfile: { create: {
        businessType: 'Boutique Owner',
        industry: 'Fashion Retail',
        categoriesOfInterest: JSON.stringify(['cotton', 'silk', 'blends']),
        preferredFabrics: JSON.stringify(['Organic Cotton', 'Mulberry Silk', 'Cotton-Silk Blend']),
        typicalOrderQty: '50-200 meters',
        budgetRange: '$500 - $2,000 per meter',
        additionalPrefs: JSON.stringify({ prefersEcoFriendly: true, minimumLeadTime: '7 days' }),
      }},
    }, include: { buyerProfile: true },
  });

  // Create sample orders
  const allProducts = await db.product.findMany();
  const featuredProducts = allProducts.filter(p => p.isFeatured);

  await db.order.create({
    data: {
      orderNumber: 'ORD-2026-001', userId: buyer1.id, status: 'completed',
      shippingInfo: JSON.stringify({ name: 'Rahul Sharma', address: '123 Fashion Street', city: 'Delhi', state: 'Delhi', zip: '110001', phone: '+91-9988776655' }),
      totalAmount: featuredProducts[0].price * 50 + featuredProducts[1].price * 30,
      items: { create: [
        { productId: featuredProducts[0].id, productName: featuredProducts[0].name, quantity: 50, price: featuredProducts[0].price },
        { productId: featuredProducts[1].id, productName: featuredProducts[1].name, quantity: 30, price: featuredProducts[1].price },
      ]},
    },
  });

  await db.order.create({
    data: {
      orderNumber: 'ORD-2026-002', userId: buyer1.id, status: 'preparing',
      shippingInfo: JSON.stringify({ name: 'Rahul Sharma', address: '123 Fashion Street', city: 'Delhi', state: 'Delhi', zip: '110001', phone: '+91-9988776655' }),
      totalAmount: featuredProducts[2].price * 100,
      items: { create: [
        { productId: featuredProducts[2].id, productName: featuredProducts[2].name, quantity: 100, price: featuredProducts[2].price },
      ]},
    },
  });

  await db.order.create({
    data: {
      orderNumber: 'ORD-2026-003', userId: buyer1.id, status: 'pending',
      shippingInfo: JSON.stringify({ name: 'Rahul Sharma', address: '123 Fashion Street', city: 'Delhi', state: 'Delhi', zip: '110001', phone: '+91-9988776655' }),
      totalAmount: featuredProducts[3].price * 20,
      items: { create: [
        { productId: featuredProducts[3].id, productName: featuredProducts[3].name, quantity: 20, price: featuredProducts[3].price },
      ]},
    },
  });

  // Cart items
  await db.cartItem.create({ data: { userId: buyer1.id, productId: featuredProducts[4].id, quantity: 25 } });
  await db.cartItem.create({ data: { userId: buyer1.id, productId: featuredProducts[5].id, quantity: 40 } });

  console.log('Seed completed successfully!');
  console.log('Buyer login: buyer@example.com / buyer123');
  console.log('Supplier logins: premium@fabrics.com / supplier123, weavecraft@fabrics.com / supplier123');
}

main().catch(console.error).finally(() => db.$disconnect());
