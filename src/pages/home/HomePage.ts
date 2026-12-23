import { Page, Locator } from '@playwright/test';
import { BasePage } from '../BasePage';

export class HomePage extends BasePage {
  protected readonly path = '/';

  readonly logo: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.getByRole('img', { name: 'Website for automation practice' });
  }
}
