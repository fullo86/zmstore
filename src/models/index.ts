import { sequelize } from "@/lib/database";
import { initRole, Role } from "./Role";
import { initPermission, Permission } from "./Permission";
import { initRolePermission, RolePermission } from "./RolePermission";
import { initUser, User } from "./User";
import { initUserAddress, UserAddress } from "./UserAddress";
import { initCategory, Category } from "./Category";
import { initBrand, Brand } from "./Brand";
import { initProduct, Product } from "./Product";
import { initProductImage, ProductImage } from "./ProductImage";
import { initProductVariant, ProductVariant } from "./ProductVariant";
import { initProductAttribute, ProductAttribute } from "./ProductAttribute";
import { initProductAttributeValue, ProductAttributeValue } from "./ProductAttributeValue";
import { initCart, Cart } from "./Cart";
import { initCartItem, CartItem } from "./CartItem";
import { initWishlist, Wishlist } from "./Wishlist";
import { initWishlistItem, WishlistItem } from "./WishlistItem";
import { initOrder, Order } from "./Order";
import { initOrderItem, OrderItem } from "./OrderItem";
import { initOrderStatusHistory, OrderStatusHistory } from "./OrderStatusHistory";
import { initPayment, Payment } from "./Payment";
import { initPaymentNotification, PaymentNotification } from "./PaymentNotification";
import { initRefund, Refund } from "./Refund";
import { initShipment, Shipment } from "./Shipment";
import { initShippingService, ShippingService } from "./ShippingService";
import { initCoupon, Coupon } from "./Coupon";
import { initCouponUsage, CouponUsage } from "./CouponUsage";
import { initBanner, Banner } from "./Banner";
import { initReview, Review } from "./Review";
import { initNewsletterSubscriber, NewsletterSubscriber } from "./NewsletterSubscriber";
import { initInventoryTransaction, InventoryTransaction } from "./InventoryTransaction";
import { initStoreSetting, StoreSetting } from "./StoreSetting";
import { initActivityLog, ActivityLog } from "./ActivityLog";
import { initEmailLog, EmailLog } from "./EmailLog";
import { initEmailVerificationToken, EmailVerificationToken } from "./EmailVerificationToken";

function initModels() {
  initRole(sequelize);
  initPermission(sequelize);
  initRolePermission(sequelize);
  initUser(sequelize);
  initUserAddress(sequelize);
  initCategory(sequelize);
  initBrand(sequelize);
  initProduct(sequelize);
  initProductImage(sequelize);
  initProductVariant(sequelize);
  initProductAttribute(sequelize);
  initProductAttributeValue(sequelize);
  initCart(sequelize);
  initCartItem(sequelize);
  initWishlist(sequelize);
  initWishlistItem(sequelize);
  initOrder(sequelize);
  initOrderItem(sequelize);
  initOrderStatusHistory(sequelize);
  initPayment(sequelize);
  initPaymentNotification(sequelize);
  initRefund(sequelize);
  initShipment(sequelize);
  initShippingService(sequelize);
  initCoupon(sequelize);
  initCouponUsage(sequelize);
  initBanner(sequelize);
  initReview(sequelize);
  initNewsletterSubscriber(sequelize);
  initInventoryTransaction(sequelize);
  initStoreSetting(sequelize);
  initActivityLog(sequelize);
  initEmailLog(sequelize);
  initEmailVerificationToken(sequelize);

  // ---- Associations ----
  User.belongsTo(Role, { foreignKey: "role_id", as: "role" });
  Role.hasMany(User, { foreignKey: "role_id", as: "users" });
  Role.belongsToMany(Permission, {
    through: RolePermission, foreignKey: "role_id", otherKey: "permission_id", as: "permissions",
  });
  Permission.belongsToMany(Role, {
    through: RolePermission, foreignKey: "permission_id", otherKey: "role_id", as: "roles",
  });
  RolePermission.belongsTo(Role, { foreignKey: "role_id", as: "role" });
  RolePermission.belongsTo(Permission, { foreignKey: "permission_id", as: "permission" });

  User.hasMany(UserAddress, { foreignKey: "user_id", as: "addresses", onDelete: "CASCADE" });
  UserAddress.belongsTo(User, { foreignKey: "user_id", as: "user" });

  Category.belongsTo(Category, { foreignKey: "parent_id", as: "parent" });
  Category.hasMany(Category, { foreignKey: "parent_id", as: "children" });
  Category.hasMany(Product, { foreignKey: "category_id", as: "products" });
  Brand.hasMany(Product, { foreignKey: "brand_id", as: "products" });
  Product.belongsTo(Category, { foreignKey: "category_id", as: "category" });
  Product.belongsTo(Brand, { foreignKey: "brand_id", as: "brand" });
  Product.hasMany(ProductImage, { foreignKey: "product_id", as: "images", onDelete: "CASCADE" });
  ProductImage.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  Product.hasMany(ProductVariant, { foreignKey: "product_id", as: "variants", onDelete: "CASCADE" });
  ProductVariant.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  Product.hasMany(ProductAttributeValue, { foreignKey: "product_id", as: "attributeValues", onDelete: "CASCADE" });
  ProductAttributeValue.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  ProductAttributeValue.belongsTo(ProductAttribute, { foreignKey: "attribute_id", as: "attribute" });
  ProductAttribute.hasMany(ProductAttributeValue, { foreignKey: "attribute_id", as: "values" });

  User.hasOne(Cart, { foreignKey: "user_id", as: "cart" });
  Cart.belongsTo(User, { foreignKey: "user_id", as: "user" });
  Cart.hasMany(CartItem, { foreignKey: "cart_id", as: "items", onDelete: "CASCADE" });
  CartItem.belongsTo(Cart, { foreignKey: "cart_id", as: "cart" });
  CartItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  CartItem.belongsTo(ProductVariant, { foreignKey: "variant_id", as: "variant" });

  User.hasOne(Wishlist, { foreignKey: "user_id", as: "wishlist" });
  Wishlist.belongsTo(User, { foreignKey: "user_id", as: "user" });
  Wishlist.hasMany(WishlistItem, { foreignKey: "wishlist_id", as: "items", onDelete: "CASCADE" });
  WishlistItem.belongsTo(Wishlist, { foreignKey: "wishlist_id", as: "wishlist" });
  WishlistItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });

  User.hasMany(Order, { foreignKey: "user_id", as: "orders" });
  Order.belongsTo(User, { foreignKey: "user_id", as: "user" });
  Order.hasMany(OrderItem, { foreignKey: "order_id", as: "items", onDelete: "CASCADE" });
  OrderItem.belongsTo(Order, { foreignKey: "order_id", as: "order" });
  OrderItem.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  OrderItem.belongsTo(ProductVariant, { foreignKey: "variant_id", as: "variant" });
  Order.hasMany(OrderStatusHistory, { foreignKey: "order_id", as: "statusHistory", onDelete: "CASCADE" });
  OrderStatusHistory.belongsTo(Order, { foreignKey: "order_id", as: "order" });
  Order.belongsTo(Coupon, { foreignKey: "coupon_id", as: "coupon" });
  Coupon.hasMany(Order, { foreignKey: "coupon_id", as: "orders" });

  Order.hasMany(Payment, { foreignKey: "order_id", as: "payments", onDelete: "CASCADE" });
  Payment.belongsTo(Order, { foreignKey: "order_id", as: "order" });
  Payment.hasMany(PaymentNotification, { foreignKey: "payment_id", as: "notifications" });
  PaymentNotification.belongsTo(Payment, { foreignKey: "payment_id", as: "payment" });
  Payment.hasMany(Refund, { foreignKey: "payment_id", as: "refunds" });
  Refund.belongsTo(Payment, { foreignKey: "payment_id", as: "payment" });
  Refund.belongsTo(Order, { foreignKey: "order_id", as: "order" });

  Order.hasOne(Shipment, { foreignKey: "order_id", as: "shipment", onDelete: "CASCADE" });
  Shipment.belongsTo(Order, { foreignKey: "order_id", as: "order" });

  Coupon.hasMany(CouponUsage, { foreignKey: "coupon_id", as: "usages" });
  CouponUsage.belongsTo(Coupon, { foreignKey: "coupon_id", as: "coupon" });
  CouponUsage.belongsTo(User, { foreignKey: "user_id", as: "user" });
  CouponUsage.belongsTo(Order, { foreignKey: "order_id", as: "order" });

  Product.hasMany(Review, { foreignKey: "product_id", as: "reviews", onDelete: "CASCADE" });
  Review.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  Review.belongsTo(User, { foreignKey: "user_id", as: "user" });
  Review.belongsTo(OrderItem, { foreignKey: "order_item_id", as: "orderItem" });

  Product.hasMany(InventoryTransaction, { foreignKey: "product_id", as: "inventoryTransactions" });
  InventoryTransaction.belongsTo(Product, { foreignKey: "product_id", as: "product" });
  InventoryTransaction.belongsTo(ProductVariant, { foreignKey: "variant_id", as: "variant" });
  InventoryTransaction.belongsTo(User, { foreignKey: "user_id", as: "user" });

  ActivityLog.belongsTo(User, { foreignKey: "user_id", as: "user" });

  User.hasMany(EmailLog, { foreignKey: "user_id", as: "emailLogs" });
  EmailLog.belongsTo(User, { foreignKey: "user_id", as: "user" });
  Order.hasMany(EmailLog, { foreignKey: "order_id", as: "emailLogs" });
  EmailLog.belongsTo(Order, { foreignKey: "order_id", as: "order" });

  User.hasMany(EmailVerificationToken, { foreignKey: "user_id", as: "emailVerificationTokens", onDelete: "CASCADE" });
  EmailVerificationToken.belongsTo(User, { foreignKey: "user_id", as: "user" });

  return {
    sequelize,
    Role, Permission, RolePermission, User, UserAddress,
    Category, Brand, Product, ProductImage, ProductVariant, ProductAttribute, ProductAttributeValue,
    Cart, CartItem, Wishlist, WishlistItem,
    Order, OrderItem, OrderStatusHistory,
    Payment, PaymentNotification, Refund,
    Shipment, ShippingService,
    Coupon, CouponUsage, Banner, Review, NewsletterSubscriber,
    InventoryTransaction, StoreSetting, ActivityLog,
    EmailLog, EmailVerificationToken,
  };
}

export type Models = ReturnType<typeof initModels>;
const globalForModels = globalThis as unknown as { __ecommerceModels?: Models };

export const models: Models = globalForModels.__ecommerceModels ?? initModels();
if (process.env.NODE_ENV !== "production") globalForModels.__ecommerceModels = models;

export {
  sequelize,
  Role, Permission, RolePermission, User, UserAddress,
  Category, Brand, Product, ProductImage, ProductVariant, ProductAttribute, ProductAttributeValue,
  Cart, CartItem, Wishlist, WishlistItem,
  Order, OrderItem, OrderStatusHistory,
  Payment, PaymentNotification, Refund,
  Shipment, ShippingService,
  Coupon, CouponUsage, Banner, Review, NewsletterSubscriber,
  InventoryTransaction, StoreSetting, ActivityLog,
  EmailLog, EmailVerificationToken,
};
