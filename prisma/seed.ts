import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Haire Trading PLC Database Seed ---');

  // 1. Seed or Update Default Admin User
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@hairetrading.com';
  const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ChangeMeInAdmin2026!';
  const passwordHash = await bcrypt.hash(defaultPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      name: 'Haire Trading Admin',
      role: 'ADMIN',
    },
    create: {
      email: adminEmail,
      name: 'Haire Trading Admin',
      passwordHash,
      role: 'ADMIN',
    },
  });
  console.log(`✓ Admin user configured: ${admin.email}`);

  // 2. Seed Default Site Settings
  await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      companyName: 'Haire Trading PLC',
      tagline: 'Reliable Food Ingredients for Ethiopia’s Commercial Bakeries & Manufacturers',
      heroHeadline: 'Premium Food Ingredients for Ethiopia’s Commercial Bakeries & Food Producers',
      heroSubheadline: 'Supplying verified Baking Soda, Baking Powder, Yeast, and Corn Starch with dependable batch consistency, high purity standards, and dedicated commercial support.',
      aboutExcerpt: 'Haire Trading PLC is an established food-ingredient manufacturer and supplier serving commercial bakeries, food processors, and wholesale distributors across Ethiopia.',
      qualityPhilosophy: 'Every ingredient batch is handled under rigorous hygiene and packaging protocols. We prioritize verified batch purity, reliable active leavening performance, and moisture-sealed packaging to protect ingredient integrity across Ethiopian climates.',
      phone: '+251 (0) 911 000 000 [Company to confirm]',
      email: 'inquiries@hairetrading.com [Company to confirm]',
      address: 'Addis Ababa, Ethiopia [Exact Facility Location to be confirmed]',
      businessHours: 'Monday – Friday: 8:30 AM – 5:30 PM (EAT) | Saturday: 8:30 AM – 1:00 PM',
      serviceAreas: 'Addis Ababa, Oromia, and national distribution corridors across Ethiopia',
      officialNotice: null,
      showWhyWorkWithUs: false, // Section 2 & 6: Hidden until verified claims are confirmed
      showQualitySection: true,
      showLeadership: false,
    },
  });
  console.log('✓ Site settings initialized');

  // 3. Seed Product Categories
  const catLeavening = await prisma.productCategory.upsert({
    where: { slug: 'leavening-agents' },
    update: { name: 'Leavening & Raising Agents' },
    create: {
      name: 'Leavening & Raising Agents',
      slug: 'leavening-agents',
      description: 'Essential leavening ingredients engineered for consistent aeration and rise in commercial baking.',
      displayOrder: 1,
    },
  });

  const catStarches = await prisma.productCategory.upsert({
    where: { slug: 'starches-thickeners' },
    update: { name: 'Starches & Binders' },
    create: {
      name: 'Starches & Binders',
      slug: 'starches-thickeners',
      description: 'High-purity starches for moisture control, texture optimization, and binding in food production.',
      displayOrder: 2,
    },
  });
  console.log('✓ Product categories initialized');

  // 4. Seed Products & Confirmed Packaging Options

  // Product 1: Baking Powder (With confirmed 100g plastic bag & carton packaging)
  const bakingPowder = await prisma.product.upsert({
    where: { slug: 'baking-powder' },
    update: {
      name: 'Baking Powder',
      shortDescription: 'Double-acting balanced leavening powder formulated for steady batter rise and uniform crumb texture in commercial and retail baking.',
      fullDescription: 'Haire Trading PLC Baking Powder is a dependable leavening formulation designed to deliver controlled, double-action gas release. The first reaction initiates upon batter hydration during mixing, while the secondary reaction activates under oven heat, ensuring excellent volume, golden crust browning, and fine cell distribution across breads, cakes, biscuits, and pastries.\n\nFormulated with food-grade leavening acids and high-purity sodium bicarbonate, it eliminates harsh chemical aftertastes and provides commercial bakers with predictable bench tolerance.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 1,
      seoTitle: 'Baking Powder — 100g Plastic Bag & Carton Packaging | Haire Trading PLC',
      seoDescription: 'High-performance commercial and retail Baking Powder available in 100 g moisture-barrier plastic bags and bulk carton packaging from Haire Trading PLC in Ethiopia.',
      packagingFormatsSummary: 'Available in 100 g plastic pouch packaging and bulk transport carton packaging.',
      features: JSON.stringify([
        'Double-acting gas release for superior oven spring',
        'Fine, free-flowing powder with anti-caking properties',
        'Neutral clean taste without alkaline bitterness',
        'Moisture-sealed packaging preserving active shelf life',
        'Suitable for commercial bakeries, pastry shops, and retail distribution'
      ]),
      specifications: JSON.stringify({
        'Product Grade': 'Food Grade / Commercial Baking Grade',
        'Appearance': 'Fine white free-flowing powder',
        'Confirmed Packaging': '100 g plastic bag & outer carton formats',
        'Available Quantities': 'Contact sales for bulk carton specifications'
      }),
      storageInstructions: 'Store in a cool, dry place away from direct sunlight and humidity. Keep sealed when not in use to preserve active leavening power.',
    },
    create: {
      name: 'Baking Powder',
      slug: 'baking-powder',
      shortDescription: 'Double-acting balanced leavening powder formulated for steady batter rise and uniform crumb texture in commercial and retail baking.',
      fullDescription: 'Haire Trading PLC Baking Powder is a dependable leavening formulation designed to deliver controlled, double-action gas release. The first reaction initiates upon batter hydration during mixing, while the secondary reaction activates under oven heat, ensuring excellent volume, golden crust browning, and fine cell distribution across breads, cakes, biscuits, and pastries.\n\nFormulated with food-grade leavening acids and high-purity sodium bicarbonate, it eliminates harsh chemical aftertastes and provides commercial bakers with predictable bench tolerance.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 1,
      seoTitle: 'Baking Powder — 100g Plastic Bag & Carton Packaging | Haire Trading PLC',
      seoDescription: 'High-performance commercial and retail Baking Powder available in 100 g moisture-barrier plastic bags and bulk carton packaging from Haire Trading PLC in Ethiopia.',
      packagingFormatsSummary: 'Available in 100 g plastic pouch packaging and bulk transport carton packaging.',
      features: JSON.stringify([
        'Double-acting gas release for superior oven spring',
        'Fine, free-flowing powder with anti-caking properties',
        'Neutral clean taste without alkaline bitterness',
        'Moisture-sealed packaging preserving active shelf life',
        'Suitable for commercial bakeries, pastry shops, and retail distribution'
      ]),
      specifications: JSON.stringify({
        'Product Grade': 'Food Grade / Commercial Baking Grade',
        'Appearance': 'Fine white free-flowing powder',
        'Confirmed Packaging': '100 g plastic bag & outer carton formats',
        'Available Quantities': 'Contact sales for bulk carton specifications'
      }),
      storageInstructions: 'Store in a cool, dry place away from direct sunlight and humidity. Keep sealed when not in use to preserve active leavening power.',
    },
  });

  // Packaging for Baking Powder (Strict adherence to Section 2: 100g plastic packaging and carton packaging)
  await prisma.packagingOption.deleteMany({ where: { productId: bakingPowder.id } });
  await prisma.packagingOption.createMany({
    data: [
      {
        productId: bakingPowder.id,
        formatName: 'Plastic Packaging (Pouch)',
        size: '100 g',
        netWeight: '100 g net',
        description: 'Confirmed retail unit format in heat-sealed moisture-barrier plastic packaging.',
        isAvailable: true,
        displayOrder: 1,
      },
      {
        productId: bakingPowder.id,
        formatName: 'Carton Packaging',
        size: 'Commercial Carton',
        description: 'Confirmed outer carton shipping format for wholesale distributors, bakeries, and retail stocking.',
        isAvailable: true,
        displayOrder: 2,
      },
    ],
  });

  // Images for Baking Powder
  await prisma.productImage.deleteMany({ where: { productId: bakingPowder.id } });
  await prisma.productImage.createMany({
    data: [
      {
        productId: bakingPowder.id,
        url: '/images/products/baking-powder-pouch.svg',
        altText: 'Haire Trading PLC Baking Powder 100g Plastic Pouch Packaging',
        isPrimary: true,
        displayOrder: 1,
      },
      {
        productId: bakingPowder.id,
        url: '/images/products/baking-powder-carton.svg',
        altText: 'Haire Trading PLC Baking Powder Wholesale Carton Packaging Format',
        isPrimary: false,
        displayOrder: 2,
      },
    ],
  });

  // Product 2: Baking Soda
  const bakingSoda = await prisma.product.upsert({
    where: { slug: 'baking-soda' },
    update: {
      name: 'Baking Soda',
      shortDescription: 'High-purity food-grade Sodium Bicarbonate for rapid leavening, dough conditioning, and culinary pH buffering.',
      fullDescription: 'Haire Trading PLC Baking Soda (Sodium Bicarbonate) provides pure, instant aeration when combined with acidic baking components such as buttermilk, citrus, cacao, or sour starters. Beyond artisanal and commercial breadmaking, it serves as an indispensable ingredient in confectionery, biscuit crispness enhancement, and commercial kitchen food preparation.\n\nSourced and packed under rigorous moisture-sealed conditions to prevent premature clumping and guarantee full reactive strength.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 2,
      seoTitle: 'Food Grade Baking Soda | Haire Trading PLC Ethiopia',
      seoDescription: 'Premium food-grade Sodium Bicarbonate (Baking Soda) for commercial bakeries, food producers, and wholesalers across Ethiopia.',
      packagingFormatsSummary: 'Packaging formats and sizes configurable based on wholesale and retail distributor requirements.',
      features: JSON.stringify([
        'High-purity food grade formulation',
        'Immediate carbon dioxide release in acidic recipes',
        'Ensures crisp texture in biscuits, wafers, and cookies',
        'Uniform granulation for quick, homogeneous dissolution'
      ]),
      specifications: JSON.stringify({
        'Chemical Identity': 'Sodium Bicarbonate (NaHCO₃)',
        'Grade': 'Food Grade',
        'Appearance': 'Crystalline white odorless powder',
        'Packaging Formats': 'Available upon inquiry (configurable via admin)'
      }),
      storageInstructions: 'Store in dry conditions below 30°C. Protect from dampness and strong odor sources.',
    },
    create: {
      name: 'Baking Soda',
      slug: 'baking-soda',
      shortDescription: 'High-purity food-grade Sodium Bicarbonate for rapid leavening, dough conditioning, and culinary pH buffering.',
      fullDescription: 'Haire Trading PLC Baking Soda (Sodium Bicarbonate) provides pure, instant aeration when combined with acidic baking components such as buttermilk, citrus, cacao, or sour starters. Beyond artisanal and commercial breadmaking, it serves as an indispensable ingredient in confectionery, biscuit crispness enhancement, and commercial kitchen food preparation.\n\nSourced and packed under rigorous moisture-sealed conditions to prevent premature clumping and guarantee full reactive strength.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 2,
      seoTitle: 'Food Grade Baking Soda | Haire Trading PLC Ethiopia',
      seoDescription: 'Premium food-grade Sodium Bicarbonate (Baking Soda) for commercial bakeries, food producers, and wholesalers across Ethiopia.',
      packagingFormatsSummary: 'Packaging formats and sizes configurable based on wholesale and retail distributor requirements.',
      features: JSON.stringify([
        'High-purity food grade formulation',
        'Immediate carbon dioxide release in acidic recipes',
        'Ensures crisp texture in biscuits, wafers, and cookies',
        'Uniform granulation for quick, homogeneous dissolution'
      ]),
      specifications: JSON.stringify({
        'Chemical Identity': 'Sodium Bicarbonate (NaHCO₃)',
        'Grade': 'Food Grade',
        'Appearance': 'Crystalline white odorless powder',
        'Packaging Formats': 'Available upon inquiry (configurable via admin)'
      }),
      storageInstructions: 'Store in dry conditions below 30°C. Protect from dampness and strong odor sources.',
    },
  });

  await prisma.packagingOption.deleteMany({ where: { productId: bakingSoda.id } });
  await prisma.packagingOption.createMany({
    data: [
      {
        productId: bakingSoda.id,
        formatName: 'Commercial Wholesale Format',
        size: 'Custom Pack Size [To be confirmed by company]',
        description: 'Standard distribution format for commercial bakeries and packaging facilities.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
  });

  await prisma.productImage.deleteMany({ where: { productId: bakingSoda.id } });
  await prisma.productImage.create({
    data: {
      productId: bakingSoda.id,
      url: '/images/products/baking-soda.svg',
      altText: 'Haire Trading PLC Food Grade Baking Soda (Sodium Bicarbonate)',
      isPrimary: true,
      displayOrder: 1,
    },
  });

  // Product 3: Yeast
  const yeast = await prisma.product.upsert({
    where: { slug: 'yeast' },
    update: {
      name: 'Yeast',
      shortDescription: 'High-activity baker’s yeast engineered for robust dough fermentation, excellent gas retention, and rich bread aroma.',
      fullDescription: 'Haire Trading PLC Yeast delivers powerful, reliable fermentation for artisanal bakeries, sandwich loaf factories, traditional bread producers, and pizza dough makers. Engineered to thrive in Ethiopian flour varieties, it offers rapid gas generation, high proofing tolerance, and uniform loaf expansion without off-odors.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 3,
      seoTitle: 'Baker’s Yeast — High Activity Fermentation | Haire Trading PLC',
      seoDescription: 'High-activity commercial baker’s yeast for bakeries, bread manufacturers, and distributors throughout Ethiopia.',
      packagingFormatsSummary: 'Available in vacuum-sealed moisture-barrier packaging to preserve active live yeast cell vitality.',
      features: JSON.stringify([
        'Rapid fermentation initiation and strong gas production',
        'Enhanced proofing stability across broad temperature ranges',
        'Contributes to appealing crumb structure and authentic baked aroma',
        'High viability preserved via protective packaging'
      ]),
      specifications: JSON.stringify({
        'Product Type': 'Active Dry / Instant Baker’s Yeast',
        'Appearance': 'Fine uniform tan-colored granules',
        'Fermentation Activity': 'High gas production rate',
        'Packaging Formats': 'Vacuum-sealed packaging [Sizes to be confirmed by company]'
      }),
      storageInstructions: 'Store in a cool, well-ventilated, dry place. Reseal immediately or refrigerate once opened.',
    },
    create: {
      name: 'Yeast',
      slug: 'yeast',
      shortDescription: 'High-activity baker’s yeast engineered for robust dough fermentation, excellent gas retention, and rich bread aroma.',
      fullDescription: 'Haire Trading PLC Yeast delivers powerful, reliable fermentation for artisanal bakeries, sandwich loaf factories, traditional bread producers, and pizza dough makers. Engineered to thrive in Ethiopian flour varieties, it offers rapid gas generation, high proofing tolerance, and uniform loaf expansion without off-odors.',
      categoryId: catLeavening.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 3,
      seoTitle: 'Baker’s Yeast — High Activity Fermentation | Haire Trading PLC',
      seoDescription: 'High-activity commercial baker’s yeast for bakeries, bread manufacturers, and distributors throughout Ethiopia.',
      packagingFormatsSummary: 'Available in vacuum-sealed moisture-barrier packaging to preserve active live yeast cell vitality.',
      features: JSON.stringify([
        'Rapid fermentation initiation and strong gas production',
        'Enhanced proofing stability across broad temperature ranges',
        'Contributes to appealing crumb structure and authentic baked aroma',
        'High viability preserved via protective packaging'
      ]),
      specifications: JSON.stringify({
        'Product Type': 'Active Dry / Instant Baker’s Yeast',
        'Appearance': 'Fine uniform tan-colored granules',
        'Fermentation Activity': 'High gas production rate',
        'Packaging Formats': 'Vacuum-sealed packaging [Sizes to be confirmed by company]'
      }),
      storageInstructions: 'Store in a cool, well-ventilated, dry place. Reseal immediately or refrigerate once opened.',
    },
  });

  await prisma.packagingOption.deleteMany({ where: { productId: yeast.id } });
  await prisma.packagingOption.createMany({
    data: [
      {
        productId: yeast.id,
        formatName: 'Vacuum Sealed Pack',
        size: 'Commercial Format [To be confirmed by company]',
        description: 'Moisture and oxygen barrier packaging ensuring prolonged viability.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
  });

  await prisma.productImage.deleteMany({ where: { productId: yeast.id } });
  await prisma.productImage.create({
    data: {
      productId: yeast.id,
      url: '/images/products/yeast.svg',
      altText: 'Haire Trading PLC High Activity Baker’s Yeast Vacuum Brick Pack',
      isPrimary: true,
      displayOrder: 1,
    },
  });

  // Product 4: Corn Starch
  const cornStarch = await prisma.product.upsert({
    where: { slug: 'corn-starch' },
    update: {
      name: 'Corn Starch',
      shortDescription: 'Refined food-grade maize starch for exceptional thickening, clear sheen, texture stabilization, and moisture management.',
      fullDescription: 'Haire Trading PLC Corn Starch is a refined carbohydrate polymer extracted from premium maize kernels. In culinary and commercial bakery manufacturing, it serves as a high-clarity thickening agent for fruit fillings, custards, sauces, and soups, as well as a crumb tenderizer when blended into high-ratio cake flours.\n\nIts clean flavor profile ensures zero flavor masking, while its smooth gelatinization curves provide industrial food processors with consistent viscosity control.',
      categoryId: catStarches.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 4,
      seoTitle: 'Refined Food Grade Corn Starch | Haire Trading PLC',
      seoDescription: 'Food-grade Corn Starch for commercial bakeries, food processors, confectioners, and wholesalers in Ethiopia.',
      packagingFormatsSummary: 'Supplied in protective moisture-resistant packaging formats.',
      features: JSON.stringify([
        'Clean neutral taste that does not mask subtle flavor notes',
        'Superior clarity and smooth gloss in cooked fillings',
        'Tenderizes crumb structure in cakes, biscuits, and confectionery',
        'Reliable gelatinization temperature and viscosity stability'
      ]),
      specifications: JSON.stringify({
        'Source': 'Refined Non-GMO Maize / Corn',
        'Grade': 'Food Grade / Starch Powder',
        'Appearance': 'Ultra-fine bright white powder',
        'Moisture Content': 'Standard commercial specifications'
      }),
      storageInstructions: 'Store off the floor in dry, odor-free warehouse conditions. Keep sealed to prevent airborne humidity absorption.',
    },
    create: {
      name: 'Corn Starch',
      slug: 'corn-starch',
      shortDescription: 'Refined food-grade maize starch for exceptional thickening, clear sheen, texture stabilization, and moisture management.',
      fullDescription: 'Haire Trading PLC Corn Starch is a refined carbohydrate polymer extracted from premium maize kernels. In culinary and commercial bakery manufacturing, it serves as a high-clarity thickening agent for fruit fillings, custards, sauces, and soups, as well as a crumb tenderizer when blended into high-ratio cake flours.\n\nIts clean flavor profile ensures zero flavor masking, while its smooth gelatinization curves provide industrial food processors with consistent viscosity control.',
      categoryId: catStarches.id,
      isPublished: true,
      isFeatured: true,
      displayOrder: 4,
      seoTitle: 'Refined Food Grade Corn Starch | Haire Trading PLC',
      seoDescription: 'Food-grade Corn Starch for commercial bakeries, food processors, confectioners, and wholesalers in Ethiopia.',
      packagingFormatsSummary: 'Supplied in protective moisture-resistant packaging formats.',
      features: JSON.stringify([
        'Clean neutral taste that does not mask subtle flavor notes',
        'Superior clarity and smooth gloss in cooked fillings',
        'Tenderizes crumb structure in cakes, biscuits, and confectionery',
        'Reliable gelatinization temperature and viscosity stability'
      ]),
      specifications: JSON.stringify({
        'Source': 'Refined Non-GMO Maize / Corn',
        'Grade': 'Food Grade / Starch Powder',
        'Appearance': 'Ultra-fine bright white powder',
        'Moisture Content': 'Standard commercial specifications'
      }),
      storageInstructions: 'Store off the floor in dry, odor-free warehouse conditions. Keep sealed to prevent airborne humidity absorption.',
    },
  });

  await prisma.packagingOption.deleteMany({ where: { productId: cornStarch.id } });
  await prisma.packagingOption.createMany({
    data: [
      {
        productId: cornStarch.id,
        formatName: 'Commercial Bag / Sack',
        size: 'Commercial Format [To be confirmed by company]',
        description: 'Multi-ply lined protective sack designed for commercial handling and storage.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
  });

  await prisma.productImage.deleteMany({ where: { productId: cornStarch.id } });
  await prisma.productImage.create({
    data: {
      productId: cornStarch.id,
      url: '/images/products/corn-starch.svg',
      altText: 'Haire Trading PLC Refined Food Grade Corn Starch Commercial Sack',
      isPrimary: true,
      displayOrder: 1,
    },
  });

  console.log('✓ All 4 core products & confirmed packaging formats seeded');

  // 5. Seed Initial Sample Inquiries (so admin dashboard shows real records)
  const existingInquiries = await prisma.inquiry.count();
  if (existingInquiries === 0) {
    const sampleInquiry1 = await prisma.inquiry.create({
      data: {
        fullName: 'Dawit Mengistu',
        company: 'Addis Sunrise Bakery & Confectionery',
        email: 'procurement@addissunrise.com',
        phone: '+251 91 123 4567',
        inquiryType: 'WHOLESALE_ORDER',
        productId: bakingPowder.id,
        productName: 'Baking Powder',
        message: 'We operate 4 commercial bakery branches across Addis Ababa. We are requesting price tiers and delivery schedules for 50 cartons of 100g Baking Powder pouches per month.',
        status: 'NEW',
        privacyConsent: true,
      },
    });

    await prisma.inquiryNote.create({
      data: {
        inquiryId: sampleInquiry1.id,
        authorName: 'System Auditor',
        content: 'Initial wholesale inquiry received. Standard B2B pricing schedule pending quotation review.',
      },
    });

    await prisma.inquiry.create({
      data: {
        fullName: 'Helen Tadesse',
        company: 'Sheger Pastry & Cafe',
        email: 'helen@shegerpastry.et',
        phone: '+251 92 987 6543',
        inquiryType: 'PRODUCT_INFORMATION',
        productId: yeast.id,
        productName: 'Yeast',
        message: 'Inquiring about technical proofing tolerance of your baker’s yeast under high altitude dough resting conditions in Addis Ababa.',
        status: 'IN_PROGRESS',
        privacyConsent: true,
      },
    });
    console.log('✓ Sample commercial inquiries initialized');
  }

  // 6. Audit log entry
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      userName: admin.name,
      action: 'SYSTEM_SEED_INITIALIZED',
      entityType: 'SYSTEM',
      entityId: 'SYSTEM',
      details: 'Initial system seed completed with 4 core products (Baking Powder confirmed in 100g plastic & carton).',
      ipAddress: '127.0.0.1',
    },
  });

  console.log('--- Database Seed Successfully Completed ---');
}

main()
  .catch((e) => {
    console.error('Seed Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

