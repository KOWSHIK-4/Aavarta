import { locations } from '../src/data/locations';

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function validateImage(url: string): Promise<{ status: 'ok' | 'error'; statusCode?: number }> {
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    const contentType = response.headers.get('content-type') || '';
    const isImage = contentType.includes('image/') || contentType.includes('octet-stream') || response.headers.get('content-length') !== null;
    return { status: response.ok ? 'ok' : 'error', statusCode: response.status };
  } catch {
    return { status: 'error', statusCode: 0 };
  }
}

async function main() {
  console.log(`\nValidating ${locations.length} primary images (with rate-limit delay)...\n`);

  let ok = 0;
  let fail = 0;
  const failures: { id: string; url: string; code: number }[] = [];

  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i];
    if (i > 0) await delay(500); // 500ms between requests
    process.stdout.write(`  ${String(i + 1).padStart(2)}. ${loc.id.padEnd(25)} `);
    const result = await validateImage(loc.imageUrl);
    if (result.status === 'ok') {
      ok++;
      console.log(`OK (${result.statusCode})`);
    } else {
      fail++;
      failures.push({ id: loc.id, url: loc.imageUrl, code: result.statusCode || 0 });
      console.log(`FAIL (${result.statusCode || 'network'})`);
    }
  }

  console.log(`\n${'='.repeat(60)}`);
  console.log(`PRIMARY IMAGES: ${ok}/${locations.length} OK, ${fail} failed`);
  if (failures.length > 0) {
    console.log(`\nFailed:`);
    for (const f of failures) {
      console.log(`  ${f.id}: HTTP ${f.code}`);
    }
  }
  console.log(`${'='.repeat(60)}\n`);
}

main().catch(console.error);
