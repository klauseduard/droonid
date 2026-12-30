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
   approval. When what is known of a case has changed, write its text anew from
   today's knowledge instead of adding a sentence to the old one. Then search the
   whole page for the old state: settled doubts («tõenäoliselt»), vague words
   («lennuvahend»), views that were overtaken, and dates such as «seni».
3. In the table, set **Last checked** to the day of the check, and write in
   **Notes** what changed, or «no change».
4. When every part with a check interval of 7 days has been checked, set
   `AS_OF` in `src/content/share.js` to the same day. The header shows that date
   as «seisuga …», and the link preview repeats it.
5. Add what is new to `src/content/updates.js` («Viimati lisatud»), dated with
   the day of adding it. The measure: does an earlier reader now know something
   differently? New incidents and new parts belong there, and so do corrected
   facts and important developments in a case. Wording, design and further
   sources for the same statement do not. The first view shows the three entries
   marked `first`; a correction is among them only when it concerns an incident
   in Estonia or changes a main conclusion.
6. Commit with a message that names the iteration, for example «Upkeep,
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
| Incidents in Estonia | Kaardid › Eesti: markers, timeline, incident notes | minister's post, Defence Forces, ERR, prosecutor's office | 7 | 2026-12-27 | 27.12: no new incident 20.–27.12 (ERR feed, mil.ee). Only incidents that an authority confirmed belong here (the author, 26.12). 30.12: pieces washed ashore in Ida-Virumaa are on the map of the Gulf, not here. To check: whether the Internal Security Service has identified the munition that exploded at Valaste on 9.12; no link to a drone is confirmed, so the page does not mention it. |
| Alerts | tab Ohuteavitus | Defence Forces, minister, ERR, kriis.ee | 7 | 2026-12-27 | 27.12: no new alert; count of nine kept; heading and guide dated 27 December. |
| Russia's claims and the answers | Teemad › Süüdistused | Russian MFA and officials, Estonian, Latvian and Lithuanian officials, media | 7 | 2026-12-27 | 27.12: no new claim about Baltic or Finnish airspace found in the Telegram channels of the MFA and Zakharova. |
| Gulf of Finland and Finland | Kaardid › Soome laht | Finnish authorities, Reuters, media | 7 | 2026-12-27 | 27.12: no strike on the ports 12.–26.12 (governor, General Staff, SBU); Häkkänen on the missile (Yle 26.12) says nothing new. Not added: the suspected violation by an aircraft near Porvoo (manned aircraft are outside the scope). |
| Defence: means, shoot-downs, costs | Teemad › Tõrje | Estonian MoD, allied air forces, media | 14 | 2026-12-20 | 20.12: no shoot-down over the Baltic states or Poland after 11.11; light jets now «Kerghävitajad», six in the development plan of 14.12. Not added: Kiltsi EW centre, flight restrictions from 1.1.2027, 2027 budget (not comparable). |
| Incidents in other countries | Kaardid › Euroopa | national authorities, Wikipedia lists, media | 14 | 2026-12-20 | 20.12: Poland 20.11 updated (three Kh-101, prosecutors 22.11); added Rize 29.11, Târnova 9.12, Sulina ships 18.12, Romanian shoot-down 19.12. Borderline, not added: Dorohusk 23.11, Ludza 27.11, Cologne/Bonn 27.11. Small incidents abroad stay out (the author, 27.12): a drone that fell in a field without damage, such as Miętkie-Kolonia in Poland on 26.12, is not added. |
| Air war by region | Kaardid › Ukraina ja Venemaa: marks, chart | Ukraine's Air Force (kpszsu), Russia's MoD (mod_russia) | 30 | 2026-12-13 | Period 1.10.–30.11.2026; data/airwar/*-by-day.json; extend by December or keep. |
| What the strikes hit | Ukraina ja Venemaa: «Mida löögid on tabanud» | OHCHR, HRMMU monthly updates, UN Commission of Inquiry, WHO SSA, UNESCO, IEA via Reuters, Verstka | 30 | 2026-12-13 | HRMMU's November update was not out on 13.12. |
| Drones destroyed by type | Teemad › Ukraina › «Hävitatud droonid tüüpide kaupa» | Air Force monthly summaries (kpszsu, «Протягом <місяця> … знищено»), data/airwar/kpszsu-monthly.csv | 30 | 2026-12-20 | January 2025 to November 2026; four months not found. Add each month when the summary appears (4–10 days after the month ends); keep the jet split and the decoy note. |
| Russia's launch directions | Kaardid › Regioon: amber arrows | Ukraine's Air Force morning statements | 30 | 2026-12-13 | Period 1.10.–30.11.2026. |
| The war by month, port strikes | Teemad › Ukraina | HRMMU, Ukraine's Air Force, media | 30 | 2026-12-06 | 20.12: port strikes checked (Ust-Luga 11.12 added to the axis); monthly figures not checked. |
| Occupied area | Kaardid › Ukraina ja Venemaa: grey area | VIINA | 30 | 2026-12-06 | Data of 4.12.2026. |
| Nuclear plants | Ukraina ja Venemaa: icons | IAEA reports to the Board (GOV/…), INFCIRC notes, General Conference records | 90 | 2026-12-13 | Last report read: GOV/2026/65, to 11.11.2026. The IAEA publishes one before each Board meeting. |
| GNSS interference and Kaliningrad | Ukraina ja Venemaa: Kaliningrad's card | ICAO, ITU Radio Regulations Board, Lithuanian RRT | 90 | 2026-12-13 | |
| Drone types and models | Teemad › Droonitüübid | manufacturers, analysts, media; photo licences | 90 | 2026-12-06 | |
| Navigation, jamming, the example flights | Teemad › Lennu kulg, Drooni sees; Lennud | Defence Forces' article, minister's post | on change | 2026-12-06 | The model's rules and assumptions; tab Eeldused. |
| Border zone | Teemad › Radar ja kahur | invented terrain; minister's post for the gun rule | on change | 2026-12-13 | |
| Link preview | share/, src/content/share.js | the page itself | on change | 2026-12-06 | Change the image's file name when the image changes. |
<!-- /upkeep-table -->
