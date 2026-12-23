import { test, expect } from '@fixtures';
import productsData from '@data/api/products.json';

test.describe('Products API - Liste des produits', () => {
  test('API-PRODUCTS-01 renvoie la liste de tous les produits @api @smoke', async ({ api }) => {
    const { status, body } = await api.get<{ products: { id: number }[] }>(productsData.endpoints.productsList);

    expect(status).toBe(200);
    expect(body.responseCode).toBe(productsData.codes.ok);
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);

    // Chaque produit est complet et son prix est au bon format.
    for (const product of body.products) {
      expect(product).toMatchObject({
        id: expect.any(Number),
        name: expect.stringMatching(/\S/),
        price: expect.stringMatching(productsData.priceFormat),
        brand: expect.stringMatching(/\S/),
        category: { category: expect.stringMatching(/\S/), usertype: { usertype: expect.stringMatching(/\S/) } },
      });
    }

    // Aucun id en double.
    const ids = body.products.map((product) => product.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
