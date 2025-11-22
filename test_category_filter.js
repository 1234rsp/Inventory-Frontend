const http = require('http');

function fetchProducts() {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:4000/api/products', (res) => {
      let data = '';
      res.on('data', (c) => data += c);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

(async () => {
  try {
    const all = await fetchProducts();
    console.log('Total products from backend:', all.length);
    const categories = [...new Set(all.map(p => p.category).filter(Boolean))];
    console.log('Categories:', categories);
    for (const c of categories) {
      const filtered = all.filter(p => p.category === c);
      console.log(`\nCategory: ${c} — count: ${filtered.length}`);
      console.log(filtered.map(p => ({ id: p.id, name: p.name, stock: p.stock })).slice(0,5));
    }
    process.exit(0);
  } catch (err) {
    console.error('Error fetching products:', err.message || err);
    process.exit(1);
  }
})();
