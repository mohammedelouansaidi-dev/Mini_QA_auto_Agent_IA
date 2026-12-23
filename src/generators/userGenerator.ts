import { faker } from '@faker-js/faker';

/**
 * Générateur de données utilisateur (unique à chaque appel).
 * Les champs correspondent aux paramètres de l'API createAccount / updateAccount
 * et au formulaire d'inscription UI.
 */
export type User = {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birth_date: string;
  birth_month: string;
  birth_year: string;
  firstname: string;
  lastname: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  zipcode: string;
  state: string;
  city: string;
  mobile_number: string;
};

const COUNTRIES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

export function generateUser(overrides: Partial<User> = {}): User {
  const firstname = faker.person.firstName();
  const lastname = faker.person.lastName();
  const birth = faker.date.birthdate({ min: 18, max: 70, mode: 'age' });

  return {
    name: `${firstname} ${lastname}`,
    email: `qa_${Date.now()}_${faker.string.alphanumeric(6).toLowerCase()}@test.com`,
    password: faker.internet.password({ length: 12 }),
    title: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    birth_date: String(birth.getDate()),
    birth_month: String(birth.getMonth() + 1),
    birth_year: String(birth.getFullYear()),
    firstname,
    lastname,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: faker.helpers.arrayElement(COUNTRIES),
    zipcode: faker.location.zipCode(),
    state: faker.location.state(),
    city: faker.location.city(),
    mobile_number: faker.string.numeric(10),
    ...overrides,
  };
}
