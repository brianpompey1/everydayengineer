import Link from 'next/link';
import { notFound } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';
import EENav from '../../components/EENav';
import EEFooter from '../../components/EEFooter';
import CartLink from '../components/CartLink';
import Gallery from './Gallery';
import ProductView from './ProductView';
import { getCatalog, sweepExpiredOrders } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await sweepExpiredOrders().catch((err) => console.error('[shop] sweep failed:', err));
  const catalog = await getCatalog();
  const product = catalog.find((p) => p.slug === slug);
  if (!product) notFound();

  const user = await currentUser().catch(() => null);
  const email = user?.emailAddresses[0]?.emailAddress ?? '';

  return (
    <div style={{ background: 'var(--ee-bg)' }}>
      <EENav />

      <div style={{ padding: '24px var(--ee-gutter) 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="ee-shop-crumbs">
        <Link href="/shop" className="ee-mono" style={{ color: 'var(--ee-ink-2)' }}>← All products</Link>
        <CartLink />
      </div>

      <section className="ee-product-page">
        <Gallery key={product.slug} images={product.images} name={product.name} />

        <ProductView product={product} catalog={catalog} email={email} />
      </section>

      <EEFooter />
    </div>
  );
}
