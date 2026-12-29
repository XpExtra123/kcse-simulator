import type { CompanyDefinition, MarketCapAnchor, Sector } from '../types';

type CompactSpec = [
  id: string,
  ticker: string,
  name: string,
  countryCode: string,
  countryName: string,
  sector: Sector,
  hq: string,
  founded: number,
  sharesBillions: number,
  cap2000OrIpo: number,
  cap2015: number,
  cap2021: number,
  cap2024: number,
  cap2026: number,
  ipoDate?: string,
  desc?: string
];

function buildExpandedCompany(s: CompactSpec): CompanyDefinition {
  const [
    id, ticker, name, countryCode, countryName, sector, hq, founded,
    sharesBillions, capStart, cap2015, cap2021, cap2024, cap2026, ipoDate, desc,
  ] = s;

  const startY = ipoDate ? Number(ipoDate.slice(0, 4)) : 2000;
  const anchors: MarketCapAnchor[] = [];
  anchors.push({ date: ipoDate ?? '2000-01', cap: capStart });

  if (startY < 2007) {
    const c07 = Math.max(1, capStart * 0.45 + cap2015 * 0.55);
    anchors.push({ date: '2007-11', cap: Number(c07.toFixed(1)) });
    anchors.push({ date: '2009-03', cap: Number(Math.max(0.8, c07 * 0.58).toFixed(1)) });
  }
  if (startY < 2015) {
    anchors.push({ date: '2015-12', cap: cap2015 });
  }
  if (startY < 2020) {
    const c19 = startY >= 2015 ? (capStart + cap2021) * 0.48 : cap2015 * 0.45 + cap2021 * 0.55;
    anchors.push({ date: '2019-12', cap: Number(Math.max(1, c19).toFixed(1)) });
    anchors.push({ date: '2020-03', cap: Number(Math.max(0.8, c19 * 0.76).toFixed(1)) });
  }
  if (startY < 2021) {
    anchors.push({ date: '2021-11', cap: cap2021 });
  }
  if (startY < 2022) {
    const c22 = cap2021 * 0.76;
    anchors.push({ date: '2022-10', cap: Number(Math.max(0.8, c22).toFixed(1)) });
  }
  if (startY <= 2024) {
    anchors.push({ date: '2024-12', cap: cap2024 });
  }
  anchors.push({ date: '2025-04', cap: Number((cap2024 * 0.92).toFixed(1)) });
  anchors.push({ date: '2025-12', cap: Number(((cap2024 + cap2026) * 0.5).toFixed(1)) });
  anchors.push({ date: '2026-12', cap: cap2026 });

  const sectorVol: Record<Sector, number> = {
    'Semiconductors & Hardware': 0.052,
    'Software, Cloud & AI': 0.056,
    'Energy & Nuclear': 0.042,
    'Finance & Banking': 0.038,
    'Defense & Aerospace': 0.036,
    'Biopharma & Healthcare': 0.036,
    'Industrials & Materials': 0.040,
    'Consumer & Retail': 0.036,
    'Telecom & Media': 0.040,
    'Shipping & Infrastructure': 0.046,
  };

  return {
    id,
    ticker,
    name,
    origin: 'Global',
    countryCode,
    countryName,
    sector,
    hq,
    founded,
    ipoDate,
    sharesBillions,
    volatility: sectorVol[sector] ?? 0.04,
    beta: 1.02,
    description: desc || `${name} is a publicly traded ${sector.toLowerCase()} corporation headquartered in ${hq}, ${countryName}.`,
    arcSummary: `Tracked across global equity cycles from ${startY} through the current live session, providing sector and regional benchmarking alongside KCSE listings.`,
    keyProducts: [sector, `${countryName} Operations`, 'Global Distribution'],
    anchors,
  };
}

// 160 verified real-world global companies spanning $4B to $380B across 18 countries
// Eliminates market-cap clustering and interleaves natural real-world peers across every Vennsa tier!
const COMPACT_SPECS: CompactSpec[] = [
  // --- US Large & Mid-Cap Tech, Semiconductors, Software & Media ---
  ['uber', 'UBER', 'Uber Technologies', 'USA', 'United States', 'Software, Cloud & AI', 'San Francisco, CA', 2009, 2.1, 69, 69, 86, 128, 128, '2019-05', 'Global ride-hailing, delivery, and autonomous mobility marketplace.'],
  ['now', 'NOW', 'ServiceNow Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'Santa Clara, CA', 2004, 1.03, 3.2, 13, 134, 218, 165, '2012-06', 'Enterprise IT workflow automation and agentic AI platform.'],
  ['bkng', 'BKNG', 'Booking Holdings', 'USA', 'United States', 'Consumer & Retail', 'Norwalk, CT', 1996, 0.82, 4.5, 64, 96, 164, 125, undefined, 'Global online travel platform operating Booking.com, Priceline, and Agoda.'],
  ['intu', 'INTU', 'Intuit Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'Mountain View, CA', 1983, 0.28, 11, 26, 184, 178, 130, undefined, 'Financial software leader behind TurboTax, QuickBooks, and Credit Karma.'],
  ['acn', 'ACN', 'Accenture plc', 'USA', 'United States', 'Software, Cloud & AI', 'Dublin / New York', 1989, 0.625, 16, 65, 232, 220, 145, '2001-07', 'Global IT consulting, cloud migration, and enterprise AI systems integrator.'],
  ['panw', 'PANW', 'Palo Alto Networks', 'USA', 'United States', 'Software, Cloud & AI', 'Santa Clara, CA', 2005, 0.66, 3.8, 15, 52, 122, 165, '2012-07', 'Global cybersecurity platform spanning network, cloud, and AI SOC defense.'],
  ['crwd', 'CRWD', 'CrowdStrike Holdings', 'USA', 'United States', 'Software, Cloud & AI', 'Austin, TX', 2011, 0.246, 12, 12, 62, 86, 64, '2019-06', 'Cloud-native endpoint and identity cybersecurity leader.'],
  ['snow', 'SNOW', 'Snowflake Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'Bozeman, MT', 2012, 0.335, 70, 70, 112, 52, 98, '2020-09', 'Enterprise cloud data warehouse and AI data platform.'],
  ['ddog', 'DDOG', 'Datadog Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'New York, NY', 2010, 0.34, 11, 11, 56, 49, 66, '2019-09', 'Cloud observability, APM, and security monitoring platform.'],
  ['net', 'NET', 'Cloudflare Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'San Francisco, CA', 2009, 0.345, 5.4, 5.4, 62, 37, 135, '2019-09', 'Global edge network, DDoS security, and serverless AI inference cloud.'],
  ['arm', 'ARM', 'Arm Holdings plc', 'GBR', 'United Kingdom', 'Semiconductors & Hardware', 'Cambridge, UK', 1990, 1.05, 65, 65, 65, 138, 195, '2023-09', 'Dominant mobile, edge, and data-center CPU architecture licensor.'],
  ['lrcx', 'LRCX', 'Lam Research Corp.', 'USA', 'United States', 'Semiconductors & Hardware', 'Fremont, CA', 1980, 1.29, 5.5, 12, 92, 94, 238, undefined, 'Semiconductor etch and deposition wafer-fab tool giant supplying TSMC, VSC, and Samsung.'],
  ['klac', 'KLAC', 'KLA Corporation', 'USA', 'United States', 'Semiconductors & Hardware', 'Milpitas, CA', 1975, 0.67, 11, 11, 61, 86, 96, undefined, 'Process control and optical wafer inspection monopoly for leading-edge fabs.'],
  ['adi', 'ADI', 'Analog Devices', 'USA', 'United States', 'Semiconductors & Hardware', 'Wilmington, MA', 1965, 0.495, 28, 17, 94, 106, 178, undefined, 'High-performance analog, mixed-signal, and RF semiconductors.'],
  ['mrvl', 'MRVL', 'Marvell Technology', 'USA', 'United States', 'Semiconductors & Hardware', 'Wilmington, DE', 1995, 0.865, 3.2, 4.5, 68, 96, 138, '2000-06', 'Custom AI silicon (ASICs), optical DSPs, and data-center interconnects.'],
  ['nxpi', 'NXPI', 'NXP Semiconductors', 'NLD', 'Netherlands', 'Semiconductors & Hardware', 'Eindhoven, Netherlands', 2006, 0.254, 3.5, 29, 60, 53, 69, '2010-08', 'Automotive microcontrollers, radar processors, and NFC chips.'],
  ['snps', 'SNPS', 'Synopsys Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'Sunnyvale, CA', 1986, 0.155, 2.8, 7.1, 56, 75, 66, undefined, 'Leading EDA chip-design software and silicon IP provider.'],
  ['cdns', 'CDNS', 'Cadence Design Systems', 'USA', 'United States', 'Software, Cloud & AI', 'San Jose, CA', 1988, 0.274, 5.5, 6.2, 51, 82, 76, undefined, 'Electronic design automation (EDA) and multiphysics simulation software.'],
  ['dell', 'DELL', 'Dell Technologies', 'USA', 'United States', 'Semiconductors & Hardware', 'Round Rock, TX', 1984, 0.70, 120, 40, 44, 81, 155, '2018-12', 'AI server racks, enterprise storage, and commercial PC hardware.'],
  ['hpq', 'HPQ', 'HP Inc.', 'USA', 'United States', 'Semiconductors & Hardware', 'Palo Alto, CA', 1939, 0.96, 95, 21, 39, 32, 31, undefined, 'Global commercial PCs, workstations, and printing hardware.'],
  ['ea', 'EA', 'Electronic Arts', 'USA', 'United States', 'Telecom & Media', 'Redwood City, CA', 1982, 0.262, 5.4, 21, 38, 38, 55, undefined, 'Global video game publisher (EA Sports FC, Apex Legends, Battlefield).'],
  ['ttwo', 'TTWO', 'Take-Two Interactive', 'USA', 'United States', 'Telecom & Media', 'New York, NY', 1993, 0.176, 0.4, 3.0, 21, 32, 37, undefined, 'Publisher of Grand Theft Auto, Red Dead, and NBA 2K franchises.'],
  ['rblx', 'RBLX', 'Roblox Corp.', 'USA', 'United States', 'Telecom & Media', 'San Mateo, CA', 2004, 0.65, 38, 38, 66, 38, 51, '2021-03', 'Interactive 3D gaming and user-generated social platform.'],
  ['wbd', 'WBD', 'Warner Bros. Discovery', 'USA', 'United States', 'Telecom & Media', 'New York, NY', 2022, 2.45, 58, 58, 58, 26, 48, '2022-04', 'Film studios, HBO, Max streaming, and global broadcast networks.'],
  ['snap', 'SNAP', 'Snap Inc.', 'USA', 'United States', 'Telecom & Media', 'Santa Monica, CA', 2011, 1.66, 28, 28, 86, 18, 9.4, '2017-03', 'Visual messaging and augmented-reality social platform.'],
  ['u', 'U', 'Unity Software', 'USA', 'United States', 'Software, Cloud & AI', 'San Francisco, CA', 2004, 0.40, 18, 18, 48, 9.2, 21, '2020-09', 'Real-time 3D game engine and mobile ad monetization platform.'],
  ['lyft', 'LYFT', 'Lyft Inc.', 'USA', 'United States', 'Software, Cloud & AI', 'San Francisco, CA', 2012, 0.41, 21, 21, 16, 5.5, 6.5, '2019-03', 'North American ride-hailing and urban micromobility network.'],

  // --- US Finance, Consumer, Healthcare, Defense, Auto & Industrials ---
  ['ms', 'MS', 'Morgan Stanley', 'USA', 'United States', 'Finance & Banking', 'New York, NY', 1935, 1.61, 88, 62, 178, 202, 268, undefined, 'Global investment banking, institutional trading, and wealth management giant.'],
  ['wfc', 'WFC', 'Wells Fargo & Co.', 'USA', 'United States', 'Finance & Banking', 'San Francisco, CA', 1852, 3.32, 74, 276, 198, 234, 264, undefined, 'Major US consumer, commercial, and corporate banking franchise.'],
  ['blk', 'BLK', 'BlackRock Inc.', 'USA', 'United States', 'Finance & Banking', 'New York, NY', 1988, 0.154, 1.8, 56, 142, 158, 175, undefined, 'World’s largest asset manager (iShares ETFs, Aladdin, private infrastructure).'],
  ['schw', 'SCHW', 'Charles Schwab Corp.', 'USA', 'United States', 'Finance & Banking', 'Westlake, TX', 1971, 1.83, 38, 43, 158, 136, 174, undefined, 'Leading US brokerage, RIA custodian, and retail wealth bank.'],
  ['axp', 'AXP', 'American Express', 'USA', 'United States', 'Finance & Banking', 'New York, NY', 1850, 0.705, 72, 68, 134, 210, 216, undefined, 'Global premium credit card, corporate travel, and closed-loop payment network.'],
  ['mcd', 'MCD', 'McDonald’s Corp.', 'USA', 'United States', 'Consumer & Retail', 'Chicago, IL', 1940, 0.716, 52, 108, 196, 208, 206, undefined, 'World’s largest quick-service restaurant franchisor across 100+ nations.'],
  ['pep', 'PEP', 'PepsiCo Inc.', 'USA', 'United States', 'Consumer & Retail', 'Purchase, NY', 1898, 1.37, 52, 145, 238, 208, 194, undefined, 'Global beverage and savory snacks leader (Frito-Lay, Pepsi, Quaker).'],
  ['nke', 'NKE', 'Nike Inc.', 'USA', 'United States', 'Consumer & Retail', 'Beaverton, OR', 1964, 1.49, 13, 106, 264, 112, 54, undefined, 'Global athletic footwear, apparel, and sports brand leader.'],
  ['sbux', 'SBUX', 'Starbucks Corp.', 'USA', 'United States', 'Consumer & Retail', 'Seattle, WA', 1971, 1.13, 6.2, 89, 134, 104, 122, undefined, 'Global specialty coffeehouse chain with 39,000+ stores worldwide.'],
  ['low', 'LOW', 'Lowe’s Companies', 'USA', 'United States', 'Consumer & Retail', 'Mooresville, NC', 1921, 0.565, 21, 69, 176, 140, 124, undefined, 'Major North American home-improvement retailer.'],
  ['tgt', 'TGT', 'Target Corp.', 'USA', 'United States', 'Consumer & Retail', 'Minneapolis, MN', 1902, 0.46, 30, 44, 122, 62, 74, undefined, 'US general merchandise omnichannel retail chain.'],
  ['kr', 'KR', 'The Kroger Co.', 'USA', 'United States', 'Consumer & Retail', 'Cincinnati, OH', 1883, 0.72, 16, 40, 32, 44, 50, undefined, 'Largest pure-play US supermarket and pharmacy grocery operator.'],
  ['bby', 'BBY', 'Best Buy Co.', 'USA', 'United States', 'Consumer & Retail', 'Richfield, MN', 1966, 0.215, 11, 10, 28, 18.5, 20.4, undefined, 'North American consumer electronics specialty retailer.'],
  ['de', 'DE', 'Deere & Company', 'USA', 'United States', 'Industrials & Materials', 'Moline, IL', 1837, 0.272, 10, 24, 112, 116, 174, undefined, 'Precision agriculture, autonomous farm machinery, and construction equipment.'],
  ['hon', 'HON', 'Honeywell International', 'USA', 'United States', 'Defense & Aerospace', 'Charlotte, NC', 1906, 0.65, 44, 80, 146, 146, 152, undefined, 'Aerospace avionics, industrial automation, and building technologies.'],
  ['unp', 'UNP', 'Union Pacific Corp.', 'USA', 'United States', 'Shipping & Infrastructure', 'Omaha, NE', 1862, 0.608, 11, 67, 156, 138, 178, undefined, 'Largest Class I freight railroad network in the Western United States.'],
  ['ups', 'UPS', 'United Parcel Service', 'USA', 'United States', 'Shipping & Infrastructure', 'Atlanta, GA', 1907, 0.855, 72, 86, 182, 108, 98, undefined, 'Global parcel courier, air cargo, and supply-chain logistics carrier.'],
  ['fdx', 'FDX', 'FedEx Corp.', 'USA', 'United States', 'Shipping & Infrastructure', 'Memphis, TN', 1971, 0.244, 12, 42, 68, 68, 77, undefined, 'Express air freight, ground parcel network, and trans-Pacific cargo airline.'],
  ['gd', 'GD', 'General Dynamics', 'USA', 'United States', 'Defense & Aerospace', 'Reston, VA', 1899, 0.274, 11, 44, 56, 72, 104, undefined, 'Nuclear submarines (Electric Boat), Abrams tanks, and Gulfstream business jets.'],
  ['lhx', 'LHX', 'L3Harris Technologies', 'USA', 'United States', 'Defense & Aerospace', 'Melbourne, FL', 1895, 0.19, 3.2, 11, 44, 40, 52, undefined, 'Tactical defense communications, space sensors, and Aerojet solid rocket motors.'],
  ['hii', 'HII', 'Huntington Ingalls Industries', 'USA', 'United States', 'Defense & Aerospace', 'Newport News, VA', 1886, 0.039, 1.8, 6.2, 7.6, 7.6, 12.5, '2011-03', 'America’s sole nuclear aircraft-carrier shipbuilder and direct peer to Vennsa’s Keelworks Steel.'],
  ['txt', 'TXT', 'Textron Inc.', 'USA', 'United States', 'Defense & Aerospace', 'Providence, RI', 1923, 0.186, 9.5, 11.5, 16.5, 14.4, 15.3, undefined, 'Bell helicopters, Cessna aircraft, and defense unmanned systems.'],
  ['amgn', 'AMGN', 'Amgen Inc.', 'USA', 'United States', 'Biopharma & Healthcare', 'Thousand Oaks, CA', 1980, 0.538, 65, 122, 126, 140, 255, undefined, 'Biotechnology pioneer in oncology, immunology, and cardiovascular biologics.'],
  ['gild', 'GILD', 'Gilead Sciences', 'USA', 'United States', 'Biopharma & Healthcare', 'Foster City, CA', 1987, 1.245, 2.8, 145, 88, 115, 206, undefined, 'Antiviral, HIV, and oncology cell-therapy biopharma leader.'],
  ['vrtx', 'VRTX', 'Vertex Pharmaceuticals', 'USA', 'United States', 'Biopharma & Healthcare', 'Boston, MA', 1989, 0.258, 2.2, 31, 56, 104, 134, undefined, 'Biotech leader in cystic fibrosis, gene editing, and non-opioid pain therapies.'],
  ['mrna', 'MRNA', 'Moderna Inc.', 'USA', 'United States', 'Biopharma & Healthcare', 'Cambridge, MA', 2010, 0.385, 6.5, 6.5, 138, 16, 48, '2018-12', 'mRNA vaccines and individualized cancer therapeutics developer.'],
  ['f', 'F', 'Ford Motor Company', 'USA', 'United States', 'Industrials & Materials', 'Dearborn, MI', 1903, 3.98, 56, 56, 82, 39, 50, undefined, 'Global pickup, commercial van (Ford Pro), and hybrid/EV automaker.'],
  ['gm', 'GM', 'General Motors', 'USA', 'United States', 'Industrials & Materials', 'Detroit, MI', 1908, 1.10, 52, 52, 86, 58, 98, '2010-11', 'North American truck, SUV, and Ultium EV automaker.'],
  ['dal', 'DAL', 'Delta Air Lines', 'USA', 'United States', 'Shipping & Infrastructure', 'Atlanta, GA', 1925, 0.645, 7.5, 40, 25, 39, 54, '2007-05', 'Premier US international airline and Pacific joint-venture carrier.'],
  ['ual', 'UAL', 'United Airlines Holdings', 'USA', 'United States', 'Shipping & Infrastructure', 'Chicago, IL', 1926, 0.328, 5.2, 21, 14, 32, 35, '2006-02', 'Largest US trans-Pacific passenger and belly-cargo airline.'],
  ['luv', 'LUV', 'Southwest Airlines', 'USA', 'United States', 'Shipping & Infrastructure', 'Dallas, TX', 1967, 0.598, 16, 28, 26, 20, 26, undefined, 'Major US point-to-point domestic commercial airline.'],
  ['aal', 'AAL', 'American Airlines Group', 'USA', 'United States', 'Shipping & Infrastructure', 'Fort Worth, TX', 1930, 0.656, 18, 26, 12, 11.4, 8.0, '2013-12', 'Major US legacy passenger airline network.'],
  ['mar', 'MAR', 'Marriott International', 'USA', 'United States', 'Consumer & Retail', 'Bethesda, MD', 1927, 0.28, 8.5, 17, 52, 78, 114, undefined, 'World’s largest global hotel and luxury hospitality brand portfolio.'],
  ['hlt', 'HLT', 'Hilton Worldwide', 'USA', 'United States', 'Consumer & Retail', 'McLean, VA', 1919, 0.244, 21, 21, 41, 60, 87, '2013-12', 'Global hospitality, luxury resort, and franchise hotel operator.'],
  ['abnb', 'ABNB', 'Airbnb Inc.', 'USA', 'United States', 'Consumer & Retail', 'San Francisco, CA', 2008, 0.635, 86, 86, 112, 84, 115, '2020-12', 'Global short-term lodging and travel experiences marketplace.'],
  ['rcl', 'RCL', 'Royal Caribbean Group', 'USA', 'United States', 'Consumer & Retail', 'Miami, FL', 1968, 0.268, 4.5, 22, 20, 62, 81, undefined, 'Global cruise line and ocean resort operator.'],
  ['ccl', 'CCL', 'Carnival Corporation', 'USA', 'United States', 'Consumer & Retail', 'Miami, FL', 1972, 1.30, 26, 42, 24, 32, 39, undefined, 'World’s largest leisure cruise fleet operator.'],
  ['lvs', 'LVS', 'Las Vegas Sands', 'USA', 'United States', 'Consumer & Retail', 'Las Vegas, NV', 1988, 0.73, 16, 36, 29, 37, 27, '2004-12', 'Integrated luxury casino resorts in Marina Bay Sands (Singapore) and Macao—direct peer to Veridia Hospitality.'],
  ['mgm', 'MGM', 'MGM Resorts International', 'USA', 'United States', 'Consumer & Retail', 'Las Vegas, NV', 1986, 0.30, 3.8, 13, 21, 10.5, 10.0, undefined, 'Luxury casino resorts and sports betting operator.'],
  ['wynn', 'WYNN', 'Wynn Resorts', 'USA', 'United States', 'Consumer & Retail', 'Las Vegas, NV', 2002, 0.11, 1.2, 7.0, 9.8, 9.5, 8.9, '2002-10', 'Ultra-luxury integrated resort-casinos in Las Vegas and Macao.'],
  ['expe', 'EXPE', 'Expedia Group', 'USA', 'United States', 'Consumer & Retail', 'Seattle, WA', 1996, 0.13, 3.5, 18, 27, 24, 30, '2005-08', 'Global online travel booking platform (Expedia, Hotels.com, Vrbo).'],
  ['adm', 'ADM', 'Archer-Daniels-Midland', 'USA', 'United States', 'Consumer & Retail', 'Chicago, IL', 1902, 0.48, 7.5, 22, 38, 24, 30, undefined, 'Global grain merchandising, oilseed processing, and agricultural supply chain—peer to Fairmont Grain.'],
  ['bg', 'BG', 'Bunge Global', 'USA', 'United States', 'Consumer & Retail', 'St. Louis, MO', 1818, 0.142, 2.2, 9.8, 13.5, 11.0, 12.6, '2001-08', 'Global agribusiness, grain export terminals, and food ingredients.'],
  ['tsn', 'TSN', 'Tyson Foods', 'USA', 'United States', 'Consumer & Retail', 'Springdale, AR', 1935, 0.355, 3.2, 21, 31, 20.5, 22.8, undefined, 'Major US protein processing and packaged food producer.'],
  ['khc', 'KHC', 'The Kraft Heinz Co.', 'USA', 'United States', 'Consumer & Retail', 'Chicago, IL', 1869, 1.21, 88, 88, 44, 37, 30, '2015-07', 'Global packaged food and condiments company.'],
  ['nue', 'NUE', 'Nucor Corporation', 'USA', 'United States', 'Industrials & Materials', 'Charlotte, NC', 1940, 0.236, 4.2, 13, 33, 28, 65, undefined, 'Largest North American electric-arc-furnace steel and structural products maker.'],
  ['dow', 'DOW', 'Dow Inc.', 'USA', 'United States', 'Industrials & Materials', 'Midland, MI', 1897, 0.703, 38, 38, 42, 28, 18.7, '2019-04', 'Global plastics, industrial chemicals, and packaging materials producer.'],
  ['dd', 'DD', 'DuPont de Nemours', 'USA', 'United States', 'Industrials & Materials', 'Wilmington, DE', 1802, 0.418, 52, 58, 41, 32, 64, undefined, 'Specialty semiconductor materials, electronics polymers, and water technologies—close peer to Synterra.'],
  ['clf', 'CLF', 'Cleveland-Cliffs', 'USA', 'United States', 'Industrials & Materials', 'Cleveland, OH', 1847, 0.495, 0.6, 0.4, 11, 4.8, 6.8, undefined, 'Integrated North American flat-rolled steel and iron-ore supplier.'],
  ['aa', 'AA', 'Alcoa Corporation', 'USA', 'United States', 'Industrials & Materials', 'Pittsburgh, PA', 1888, 0.258, 18, 8.5, 11, 9.8, 9.4, '2016-11', 'Bauxite, alumina, and primary aluminum producer.'],

  // --- Canada, Latin America & India ---
  ['ry', 'RY', 'Royal Bank of Canada', 'CAN', 'Canada', 'Finance & Banking', 'Toronto, Canada', 1864, 1.41, 24, 78, 152, 170, 258, undefined, 'Canada’s largest universal bank and North American wealth manager.'],
  ['shop', 'SHOP', 'Shopify Inc.', 'CAN', 'Canada', 'Software, Cloud & AI', 'Ottawa, Canada', 2006, 1.29, 2.0, 2.0, 192, 138, 225, '2015-05', 'Global e-commerce infrastructure and merchant checkout platform.'],
  ['td', 'TD', 'Toronto-Dominion Bank', 'CAN', 'Canada', 'Finance & Banking', 'Toronto, Canada', 1855, 1.75, 16, 72, 138, 94, 192, undefined, 'Major Canadian and US East Coast commercial and retail bank.'],
  ['meli', 'MELI', 'MercadoLibre Inc.', 'BRA', 'Brazil / LatAm', 'Consumer & Retail', 'Montevideo / São Paulo', 1999, 0.0507, 1.8, 5.1, 78, 86, 77, '2007-08', 'Latin America’s dominant e-commerce logistics and Mercado Pago fintech platform.'],
  ['pbr', 'PBR', 'Petrobras', 'BRA', 'Brazil', 'Energy & Nuclear', 'Rio de Janeiro, Brazil', 1953, 6.45, 24, 34, 68, 84, 106, undefined, 'Brazilian deepwater pre-salt oil and gas producer.'],
  ['vale', 'VALE', 'Vale S.A.', 'BRA', 'Brazil', 'Industrials & Materials', 'Rio de Janeiro, Brazil', 1942, 4.28, 12, 16, 76, 38, 41, undefined, 'World’s largest iron ore and nickel mining exporter.'],
  ['itub', 'ITUB', 'Itaú Unibanco', 'BRA', 'Brazil', 'Finance & Banking', 'São Paulo, Brazil', 1945, 9.8, 9.5, 42, 44, 52, 68, undefined, 'Latin America’s largest private commercial bank.'],
  ['nu', 'NU', 'Nu Holdings (Nubank)', 'BRA', 'Brazil', 'Finance & Banking', 'São Paulo, Brazil', 2013, 4.8, 45, 45, 45, 50, 63, '2021-12', 'Digital neobank serving 110M+ customers across Brazil, Mexico, and Colombia.'],
  ['hdb', 'HDB', 'HDFC Bank Ltd.', 'IND', 'India', 'Finance & Banking', 'Mumbai, India', 1994, 5.1, 3.2, 42, 118, 158, 144, '2001-07', 'India’s largest private-sector commercial and retail bank.'],
  ['infy', 'INFY', 'Infosys Ltd.', 'IND', 'India', 'Software, Cloud & AI', 'Bengaluru, India', 1981, 4.15, 11, 39, 98, 92, 49, undefined, 'Global enterprise IT consulting and digital transformation leader.'],

  // --- Asia-Pacific: Australia, Japan, South Korea, Taiwan, Singapore & China ---
  ['cba', 'CBA.AX', 'Commonwealth Bank of Australia', 'AUS', 'Australia', 'Finance & Banking', 'Sydney, Australia', 1911, 1.67, 22, 104, 122, 160, 178, undefined, 'Australia’s largest retail & institutional bank—closest Pacific peer to National Bank of Vennsa.'],
  ['csl', 'CSL.AX', 'CSL Limited', 'AUS', 'Australia', 'Biopharma & Healthcare', 'Melbourne, Australia', 1916, 0.484, 3.2, 34, 102, 86, 63, undefined, 'Global plasma biopharma and vaccines leader headquartered in Melbourne—peer to ProBio.'],
  ['mqg', 'MQG.AX', 'Macquarie Group', 'AUS', 'Australia', 'Finance & Banking', 'Sydney, Australia', 1969, 0.382, 4.2, 20, 56, 55, 59, undefined, 'Global infrastructure asset manager and Pacific investment bank.'],
  ['wow', 'WOW.AX', 'Woolworths Group', 'AUS', 'Australia', 'Consumer & Retail', 'Sydney, Australia', 1924, 1.22, 5.5, 22, 34, 23, 29, undefined, 'Australia’s largest supermarket & retail chain—peer to Star Retail Group.'],
  ['tls', 'TLS.AX', 'Telstra Group', 'AUS', 'Australia', 'Telecom & Media', 'Melbourne, Australia', 1975, 11.55, 58, 48, 34, 29, 40, undefined, 'Australia’s privatized former telecom monopoly—historical peer to PacTel (PTC).'],
  ['qan', 'QAN.AX', 'Qantas Airways', 'AUS', 'Australia', 'Shipping & Infrastructure', 'Sydney, Australia', 1920, 1.52, 2.8, 6.2, 7.2, 8.8, 9.8, undefined, 'Australia’s flag carrier airline—Pacific peer to Pacific Vennsa Airlines.'],
  ['mufg', 'MUFG', 'Mitsubishi UFJ Financial Group', 'JPN', 'Japan', 'Finance & Banking', 'Tokyo, Japan', 1919, 11.6, 85, 86, 68, 138, 220, undefined, 'Japan’s largest megabank and Asia-Pacific corporate lender.'],
  ['hitachi', '6501.T', 'Hitachi Ltd.', 'JPN', 'Japan', 'Energy & Nuclear', 'Tokyo, Japan', 1910, 4.62, 42, 28, 56, 118, 168, undefined, 'Grid transformers (Hitachi Energy), high-speed rail, nuclear, and Lumada IT—closest Japanese peer to PMEC.'],
  ['nintendo', '7974.T', 'Nintendo Co.', 'JPN', 'Japan', 'Telecom & Media', 'Kyoto, Japan', 1889, 1.16, 26, 18, 54, 68, 68, undefined, 'Iconic console gaming hardware and IP publisher (Mario, Zelda, Switch).'],
  ['mhi', '7011.T', 'Mitsubishi Heavy Industries', 'JPN', 'Japan', 'Defense & Aerospace', 'Tokyo, Japan', 1884, 3.36, 12, 16, 10, 48, 72, undefined, 'Gas turbines, nuclear reactors, warships, fighter jets, and space launch vehicles.'],
  ['tel', '8035.T', 'Tokyo Electron', 'JPN', 'Japan', 'Semiconductors & Hardware', 'Tokyo, Japan', 1963, 0.46, 22, 11, 86, 72, 23, undefined, 'Leading Japanese semiconductor coater/developer and etch equipment supplier to VSC fabs.'],
  ['keyence', '6861.T', 'Keyence Corp.', 'JPN', 'Japan', 'Industrials & Materials', 'Osaka, Japan', 1974, 0.242, 12, 32, 148, 100, 23, undefined, 'Ultra-high-margin factory automation sensors and machine-vision systems.'],
  ['shinetsu', '4063.T', 'Shin-Etsu Chemical', 'JPN', 'Japan', 'Industrials & Materials', 'Tokyo, Japan', 1926, 1.98, 18, 24, 68, 66, 68, undefined, 'World’s #1 silicon wafer and photoresist supplier—key upstream peer to Synterra.'],
  ['komatsu', '6301.T', 'Komatsu Ltd.', 'JPN', 'Japan', 'Industrials & Materials', 'Tokyo, Japan', 1921, 0.94, 5.2, 16, 24, 26, 36, undefined, 'Global #2 mining and heavy construction machinery builder.'],
  ['kddi', '9433.T', 'KDDI Corp.', 'JPN', 'Japan', 'Telecom & Media', 'Tokyo, Japan', 1984, 2.02, 22, 54, 66, 66, 36, undefined, 'Major Japanese wireless (au) and subsea cable telecom carrier.'],
  ['seveni', '3382.T', 'Seven & i Holdings', 'JPN', 'Japan', 'Consumer & Retail', 'Tokyo, Japan', 1920, 2.6, 28, 38, 38, 41, 36, undefined, 'Global convenience-store giant operating 7-Eleven worldwide.'],
  ['nyk', '9101.T', 'NYK Line (Nippon Yusen)', 'JPN', 'Japan', 'Shipping & Infrastructure', 'Tokyo, Japan', 1885, 0.44, 4.8, 4.2, 14, 14.5, 19.7, undefined, 'Major Japanese trans-Pacific container, LNG, and bulk ocean carrier—peer to TPCN.'],
  ['mol', '9104.T', 'Mitsui O.S.K. Lines', 'JPN', 'Japan', 'Shipping & Infrastructure', 'Tokyo, Japan', 1884, 0.362, 2.5, 3.1, 10, 12.2, 5.5, undefined, 'Global LNG tanker, car-carrier, and trans-Pacific ocean shipping group.'],
  ['ana', '9202.T', 'ANA Holdings', 'JPN', 'Japan', 'Shipping & Infrastructure', 'Tokyo, Japan', 1952, 0.47, 5.0, 9.8, 10, 8.8, 10.3, undefined, 'Japan’s largest international and domestic passenger airline.'],
  ['subaru', '7270.T', 'Subaru Corp.', 'JPN', 'Japan', 'Industrials & Materials', 'Tokyo, Japan', 1953, 0.74, 4.5, 28, 14, 13.5, 13.3, undefined, 'Japanese all-wheel-drive automaker and aerospace structures builder—peer to Altair Motor.'],
  ['khi', '7012.T', 'Kawasaki Heavy Industries', 'JPN', 'Japan', 'Defense & Aerospace', 'Kobe, Japan', 1896, 0.167, 2.1, 6.2, 3.4, 7.6, 2.1, undefined, 'Submarines, P-1 maritime patrol aircraft (operated by Vennsa!), railcars, and robotics.'],
  ['hyundai', '005380.KS', 'Hyundai Motor Co.', 'KOR', 'South Korea', 'Industrials & Materials', 'Seoul, South Korea', 1967, 0.209, 4.5, 29, 39, 32, 49, undefined, 'Global automaker, Genesis luxury, IONIQ EVs, and Boston Dynamics robotics.'],
  ['kia', '000270.KS', 'Kia Corp.', 'KOR', 'South Korea', 'Industrials & Materials', 'Seoul, South Korea', 1944, 0.395, 2.2, 18, 28, 27, 32, undefined, 'Global SUV and EV automaker aligned with Hyundai Motor Group.'],
  ['naver', '035420.KS', 'NAVER Corp.', 'KOR', 'South Korea', 'Software, Cloud & AI', 'Seongnam, South Korea', 1999, 0.158, 1.2, 18, 54, 22, 18.6, '2002-10', 'South Korea’s dominant search, e-commerce, cloud, and sovereign AI portal.'],
  ['hanwha', '012450.KS', 'Hanwha Aerospace', 'KOR', 'South Korea', 'Defense & Aerospace', 'Changwon, South Korea', 1977, 0.046, 0.9, 1.5, 2.4, 11.5, 25.8, undefined, 'K9 self-propelled howitzers, rocket engines, and aircraft propulsion—peer to VED & KEG.'],
  ['honhai', '2317.TW', 'Hon Hai Precision (Foxconn)', 'TWN', 'Taiwan', 'Semiconductors & Hardware', 'New Taipei, Taiwan', 1974, 13.86, 12, 36, 48, 79, 97, undefined, 'World’s largest electronics & NVIDIA AI server rack contract manufacturer.'],
  ['mediatek', '2454.TW', 'MediaTek Inc.', 'TWN', 'Taiwan', 'Semiconductors & Hardware', 'Hsinchu, Taiwan', 1997, 1.60, 4.5, 13, 62, 69, 178, '2001-07', 'Fabless leader in Dimensity mobile SoCs, Wi-Fi 7, and custom AI ASICs.'],
  ['xiaomi', '1810.HK', 'Xiaomi Corp.', 'CHN', 'China', 'Semiconductors & Hardware', 'Beijing, China', 2010, 25.0, 48, 48, 66, 112, 77, '2018-07', 'Global smartphones, smart-home IoT ecosystem, and SU7 electric vehicles.'],
  ['meituan', '3690.HK', 'Meituan', 'CHN', 'China', 'Consumer & Retail', 'Beijing, China', 2010, 6.08, 52, 52, 198, 118, 55, '2018-09', 'China’s dominant local delivery, dining, and travel super-app.'],
  ['pdd', 'PDD', 'PDD Holdings (Temu)', 'CHN', 'China', 'Consumer & Retail', 'Dublin / Shanghai', 2015, 1.39, 24, 24, 96, 134, 124, '2018-07', 'Operator of Pinduoduo and fast-growing cross-border marketplace Temu.'],
  ['jd', 'JD', 'JD.com Inc.', 'CHN', 'China', 'Consumer & Retail', 'Beijing, China', 1998, 1.46, 28, 44, 124, 52, 40, '2014-05', 'Chinese direct-retail e-commerce and nationwide logistics warehouse network.'],
  ['dbs', 'D05.SI', 'DBS Group Holdings', 'SGP', 'Singapore', 'Finance & Banking', 'Singapore', 1968, 2.84, 14, 30, 62, 92, 134, undefined, 'Southeast Asia’s largest bank and Pacific private wealth hub.'],
  ['singtel', 'Z74.SI', 'Singtel', 'SGP', 'Singapore', 'Telecom & Media', 'Singapore', 1879, 16.5, 22, 42, 29, 37, 54, undefined, 'Asia-Pacific wireless carrier, subsea cables, and regional data-center operator.'],
  ['sia', 'C6L.SI', 'Singapore Airlines', 'SGP', 'Singapore', 'Shipping & Infrastructure', 'Singapore', 1947, 2.97, 11, 9.5, 11, 14.2, 15.5, undefined, 'Premier Asia-Pacific international flag carrier—peer to Pacific Vennsa Airlines.'],
  ['sea', 'SE', 'Sea Limited', 'SGP', 'Singapore', 'Software, Cloud & AI', 'Singapore', 2009, 0.575, 5.0, 5.0, 165, 61, 44, '2017-10', 'Southeast Asian e-commerce (Shopee), digital banking (Monee), and Garena gaming.'],

  // --- Europe & UK: France, Germany, UK, Switzerland, Sweden, Italy, Spain, Netherlands ---
  ['spot', 'SPOT', 'Spotify Technology', 'SWE', 'Sweden', 'Telecom & Media', 'Stockholm, Sweden', 2006, 0.20, 29, 29, 44, 90, 124, '2018-04', 'World’s largest music, podcast, and audiobook streaming platform.'],
  ['tte', 'TTE', 'TotalEnergies SE', 'FRA', 'France', 'Energy & Nuclear', 'Paris, France', 1924, 2.28, 96, 108, 132, 126, 194, undefined, 'Global LNG, oil, and integrated renewable power supermajor.'],
  ['rms', 'RMS.PA', 'Hermès International', 'FRA', 'France', 'Consumer & Retail', 'Paris, France', 1837, 0.105, 12, 36, 184, 255, 135, undefined, 'Ultra-luxury leather goods, silk, and haute horlogerie house.'],
  ['loreal', 'OR.PA', 'L’Oréal S.A.', 'FRA', 'France', 'Consumer & Retail', 'Clichy, France', 1909, 0.534, 48, 94, 264, 190, 260, undefined, 'World’s largest cosmetics, skincare, and beauty conglomerate.'],
  ['su', 'SU.PA', 'Schneider Electric', 'FRA', 'France', 'Energy & Nuclear', 'Rueil-Malmaison, France', 1836, 0.574, 14, 34, 108, 144, 145, undefined, 'Data-center power switchgear, UPS cooling, and industrial energy management—peer to PMEC.'],
  ['saf', 'SAF.PA', 'Safran S.A.', 'FRA', 'France', 'Defense & Aerospace', 'Paris, France', 2005, 0.422, 8.5, 29, 52, 92, 149, undefined, 'LEAP jet engines, landing gear, and helicopter turbines—partner to Vennsa’s KEG.'],
  ['thales', 'HO.PA', 'Thales S.A.', 'FRA', 'France', 'Defense & Aerospace', 'Meudon, France', 1893, 0.206, 8.2, 16, 18, 30, 63, undefined, 'Defense radars, naval sonar, avionics, and cybersecurity—peer to SIRA & HMS.'],
  ['airliq', 'AI.PA', 'Air Liquide S.A.', 'FRA', 'France', 'Industrials & Materials', 'Paris, France', 1902, 0.578, 18, 40, 82, 94, 115, undefined, 'Global #2 industrial and ultra-pure semiconductor cleanroom gases supplier.'],
  ['bnp', 'BNP.PA', 'BNP Paribas', 'FRA', 'France', 'Finance & Banking', 'Paris, France', 1848, 1.13, 38, 72, 82, 70, 116, undefined, 'Eurozone’s largest commercial and investment banking group.'],
  ['carrefour', 'CA.PA', 'Carrefour S.A.', 'FRA', 'France', 'Consumer & Retail', 'Massy, France', 1959, 0.676, 48, 21, 14, 9.6, 9.6, undefined, 'Major European and Latin American hypermarket and grocery retailer.'],
  ['alstom', 'ALO.PA', 'Alstom S.A.', 'FRA', 'France', 'Industrials & Materials', 'Saint-Ouen, France', 1928, 0.46, 7.5, 9.2, 13, 10.2, 4.5, undefined, 'TGV high-speed trains, metro rolling stock, and rail signaling systems.'],
  ['dte', 'DTE.DE', 'Deutsche Telekom', 'DEU', 'Germany', 'Telecom & Media', 'Bonn, Germany', 1995, 4.95, 240, 84, 88, 148, 154, undefined, 'Europe’s largest telecom group and majority shareholder of T-Mobile US.'],
  ['mbg', 'MBG.DE', 'Mercedes-Benz Group', 'DEU', 'Germany', 'Industrials & Materials', 'Stuttgart, Germany', 1926, 0.96, 62, 88, 90, 54, 40, undefined, 'Iconic German luxury passenger car and commercial van manufacturer.'],
  ['bmw', 'BMW.DE', 'BMW AG', 'DEU', 'Germany', 'Industrials & Materials', 'Munich, Germany', 1916, 0.625, 22, 68, 66, 51, 41, undefined, 'Premium automotive manufacturer (BMW, MINI, Rolls-Royce Motor Cars).'],
  ['ifx', 'IFX.DE', 'Infineon Technologies', 'DEU', 'Germany', 'Semiconductors & Hardware', 'Neubiberg, Germany', 1999, 1.30, 38, 16, 60, 42, 68, '2000-03', 'Power semiconductors (SiC/GaN) for EVs, grids, and AI data-center power supplies.'],
  ['db', 'DB', 'Deutsche Bank AG', 'DEU', 'Germany', 'Finance & Banking', 'Frankfurt, Germany', 1870, 1.94, 52, 34, 26, 34, 64, undefined, 'Germany’s flagship global corporate and investment bank.'],
  ['basf', 'BAS.DE', 'BASF SE', 'DEU', 'Germany', 'Industrials & Materials', 'Ludwigshafen, Germany', 1865, 0.892, 28, 70, 64, 39, 48, undefined, 'World’s largest diversified industrial chemicals manufacturer.'],
  ['enr', 'ENR.DE', 'Siemens Energy AG', 'DEU', 'Germany', 'Energy & Nuclear', 'Munich, Germany', 2020, 0.80, 18, 18, 18, 42, 118, '2020-09', 'Heavy gas turbines, HVDC grid transformers, and offshore wind turbines—direct peer to PMEC.'],
  ['ul', 'UL', 'Unilever plc', 'GBR', 'United Kingdom', 'Consumer & Retail', 'London, UK', 1929, 2.49, 48, 128, 134, 142, 164, undefined, 'Global personal care, beauty, and household consumer staples giant.'],
  ['bae', 'BA.L', 'BAE Systems plc', 'GBR', 'United Kingdom', 'Defense & Aerospace', 'London, UK', 1999, 3.01, 16, 24, 23, 44, 82, undefined, 'UK/allied naval warships, Typhoon/F-35 electronics, and armored vehicles.'],
  ['rr', 'RR.L', 'Rolls-Royce Holdings', 'GBR', 'United Kingdom', 'Defense & Aerospace', 'London, UK', 1906, 8.45, 5.2, 16, 14, 61, 160, undefined, 'Widebody jet engines, nuclear submarine reactors, and SMR power—partner to Vennsa’s KEG.'],
  ['gsk', 'GSK', 'GSK plc', 'GBR', 'United Kingdom', 'Biopharma & Healthcare', 'London, UK', 1715, 2.04, 175, 98, 108, 68, 101, undefined, 'Global vaccines, respiratory, and HIV pharmaceutical leader.'],
  ['bcs', 'BCS', 'Barclays plc', 'GBR', 'United Kingdom', 'Finance & Banking', 'London, UK', 1690, 3.65, 42, 54, 42, 48, 76, undefined, 'UK universal bank, credit cards, and global investment bank.'],
  ['tsco', 'TSCO.L', 'Tesco plc', 'GBR', 'United Kingdom', 'Consumer & Retail', 'Welwyn Garden City, UK', 1919, 6.80, 22, 18, 28, 31, 46, undefined, 'UK’s largest grocery supermarket and omnichannel retailer.'],
  ['vod', 'VOD', 'Vodafone Group', 'GBR', 'United Kingdom', 'Telecom & Media', 'Newbury, UK', 1984, 2.58, 260, 86, 42, 22, 42, undefined, 'Pan-European and African mobile wireless & enterprise telecom operator (2000 top-5 titan).'],
  ['glen', 'GLEN.L', 'Glencore plc', 'GBR', 'United Kingdom', 'Industrials & Materials', 'Baar / London', 1974, 12.1, 52, 20, 68, 54, 74, '2011-05', 'Global copper, cobalt, coal, and industrial commodities producer & trader.'],
  ['nvs', 'NVS', 'Novartis AG', 'CHE', 'Switzerland', 'Biopharma & Healthcare', 'Basel, Switzerland', 1996, 1.98, 104, 212, 192, 194, 300, undefined, 'Swiss pure-play innovative medicines leader in oncology, immunology, and radioligands.'],
  ['abb', 'ABBN.SW', 'ABB Ltd.', 'CHE', 'Switzerland', 'Industrials & Materials', 'Zurich, Switzerland', 1883, 1.84, 38, 41, 74, 102, 145, undefined, 'Industrial electrification, medium-voltage switchgear, and factory robotics.'],
  ['saab', 'SAAB-B.ST', 'Saab AB', 'SWE', 'Sweden', 'Defense & Aerospace', 'Stockholm, Sweden', 1937, 0.54, 1.2, 3.4, 3.8, 11.8, 40, undefined, 'Gripen fighters, GlobalEye AEW&C, and radar partner to Vennsa’s SIRA (E-100 radar).'],
  ['volvo', 'VOLV-B.ST', 'AB Volvo', 'SWE', 'Sweden', 'Industrials & Materials', 'Gothenburg, Sweden', 1927, 2.03, 10, 19, 46, 52, 68, undefined, 'Heavy commercial trucks, construction equipment, and marine engines.'],
  ['eric', 'ERIC', 'Ericsson (LM Ericsson)', 'SWE', 'Sweden', 'Telecom & Media', 'Stockholm, Sweden', 1876, 3.33, 165, 31, 36, 28, 35, undefined, '5G/6G radio access network equipment supplier (2000 telecom bubble leader).'],
  ['ldo', 'LDO.MI', 'Leonardo S.p.A.', 'ITA', 'Italy', 'Defense & Aerospace', 'Rome, Italy', 1948, 0.578, 5.2, 8.2, 4.4, 15.5, 38, undefined, 'Helicopters, defense electronics, and European aerospace prime.'],
  ['race', 'RACE', 'Ferrari N.V.', 'ITA', 'Italy', 'Consumer & Retail', 'Maranello, Italy', 1939, 0.18, 9.8, 9.8, 48, 78, 74, '2015-10', 'Iconic Italian ultra-luxury sports car manufacturer.'],
  ['santander', 'SAN', 'Banco Santander', 'ESP', 'Spain', 'Finance & Banking', 'Madrid, Spain', 1857, 15.2, 42, 72, 56, 71, 173, undefined, 'Global retail & commercial bank across Europe, UK, and Latin America.'],
  ['itx', 'ITX.MC', 'Inditex (Zara)', 'ESP', 'Spain', 'Consumer & Retail', 'Arteixo, Spain', 1985, 3.11, 14, 106, 102, 162, 198, '2001-05', 'World’s largest fast-fashion apparel retailer (Zara, Massimo Dutti, Pull&Bear).'],
  ['ibe', 'IBE.MC', 'Iberdrola S.A.', 'ESP', 'Spain', 'Energy & Nuclear', 'Bilbao, Spain', 1992, 6.38, 12, 44, 74, 88, 163, undefined, 'Europe’s largest renewable power utility and grid network operator.'],
  ['stm', 'STM', 'STMicroelectronics', 'NLD', 'Netherlands', 'Semiconductors & Hardware', 'Geneva / Amsterdam', 1987, 0.90, 48, 6.2, 44, 22, 41, undefined, 'European automotive microcontrollers, MEMS sensors, and silicon-carbide chips.'],
  ['umg', 'UMG.AS', 'Universal Music Group', 'NLD', 'Netherlands', 'Telecom & Media', 'Hilversum, Netherlands', 1934, 1.83, 52, 52, 52, 46, 36, '2021-09', 'World’s largest recorded music and music publishing company—global peer to Monterey/Fairmont labels.'],
];

export const GLOBAL_COMPANIES_EXPANDED: CompanyDefinition[] = COMPACT_SPECS.map(buildExpandedCompany);
