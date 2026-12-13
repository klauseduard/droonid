# Upkeep

The page describes a war that goes on, so its facts age at different speeds.
This file lists each part of the page, how often it should be checked against
its sources, and when it was last checked. One check of all the parts that are
due is called an iteration.

`npm run upkeep` reads the table below and lists the parts that are due, the
most overdue first. `npm run upkeep -- 2027-01-15` lists what will be due on a
given date.

## How to record an iteration

1. Run `npm run upkeep` to see what is due.
2. Check each due part against its sources, and correct the page where the facts
   changed. New Estonian text goes through the editor and needs the author's
   approval.
3. In the table, set **Last checked** to the day of the check, and write in
   **Notes** what changed, or «no change».
4. When every part with a check interval of 7 days has been checked, set
   `AS_OF` in `src/content/share.js` to the same day. The header shows that date
   as «seisuga …», and the link preview repeats it.
5. Commit with a message that names the iteration, for example «Upkeep,
   2026-12-20: incidents, alerts and claims checked».

A part whose interval is `on change` has no schedule. Check it when its source
changes, for example when the Defence Forces publish a new description of the
alert rule, or when a new drone model appears.

## Parts of the page

The interval is in days. A part with a fixed period, such as the 61 days of the
air-war counts, can be extended by a newer period at its check, or kept as it is
with the period stated.

<!-- upkeep-table -->
| Part | Where on the page | Sources | Every | Last checked | Notes |
|---|---|---|---|---|---|
| Incidents in Estonia | Kaardid › Eesti: markers, timeline, incident notes | minister's post, Defence Forces, ERR, prosecutor's office | 7 | 2026-12-14 | 14.12: nothing new 6.–14.12; added 3.5. and 1.9.2026 (Defence Forces via ERR); 2022–2024: none found; Aakre (2025) the only earlier case. |
| Alerts | tab Ohuteavitus | Defence Forces, minister, ERR, kriis.ee | 7 | 2026-12-14 | 14.12: no new alert; added cell broadcast, planned for spring 2027. Count of nine kept (dates in ERR: 25.3, 31.3, 3.5, 19.5, 3.6, 1.9, 11.11, 21.11, 27.11). |
| Russia's claims and the answers | Teemad › Süüdistused | Russian MFA and officials, Estonian, Latvian and Lithuanian officials, media | 7 | 2026-12-14 | 14.12: no new claim about Baltic or Finnish airspace found; mid.ru unreachable, Zakharova's briefing of 9.12 read only in part. |
| Gulf of Finland and Finland | Kaardid › Soome laht | Finnish authorities, Reuters, media | 7 | 2026-12-14 | 14.12: Stubb 6.12, Orpo 8.12 and 13.12, Zelensky 8.12 added; Ust-Luga 11.12 and Morozov 1.12 added; Pellinki corrected to 1.9.2026. |
| Defence: means, shoot-downs, costs | Teemad › Tõrje | Estonian MoD, allied air forces, media | 14 | 2026-12-06 | |
| Incidents in other countries | Kaardid › Euroopa | national authorities, Wikipedia lists, media | 14 | 2026-12-06 | |
| Air war by region | Kaardid › Ukraina ja Venemaa: marks, chart | Ukraine's Air Force (kpszsu), Russia's MoD (mod_russia) | 30 | 2026-12-13 | Period 1.10.–30.11.2026; data/airwar/*-by-day.json; extend by December or keep. |
| What the strikes hit | Ukraina ja Venemaa: «Mida löögid on tabanud» | OHCHR, HRMMU monthly updates, UN Commission of Inquiry, WHO SSA, UNESCO, IEA via Reuters, Verstka | 30 | 2026-12-13 | HRMMU's November update was not out on 13.12. |
| Russia's launch directions | Kaardid › Regioon: amber arrows | Ukraine's Air Force morning statements | 30 | 2026-12-13 | Period 1.10.–30.11.2026. |
| The war by month, port strikes | Teemad › Ukraina | HRMMU, Ukraine's Air Force, media | 30 | 2026-12-06 | |
| Occupied area | Kaardid › Ukraina ja Venemaa: grey area | VIINA | 30 | 2026-12-06 | Data of 4.12.2026. |
| Nuclear plants | Ukraina ja Venemaa: icons | IAEA reports to the Board (GOV/…), INFCIRC notes, General Conference records | 90 | 2026-12-13 | Last report read: GOV/2026/65, to 11.11.2026. The IAEA publishes one before each Board meeting. |
| GNSS interference and Kaliningrad | Ukraina ja Venemaa: Kaliningrad's card | ICAO, ITU Radio Regulations Board, Lithuanian RRT | 90 | 2026-12-13 | |
| Drone types and models | Teemad › Droonitüübid | manufacturers, analysts, media; photo licences | 90 | 2026-12-06 | |
| Navigation, jamming, the example flights | Teemad › Lennu kulg, Drooni sees; Lennud | Defence Forces' article, minister's post | on change | 2026-12-06 | The model's rules and assumptions; tab Eeldused. |
| Border zone | Kaardid › Piiriala | invented terrain; minister's post for the gun rule | on change | 2026-12-13 | |
| Link preview | share/, src/content/share.js | the page itself | on change | 2026-12-06 | Change the image's file name when the image changes. |
<!-- /upkeep-table -->
