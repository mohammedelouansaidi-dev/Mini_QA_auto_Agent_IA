import { test, expect } from '@fixtures';
import brandsData from '@data/api/brands.json';

test.describe('Brands API - Liste des marques', () => {
  test('API-BRANDS-01 renvoie la liste de toutes les marques @api @smoke', async ({ api }) => {
    const { status, body } = await api.get<{ brands: { id: number }[] }>(brandsData.endpoints.brandsList);

    expect(status).toBe(200);
    expect(body.responseCode).toBe(brandsData.codes.ok);
    expect(Array.isArray(body.brands)).toBe(true);
    expect(body.brands.length).toBeGreaterThan(0);

    // Chaque marque a un id et un nom.
    for (const brand of body.brands) {
      expect(brand).toMatchObject({ id: expect.any(Number), brand: expect.stringMatching(/\S/) });
    }

    // Aucun id en double (un même nom peut revenir plusieurs fois).
    const ids = body.brands.map((brand) => brand.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
