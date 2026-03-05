const fs = require('fs').promises;
const path = require('path');

const generateId = () => `prod_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const addIdsToProducts = async () => {
  try {
    
    const productsFile = path.join(__dirname, '..', 'public', 'data', 'products-offline.json');
    
    const content = await fs.readFile(productsFile, 'utf-8');
    let products = JSON.parse(content);
    
    let updated = 0;
    products = products.map(p => {
      if (!p.id) {
        p.id = generateId();
        updated++;
      }
      return p;
    });
    
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2), 'utf-8');
    
    console.log(`✅ Обновлено ${updated} продуктов, добавлены уникальные ID`);
    console.log(`📦 Всего продуктов: ${products.length}`);
    
  } catch (e) {
    console.error('❌ Ошибка:', e.message);
  }
};

addIdsToProducts();