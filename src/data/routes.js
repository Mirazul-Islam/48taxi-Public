// Driving distances and usual drive times between Halifax Stanfield (YHZ) and the places we
// publish fares for (Google Maps, December 2026; downtown uses the 38 km used across the site).
// Prices are never written here: they are worked out from the office's rates (src/lib/pricing.js).
export const airportRoutes = [
  { name: 'Downtown Halifax', km: 38, time: '30 to 40 minutes', to: '/guides/halifax-airport-to-downtown/' },
  { name: 'Dartmouth', km: 31.6, time: 'about 25 minutes', to: '/service-areas/dartmouth/' },
  { name: 'Bedford', km: 25.7, time: 'about 20 minutes', to: '/service-areas/bedford/' },
  { name: 'Truro', km: 73.1, time: 'about 50 minutes', to: '/service-areas/truro/' },
  { name: 'Wolfville', km: 95.4, time: 'about 1 hour', to: '/service-areas/wolfville/' },
  { name: 'Kentville', km: 108.5, time: 'about 1 hour 10 minutes', to: '/service-areas/kentville/' },
  { name: 'Lunenburg', km: 127.8, time: 'about 1 hour 25 minutes', to: '/service-areas/lunenburg/' },
  { name: 'Bridgewater', km: 129.7, time: 'about 1 hour 20 minutes', to: '/service-areas/bridgewater/' },
  { name: 'New Glasgow', km: 136.3, time: 'about 1 hour 20 minutes', to: '/service-areas/new-glasgow/' },
  { name: 'Antigonish', km: 189.6, time: 'about 1 hour 50 minutes', to: '/service-areas/antigonish/' },
];
export const routeTo = (name) => airportRoutes.find((r) => r.name === name);
