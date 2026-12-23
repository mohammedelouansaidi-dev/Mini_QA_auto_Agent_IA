import { Page, Locator } from '@playwright/test';

/**
 * Classe de base de tous les Page Objects.
 * Contient uniquement ce qui est commun à toutes les pages (dont la barre de navigation).
 */
export abstract class BasePage {
  /** Chemin relatif à baseURL (ex: '/', '/login'). */
  protected abstract readonly path: string;

  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly loggedInAs: Locator;

  constructor(protected readonly page: Page) {
    this.signupLoginLink = page.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.loggedInAs = page.getByText('Logged in as');
  }

  async goto(): Promise<void> {
    await this.acceptConsentWhenVisible();
    await this.page.goto(this.path);
  }

  async openLogin(): Promise<void> {
    await this.signupLoginLink.click();
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }

  /** Ferme la bannière de consentement (affichée en UE) dès qu'elle apparaît, même en retard. */
  private async acceptConsentWhenVisible(): Promise<void> {
    const consent = this.page.getByRole('button', { name: /consent|autoriser|accept/i }).first();
    await this.page.addLocatorHandler(consent, () => consent.click(), { times: 1 });
  }
}
