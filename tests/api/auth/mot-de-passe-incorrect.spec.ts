import { test, expect } from '@fixtures';
import authData from '@data/api/auth.json';

test.describe('Auth API - Vérification de connexion', () => {
  test('API-AUTH-02 refuse un mot de passe incorrect @api @regression', async ({ api, newUser }) => {
    // Dérivé du vrai mot de passe : forcément différent.
    const { status, body } = await api.post(authData.endpoints.verifyLogin, {
      email: newUser.email,
      password: `${newUser.password}_incorrect`,
    });

    expect(status).toBe(200);
    expect(body.responseCode).toBe(authData.codes.notFound);
    expect(body.message).toBe(authData.messages.userNotFound);

    // Contrôle : le bon mot de passe est accepté, donc le refus vient bien du mot de passe.
    const { email, password } = newUser;
    const valid = await api.post(authData.endpoints.verifyLogin, { email, password });
    expect(valid.body.responseCode).toBe(authData.codes.ok);
    expect(valid.body.message).toBe(authData.messages.userExists);
  });
});
