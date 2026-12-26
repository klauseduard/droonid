// Russia's oil refining and the strikes on refineries, by month, for the view «Nafta ja riigieelarve» of the topic «Ukraina».
// runs: million barrels a day, International Energy Agency, chart «Russian crude oil throughput, 2024-2027» of 17.09.2026
// (CC BY 4.0), rounded here to one decimal; null: no value published; first: a first estimate from the IEA's report of
// 11.12.2026. The chart's own values from September 2026 on are forecasts and are left out.
// hits: strikes on refineries that the IEA counts as confirmed (its tracker of 22.12.2026), summed here by month.
export const OIL = [
  { month: '2024-01', runs: 5.4, hits: 1 },
  { month: '2024-02', runs: 5.3, hits: 2 },
  { month: '2024-03', runs: 5.2, hits: 5 },
  { month: '2024-04', runs: 5.3, hits: 2 },
  { month: '2024-05', runs: 5.3, hits: 4 },
  { month: '2024-06', runs: 5.2, hits: 1 },
  { month: '2024-07', runs: 5.3, hits: 0 },
  { month: '2024-08', runs: 5.3, hits: 0 },
  { month: '2024-09', runs: 5.3, hits: 0 },
  { month: '2024-10', runs: 5.1, hits: 0 },
  { month: '2024-11', runs: 5.4, hits: 0 },
  { month: '2024-12', runs: 5.5, hits: 1 },
  { month: '2025-01', runs: 5.4, hits: 6 },
  { month: '2025-02', runs: 5.2, hits: 5 },
  { month: '2025-03', runs: 5.2, hits: 5 },
  { month: '2025-04', runs: 5.3, hits: 0 },
  { month: '2025-05', runs: 5.3, hits: 1 },
  { month: '2025-06', runs: 5.4, hits: 2 },
  { month: '2025-07', runs: 5.4, hits: 1 },
  { month: '2025-08', runs: 5.1, hits: 16 },
  { month: '2025-09', runs: 4.9, hits: 10 },
  { month: '2025-10', runs: 5.0, hits: 8 },
  { month: '2025-11', runs: 5.1, hits: 16 },
  { month: '2025-12', runs: 5.4, hits: 8 },
  { month: '2026-01', runs: 5.4, hits: 5 },
  { month: '2026-02', runs: 5.1, hits: 4 },
  { month: '2026-03', runs: 5.1, hits: 5 },
  { month: '2026-04', runs: 4.7, hits: 11 },
  { month: '2026-05', runs: 4.3, hits: 16 },
  { month: '2026-06', runs: 3.8, hits: 14 },
  { month: '2026-07', runs: 3.8, hits: 16 },
  { month: '2026-08', runs: 3.9, hits: 24 },
  { month: '2026-09', runs: null, hits: 15 },
  { month: '2026-10', runs: null, hits: 8 },
  { month: '2026-11', runs: 3.3, hits: 17, first: true }
];
/** Confirmed strikes by year; 2026 to 22 December. */
export const OIL_HITS = { 2024: 16, 2025: 78, 2026: 138 };

/**
 * Two shares of Russia's federal budget, in per cent with two decimals, so that the chart rounds only once. is: 'done' an executed full year; 'est' a full year whose
 * classified part is estimated by the source; 'part' only a part of the year, which must not be compared with full years.
 * oil: oil and gas revenue of all revenue; Russia's Ministry of Finance, shares computed here; 2026 is January–November.
 * war: military spending of all expenditure; SWP, Russian Budget Monitor (CC BY 4.0), shares given by the source; 2026 is
 * January–June. One divides by revenue and the other by expenditure, so the two are never drawn on one scale line.
 */
export const BUDGET_SHARE = {
  oil: [{ year: 2018, share: 46.36, is: 'done' }, { year: 2019, share: 39.25, is: 'done' }, { year: 2020, share: 27.97, is: 'done' }, { year: 2021, share: 35.82, is: 'done' }, { year: 2022, share: 41.64, is: 'done' }, { year: 2023, share: 30.29, is: 'done' }, { year: 2024, share: 30.32, is: 'done' }, { year: 2025, share: 22.74, is: 'done' }, { year: 2026, share: 19.49, is: 'part' }],
  war: [{ year: 2018, share: 22.44, is: 'done' }, { year: 2019, share: 22.13, is: 'done' }, { year: 2020, share: 19.47, is: 'done' }, { year: 2021, share: 19.16, is: 'done' }, { year: 2022, share: 21.91, is: 'est' }, { year: 2023, share: 28.86, is: 'est' }, { year: 2024, share: 35.68, is: 'est' }, { year: 2025, share: 38.89, is: 'est' }, { year: 2026, share: 43.82, is: 'part' }]
};
