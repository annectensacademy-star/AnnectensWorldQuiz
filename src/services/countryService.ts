import { Country } from '../types';

export const fetchCountries = async (): Promise<Country[]> => {
  try {
    const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,capital,currencies,cca3');
    if (!response.ok) {
      throw new Error('Failed to fetch countries');
    }
    const data = await response.json();
    // Filter out countries that might be missing critical info for the quiz
    return data.filter((c: Country) => c.name.common && c.flags.png && (c.capital || c.currencies));
  } catch (error) {
    console.error('Error fetching countries:', error);
    return [];
  }
};

export const getRandomCountries = (countries: Country[], count: number): Country[] => {
  const shuffled = [...countries].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
