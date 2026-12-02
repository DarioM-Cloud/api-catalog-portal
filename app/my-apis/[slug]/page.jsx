'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import ApiDetail from '../../../components/ApiDetail';
import { readImported, removeImported } from '../../../lib/localStore';

export default function ImportedApiPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [api, setApi] = useState(undefined);

  useEffect(() => {
    setApi(readImported().find((a) => a.slug === slug) ?? null);
  }, [slug]);

  if (api === undefined) return <p>Loading...</p>;
  if (api === null) {
    return (
      <>
        <h1>API not found</h1>
        <p>
          Imported APIs are saved only in the browser where you imported them.{' '}
          <Link href="/import">Import it again</Link>.
        </p>
      </>
    );
  }

  return (
    <>
      <p className="breadcrumb">
        <Link href="/">Back to the catalogue</Link>
      </p>
      <ApiDetail api={api} />
      <p>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            removeImported(api.slug);
            router.push('/');
          }}
        >
          Remove from this browser
        </button>
      </p>
    </>
  );
}
