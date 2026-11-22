import "server-only";

import { Op, Sequelize } from "sequelize";
import { Category, Product } from "@/models";

export async function getActiveCategories() {
  const categories = await Category.findAll({
    where: { is_active: true },
    order: [["display_order", "ASC"], ["name", "ASC"]],
  });

  const counts = await Product.findAll({
    attributes: [
      "category_id",
      [Sequelize.fn("COUNT", Sequelize.col("id")), "count"],
    ],
    where: { status: "active" },
    group: ["category_id"],
    raw: true,
  });
  const countMap = new Map(counts.map((c) => [Number(c.category_id), Number((c as unknown as { count: number }).count)]));

  return {
    roots: categories.filter((c) => !c.parent_id),
    all: categories,
    countMap,
  };
}

export async function getAllCategoriesAdmin() {
  return Category.findAll({
    order: [["display_order", "ASC"], ["name", "ASC"]],
    include: [{ model: Category, as: "parent", attributes: ["id", "name"] }],
  });
}

export async function getCategoryBySlug(slug: string) {
  return Category.findOne({
    where: { slug, is_active: true },
    include: [{ model: Category, as: "children", where: { is_active: true }, required: false }],
  });
}

export async function getCategoryTreeOptions(excludeId?: number) {
  const categories = await Category.findAll({
    where: { is_active: true, ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}) },
    order: [["name", "ASC"]],
    attributes: ["id", "name", "parent_id"],
    raw: true,
  });
  return categories;
}
