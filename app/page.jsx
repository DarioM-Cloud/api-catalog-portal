import Link from 'next/link';

import Catalog from '../components/Catalog';
import { loadCatalog } from '../lib/catalog';

export default function HomePage() {
  const apis = loadCatalog();
  return (
    <>
      <h1>API Catalog</h1>
      <p className="lead">
        Find an API, see every endpoint at a glance and copy a ready-to-run request. Add your own
        API from its OpenAPI document on the <Link href="/import">import page</Link>.
      </p>
      <Catalog apis={apis} />
    </>
  );
}
