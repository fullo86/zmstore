import "server-only";

import { Op, Sequelize, WhereOptions, Includeable } from "sequelize";
import {
  Product, Category, Brand, ProductImage, ProductVariant, Review, User,
  ProductAttributeValue, ProductAttribute,
} from "@/models";

export interface ProductListParams {
  page?: number;
  perPage?: number;
  category?: string;
  brands?: string[];
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "popular" | "rating" | "name";
  featured?: boolean;
  inStock?: boolean;
}

const listInclude: Includeable[] = [
  { model: Category, as: "category", attributes: ["id", "name", "slug"] },
  { model: Brand, as: "brand", attributes: ["id", "name", "slug"] },
  { model: ProductImage, as: "images", attributes: ["id", "url", "alt", "is_primary"], separate: true, order: [["sort_order", "ASC"]] },
];

export async function listProducts(params: ProductListParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 12));

  const and: WhereOptions[] = [{ status: "active" }];

  if (params.category) {
    const category = await Category.findOne({ where: { slug: params.category, is_active: true } });
    if (!category) return { rows: [], count: 0, page, perPage, totalPages: 0 };
    const children = await Category.findAll({ where: { parent_id: category.id }, attributes: ["id"], raw: true });
    const ids = [category.id, ...children.map((c) => c.id)];
    and.push({ category_id: { [Op.in]: ids } });
  }

  if (params.brands?.length) {
    const brands = await Brand.findAll({ where: { slug: { [Op.in]: params.brands } }, attributes: ["id"], raw: true });
    and.push({ brand_id: { [Op.in]: brands.map((b) => b.id) } });
  }

  if (params.sizes?.length || params.colors?.length) {
    const variantWhere: WhereOptions[] = [];
    if (params.sizes?.length) variantWhere.push({ size: { [Op.in]: params.sizes } });
    if (params.colors?.length) variantWhere.push({ color: { [Op.in]: params.colors } });
    const variants = await ProductVariant.findAll({
      where: { [Op.and]: variantWhere, is_active: true },
      attributes: ["product_id"],
      group: ["product_id"],
      raw: true,
    });
    and.push({ id: { [Op.in]: variants.map((v) => Number(v.product_id)) } });
  }

  if (params.search) {
    const q = `%${params.search.trim()}%`;
    and.push({
      [Op.or]: [
        { name: { [Op.like]: q } },
        { sku: { [Op.like]: q } },
        { short_description: { [Op.like]: q } },
      ],
    } as WhereOptions);
  }

  const priceExpr = Sequelize.fn("COALESCE", Sequelize.col("Product.sale_price"), Sequelize.col("Product.price"));
  if (params.minPrice != null) and.push(Sequelize.where(priceExpr, { [Op.gte]: params.minPrice }) as never);
  if (params.maxPrice != null) and.push(Sequelize.where(priceExpr, { [Op.lte]: params.maxPrice }) as never);

  if (params.featured) and.push({ is_featured: true });
  if (params.inStock) and.push({ stock: { [Op.gt]: 0 } });

  let order: [string, "ASC" | "DESC"][] = [["created_at", "DESC"]];
  switch (params.sort) {
    case "price-asc": order = [["sale_price", "ASC"]]; break;
    case "price-desc": order = [["price", "DESC"]]; break;
    case "popular": order = [["sold_count", "DESC"]]; break;
    case "rating": order = [["rating_avg", "DESC"]]; break;
    case "name": order = [["name", "ASC"]]; break;
    case "newest":
    default: order = [["created_at", "DESC"]]; break;
  }

  const { rows, count } = await Product.findAndCountAll({
    where: { [Op.and]: and },
    include: listInclude,
    order,
    limit: perPage,
    offset: (page - 1) * perPage,
    distinct: true,
  });

  return { rows, count, page, perPage, totalPages: Math.ceil(count / perPage) };
}

export async function getProductBySlug(slug: string) {
  return Product.findOne({
    where: { slug, status: "active" },
    include: [
      { model: Category, as: "category" },
      { model: Brand, as: "brand" },
      { model: ProductImage, as: "images", separate: true, order: [["sort_order", "ASC"]] },
      { model: ProductVariant, as: "variants", separate: true, where: { is_active: true }, required: false, order: [["id", "ASC"]] },
      { model: ProductAttributeValue, as: "attributeValues", include: [{ model: ProductAttribute, as: "attribute" }] },
    ],
  });
}

export async function getRelatedProducts(product: Product, limit = 4) {
  return Product.findAll({
    where: {
      status: "active",
      id: { [Op.ne]: product.id },
      ...(product.category_id ? { category_id: product.category_id } : {}),
    },
    include: listInclude,
    order: [["sold_count", "DESC"]],
    limit,
  });
}

export async function getFeaturedProducts(limit = 8) {
  return Product.findAll({
    where: { status: "active", is_featured: true, stock: { [Op.gt]: 0 } },
    include: listInclude,
    order: [["created_at", "DESC"]],
    limit,
  });
}

export async function getNewArrivals(limit = 8) {
  return Product.findAll({
    where: { status: "active" },
    include: listInclude,
    order: [["created_at", "DESC"]],
    limit,
  });
}

export async function getBestSellers(limit = 8) {
  return Product.findAll({
    where: { status: "active" },
    include: listInclude,
    order: [["sold_count", "DESC"]],
    limit,
  });
}

export async function getSaleProducts(limit = 4) {
  return Product.findAll({
    where: { status: "active", sale_price: { [Op.ne]: null } },
    include: listInclude,
    order: [["sold_count", "DESC"]],
    limit,
  });
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  return Product.findAll({
    where: { id: { [Op.in]: ids } },
    include: listInclude,
  });
}

export async function searchProducts(query: string, limit = 6) {
  const q = query.trim();
  if (q.length < 2) return [];
  return Product.findAll({
    where: {
      status: "active",
      [Op.or]: [
        { name: { [Op.like]: `%${q}%` } },
        { sku: { [Op.like]: `%${q}%` } },
      ],
    },
    include: [{ model: ProductImage, as: "images", attributes: ["url", "is_primary"], separate: true, limit: 1 }],
    limit,
    order: [["sold_count", "DESC"]],
  });
}

export interface CatalogFilters {
  brands: { name: string; slug: string; count: number }[];
  sizes: string[];
  colors: { name: string; hex: string | null }[];
  priceRange: { min: number; max: number };
}

export async function getCatalogFilters(categorySlug?: string): Promise<CatalogFilters> {
  const category = categorySlug
    ? await Category.findOne({ where: { slug: categorySlug }, attributes: ["id"], raw: true })
    : null;
  const productWhere: WhereOptions = {
    status: "active",
    ...(category ? { category_id: category.id } : {}),
  };

  const [brandRows, brandCountRows, sizeRows, colorRows, priceRow] = await Promise.all([
    Brand.findAll({
      where: { is_active: true },
      attributes: ["id", "name", "slug"],
      order: [["name", "ASC"]],
      raw: true,
    }),
    Product.findAll({
      attributes: ["brand_id", [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]],
      where: { status: "active" },
      group: ["brand_id"],
      raw: true,
    }),
    ProductVariant.findAll({
      attributes: ["size"],
      where: { is_active: true, size: { [Op.ne]: null } },
      group: ["size"],
      order: [["size", "ASC"]],
      raw: true,
    }),
    ProductVariant.findAll({
      attributes: ["color", "color_hex"],
      where: { is_active: true, color: { [Op.ne]: null } },
      group: ["color", "color_hex"],
      order: [["color", "ASC"]],
      raw: true,
    }),
    Product.findOne({
      where: productWhere,
      attributes: [
        [Sequelize.fn("MIN", Sequelize.fn("COALESCE", Sequelize.col("sale_price"), Sequelize.col("price"))), "min"],
        [Sequelize.fn("MAX", Sequelize.fn("COALESCE", Sequelize.col("sale_price"), Sequelize.col("price"))), "max"],
      ],
      raw: true,
    }),
  ]);

  const brandCountMap = new Map(
    brandCountRows.map((row) => [
      Number(row.brand_id),
      Number((row as unknown as { count: number }).count ?? 0),
    ]),
  );

  return {
    brands: brandRows.map((b) => ({ name: b.name, slug: b.slug, count: brandCountMap.get(Number(b.id)) ?? 0 })),
    sizes: sizeRows.map((s) => s.size).filter((s): s is string => Boolean(s)),
    colors: colorRows.filter((c) => c.color).map((c) => ({ name: c.color as string, hex: c.color_hex })),
    priceRange: {
      min: Math.floor(Number((priceRow as unknown as { min?: number })?.min ?? 0)),
      max: Math.ceil(Number((priceRow as unknown as { max?: number })?.max ?? 1_000_000)),
    },
  };
}

export async function getProductReviews(productId: number) {
  return Review.findAll({
    where: { product_id: productId, status: "approved" },
    include: [{ model: User, as: "user", attributes: ["id", "name", "avatar"] }],
    order: [["created_at", "DESC"]],
    limit: 30,
  });
}

export async function getProductForAdmin(id: number) {
  return Product.findByPk(id, {
    include: [
      { model: ProductImage, as: "images", separate: true, order: [["sort_order", "ASC"]] },
      { model: ProductVariant, as: "variants", separate: true, order: [["id", "ASC"]] },
      { model: Category, as: "category" },
      { model: Brand, as: "brand" },
    ],
  });
}

export async function recalculateProductRating(productId: number) {
  const result = await Review.findOne({
    where: { product_id: productId, status: "approved" },
    attributes: [
      [Sequelize.fn("AVG", Sequelize.col("rating")), "avg"],
      [Sequelize.fn("COUNT", Sequelize.col("id")), "count"],
    ],
    raw: true,
  }) as unknown as { avg: number | null; count: number } | null;

  await Product.update(
    {
      rating_avg: result?.avg ? Math.round(Number(result.avg) * 100) / 100 : 0,
      review_count: Number(result?.count ?? 0),
    },
    { where: { id: productId } },
  );
}
