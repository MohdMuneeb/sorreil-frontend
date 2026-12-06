import { delay, http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';
import { adminPackages, DemoError, lookupPackage, previewBulk } from './service';

async function respond<T>(action: () => T) {
  await delay(120);
  try {
    return HttpResponse.json({ data: action() });
  } catch (error) {
    if (error instanceof DemoError)
      return HttpResponse.json({ error: { message: error.message } }, { status: error.status });
    return HttpResponse.json({ error: { message: 'The demo request failed.' } }, { status: 500 });
  }
}

export const worker = setupWorker(
  http.get('/api/demo/admin/packages', ({ request }) => {
    const params = new URL(request.url).searchParams;
    return respond(() =>
      adminPackages(
        request.headers.get('x-demo-staff'),
        params.get('search') ?? '',
        params.get('status') ?? '',
      ),
    );
  }),
  http.get('/api/demo/admin/scan', ({ request }) => {
    const barcode = new URL(request.url).searchParams.get('barcode') ?? '';
    return respond(() => lookupPackage(request.headers.get('x-demo-staff'), barcode));
  }),
  http.post('/api/demo/admin/bulk', async ({ request }) => {
    const body: unknown = await request.json().catch(() => null);
    return respond(() => {
      if (!Array.isArray(body) || !body.every((id): id is string => typeof id === 'string')) {
        throw new DemoError('Select valid packages.', 400);
      }
      return previewBulk(request.headers.get('x-demo-staff'), body);
    });
  }),
);
