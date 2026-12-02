import Link from 'next/link';
import { notFound } from 'next/navigation';

import ApiDetail from '../../../components/ApiDetail';
import { getApi, loadCatalog } from '../../../lib/catalog';

export function generateStaticParams() {
  return loadCatalog().map((api) => ({ slug: api.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const api = getApi(slug);
  return { title: api ? api.title : 'API not found' };
}

export default async function ApiPage({ params }) {
  const { slug } = await params;
  const api = getApi(slug);
  if (!api) notFound();
  return (
    <>
      <p className="breadcrumb">
        <Link href="/">Back to the catalogue</Link>
      </p>
      <ApiDetail api={api} />
    </>
  );
}
