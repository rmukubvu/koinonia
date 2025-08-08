export interface Country {
  code: string;
  name: string;
  cities: string[];
}

export const countries: Country[] = [
  {
    code: 'NG',
    name: 'Nigeria',
    cities: [
      'Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin City', 
      'Kaduna', 'Maiduguri', 'Zaria', 'Aba', 'Jos', 'Ilorin', 'Oyo', 
      'Enugu', 'Abeokuta', 'Abuja', 'Sokoto', 'Onitsha', 'Warri', 'Okene'
    ]
  },
  {
    code: 'US',
    name: 'United States',
    cities: [
      'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
      'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
      'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
      'Seattle', 'Denver', 'Washington DC'
    ]
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    cities: [
      'London', 'Birmingham', 'Manchester', 'Glasgow', 'Liverpool', 'Leeds',
      'Sheffield', 'Edinburgh', 'Bristol', 'Cardiff', 'Leicester', 'Coventry',
      'Bradford', 'Belfast', 'Nottingham', 'Hull', 'Newcastle', 'Stoke-on-Trent',
      'Southampton', 'Derby'
    ]
  },
  {
    code: 'CA',
    name: 'Canada',
    cities: [
      'Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa',
      'Winnipeg', 'Quebec City', 'Hamilton', 'Kitchener', 'London', 'Victoria',
      'Halifax', 'Oshawa', 'Windsor', 'Saskatoon', 'St. Catharines', 'Regina',
      'Sherbrooke', 'Barrie'
    ]
  },
  {
    code: 'AU',
    name: 'Australia',
    cities: [
      'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Gold Coast',
      'Newcastle', 'Canberra', 'Sunshine Coast', 'Wollongong', 'Hobart',
      'Geelong', 'Townsville', 'Cairns', 'Darwin', 'Toowoomba', 'Ballarat',
      'Bendigo', 'Albury', 'Launceston'
    ]
  },
  {
    code: 'ZA',
    name: 'South Africa',
    cities: [
      'Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Port Elizabeth',
      'Bloemfontein', 'East London', 'Nelspruit', 'Polokwane', 'Kimberley',
      'Rustenburg', 'Pietermaritzburg', 'Witbank', 'Vereeniging', 'Welkom',
      'Klerksdorp', 'Potchefstroom', 'Centurion', 'Roodepoort', 'Boksburg'
    ]
  },
  {
    code: 'GH',
    name: 'Ghana',
    cities: [
      'Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast', 'Tema',
      'Koforidua', 'Sunyani', 'Ho', 'Wa', 'Bolgatanga', 'Techiman',
      'Obuasi', 'Tarkwa', 'Nkawkaw', 'Dunkwa', 'Yendi', 'Salaga',
      'Kintampo', 'Berekum'
    ]
  },
  {
    code: 'KE',
    name: 'Kenya',
    cities: [
      'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika',
      'Malindi', 'Kitale', 'Garissa', 'Kakamega', 'Machakos', 'Meru',
      'Nyeri', 'Kericho', 'Lamu', 'Embu', 'Isiolo', 'Wajir', 'Marsabit',
      'Mandera'
    ]
  }
];

export const getCountryByCode = (code: string): Country | undefined => {
  return countries.find(country => country.code === code);
};

export const getCitiesByCountry = (countryCode: string): string[] => {
  const country = getCountryByCode(countryCode);
  return country?.cities || [];
};