import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCart } from "@/services/cart.service";
import { getCurrentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { listUserAddresses } from "@/services/customer.service";
import { getEnabledPaymentMethods } from "@/services/payment.service";
import { hasMidtransConfig } from "@/lib/midtrans";
import { CheckoutForm } from "@/components/store/checkout-form";
import { toNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/checkout");

  const cart = await getCart();
  if (!cart.lines.length) redirect("/cart");
  const [settings, addresses, payment] = await Promise.all([
    getStoreSettings(),
    user ? listUserAddresses(user.id) : Promise.resolve([]),
    getEnabledPaymentMethods(),
  ]);

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Langkah terakhir</p>
        <h1 className="mt-2 font-display text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-muted">Lengkapi data pengiriman dan pilih metode pembayaran yang paling nyaman.</p>
      </div>

      <div className="mt-8">
        <CheckoutForm
          lines={cart.lines.map((line) => ({
            key: line.key,
            name: line.name,
            image: line.image,
            variantLabel: line.variantLabel,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            lineTotal: line.lineTotal,
          }))}
          subtotal={cart.subtotal}
          weight={Math.max(1, cart.weight)}
          user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          addresses={addresses.map((address) => ({
            id: address.id,
            label: address.label,
            recipient_name: address.recipient_name,
            phone: address.phone,
            province_name: address.province_name,
            city_name: address.city_name,
            district_id: address.district_id,
            district_name: address.district_name,
            postal_code: address.postal_code,
            address: address.address,
            is_default: address.is_default,
          }))}
          methods={payment.methods.map((method) => ({ id: method.id, label: method.label, group: method.group, description: method.description }))}
          midtransConfigured={hasMidtransConfig()}
          freeShippingMin={toNumber(settings.free_shipping_min)}
          taxPercent={settings.tax_enabled === "true" ? toNumber(settings.tax_percent) : 0}
          storeAddress={settings.store_address}
        />
      </div>
    </div>
  );
}
