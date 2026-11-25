import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const baseHtmlPath = path.join(distDir, 'index.html');
const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

const unitIds = [
  '011', '012', '031', '032', '033', '034',
  '111', '112', '113', '114',
  '121', '122', '123', '124',
  '131', '132', '133', '134',
  '211', '212', '213',
  '221', '222', '223', '224',
];

const routes = [
  {
    route: 'apartments',
    title: 'Apartments — ERA Residence Estepona',
    description:
      'Explore ground floor residences, duplexes and penthouses designed for contemporary Mediterranean living on Costa del Sol.',
  },
  {
    route: 'contact',
    title: 'Contact — ERA Residence',
    description:
      'Request availability, pricing and additional information about ERA Residence in Estepona.',
  },
  ...unitIds.map((id) => ({
    route: `apartments/${id}`,
    title: `Apartment №${id} — ERA Residence Estepona`,
    description:
      'Contemporary Mediterranean residence on the New Golden Mile, Estepona.',
  })),
];

for (const { route, title, description } of routes) {
  const outDir = path.join(distDir, route);
  fs.mkdirSync(outDir, { recursive: true });
  const html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${description}" />`
    );
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

console.log(`Prerendered ${routes.length} static route HTML files.`);
