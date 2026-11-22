import Image from "next/image";
import Link from "next/link";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  image = "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  image?: string;
}) {
  return (
    <div className="grid min-h-[calc(100vh-9rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-md">
          <Link href="/" className="font-display text-2xl tracking-[0.2em]">ZMSTORE</Link>
          <h1 className="mt-10 font-display text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image src={image} alt="ZMSTORE" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
        <div className="absolute bottom-10 left-10 max-w-sm text-cream">
          <p className="label-overline text-gold">ZMSTORE</p>
          <p className="mt-3 font-display text-3xl leading-snug">Gaya yang bertahan, dibuat dengan penuh perhatian.</p>
        </div>
      </div>
    </div>
  );
}
