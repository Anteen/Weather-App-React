import { GEO_API_URL, geoApi } from './api';

const PAGE_SIZE = 10;
const NOT_COUNTRIES = ['EU', 'EZ', 'QO', 'UN', 'XA', 'XB', 'ZZ'];
const ALIASES = { usa: 'US', uk: 'GB' };

// Country names come from the browser: English plus the user's own language.
const buildCountries = () => {
    const languages = [...new Set(['en', navigator.language])];
    const names = languages.map(
        (language) =>
            new Intl.DisplayNames(language, { type: 'region', fallback: 'none' }),
    );
    const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

    return letters
        .flatMap((first) => letters.map((second) => first + second))
        .filter(
            (code) =>
                !NOT_COUNTRIES.includes(code) &&
                names[0].of(code) &&
                // skip outdated codes such as SU or DD
                Intl.getCanonicalLocales(`und-${code}`)[0] === `und-${code}`,
        )
        .map((code) => ({
            code,
            name: names[0].of(code),
            searchNames: names.map((n) => (n.of(code) || '').toLowerCase()),
        }));
};

let countries;

// An exact name wins ("Niger" vs "Nigeria"), otherwise the prefix must match one country only.
export const findCountry = (inputValue) => {
    const input = inputValue.trim().toLowerCase();
    countries = countries || buildCountries();

    if (ALIASES[input]) {
        return countries.find(({ code }) => code === ALIASES[input]);
    }
    if (input.length < 3) return undefined;

    const matches = countries.filter(({ searchNames }) =>
        searchNames.some((name) => name.startsWith(input)),
    );
    return (
        matches.find(({ searchNames }) => searchNames.includes(input)) ||
        (matches.length === 1 ? matches[0] : undefined)
    );
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchCities = async (params, retries = 2) => {
    const response = await fetch(
        `${GEO_API_URL}/cities?${new URLSearchParams(params)}`,
        geoApi,
    );
    // the free plan allows about one request per second
    if (response.status === 429 && retries > 0) {
        await wait(1200);
        return fetchCities(params, retries - 1);
    }
    if (!response.ok) {
        throw new Error(`City search failed: ${response.status}`);
    }
    const { data, metadata } = await response.json();

    return {
        total: metadata.totalCount,
        options: data
            // the API also returns city districts and repeats some cities
            .filter(
                ({ name }, index) =>
                    !/ District$|^Sector \d+$/.test(name) &&
                    data.findIndex((city) => city.name === name) === index,
            )
            .map((city) => ({
                value: `${city.latitude} ${city.longitude}`,
                lat: city.latitude.toFixed(4),
                lon: city.longitude.toFixed(4),
                label: `${city.name}, ${city.countryCode}`,
            })),
    };
};

// Returns grouped options: cities by name and, if a country is recognised, its largest cities.
export const searchCities = async (inputValue, offset = 0) => {
    const input = inputValue.trim();
    const country = findCountry(input);
    const isExactCountry = country?.searchNames.includes(input.toLowerCase());
    // the API only knows Latin names and ignores the filter for other alphabets
    const canSearchByName = !/[^ -\u024f]/.test(input);

    const [byName, byCountry] = await Promise.allSettled([
        offset === 0 && canSearchByName && !isExactCountry
            ? fetchCities({ minPopulation: 400000, namePrefix: input })
            : null,
        country
            ? fetchCities({
                  countryIds: country.code,
                  types: 'CITY',
                  sort: '-population',
                  limit: PAGE_SIZE,
                  offset,
              })
            : null,
    ]);

    const groups = [
        { label: 'Cities', result: byName.value },
        { label: `Cities in ${country?.name}`, result: byCountry.value },
    ].filter(({ result }) => result?.options.length);

    const failed = [byName, byCountry].find(({ status }) => status === 'rejected');
    if (failed && groups.length === 0) throw failed.reason;

    const nextOffset = offset + PAGE_SIZE;
    return {
        options: groups.map(({ label, result }) => ({ label, options: result.options })),
        hasMore: Boolean(byCountry.value && nextOffset < byCountry.value.total),
        nextOffset,
    };
};
