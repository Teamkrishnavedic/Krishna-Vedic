import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { getRouteParam } from '../lib/route-params';

const router = Router();

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  parentId: true,
  sortOrder: true,
  children: {
    select: { id: true, name: true, slug: true, imageUrl: true, sortOrder: true },
    orderBy: { sortOrder: 'asc' as const },
  },
  products: {
    where: {
      status: 'PUBLISHED',
      images: { some: {} },
    },
    take: 1,
    orderBy: [{ isFeatured: 'desc' as const }, { createdAt: 'desc' as const }],
    select: {
      images: {
        take: 1,
        orderBy: { sortOrder: 'asc' as const },
        select: { url: true },
      },
    },
  },
  _count: {
    select: {
      products: {
        where: { status: 'PUBLISHED' },
      },
    },
  },
};

function enrichCategoryImage(cat: any) {
  const realProductImg = cat.products?.[0]?.images?.[0]?.url || null;
  const currentImg = typeof cat.imageUrl === 'string' ? cat.imageUrl.trim() : '';
  const isStockPlaceholder = !currentImg || currentImg.includes('images.unsplash.com');

  const { products: _unused, ...rest } = cat;
  return {
    ...rest,
    imageUrl: isStockPlaceholder && realProductImg ? realProductImg : currentImg || realProductImg || null,
    previewImageUrl: realProductImg,
  };
}

// GET /api/categories
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const categories = await prisma.category.findMany({
      where: { parentId: null },
      select: categorySelect,
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ categories: categories.map(enrichCategoryImage) });
  } catch (err) {
    next(err);
  }
});

const CATEGORY_ALIASES: Record<string, string> = {
  'oil': 'cold-pressed-oils',
  'oils': 'cold-pressed-oils',
  'edible-oils': 'cold-pressed-oils',
  'masala': 'spices-masalas',
  'masalas': 'spices-masalas',
  'masala-blends': 'spices-masalas',
  'spices': 'spices-masalas',
  'ghee-honey': 'ghee-honey-other-products',
  'flour': 'flour-atta',
  'atta': 'flour-atta',
  'grains': 'whole-grains-cereals',
  'oil-cakes': 'oil-cakes-khal',
};

// GET /api/categories/:slug
router.get('/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const slugParam = getRouteParam(req.params.slug, 'slug');
    const raw = slugParam.toLowerCase().trim();
    const targetSlug = CATEGORY_ALIASES[raw] || raw;

    const category = await prisma.category.findFirst({
      where: {
        OR: [
          { slug: targetSlug },
          { slug: raw },
          { id: slugParam },
        ],
      },
      select: categorySelect,
    });
    if (!category) throw new AppError(404, 'Category not found');
    res.json({ category: enrichCategoryImage(category) });
  } catch (err) {
    next(err);
  }
});

export default router;
