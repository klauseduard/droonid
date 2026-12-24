// The texts that a link preview (Facebook, Messenger, LinkedIn, Slack, Discord) and a search engine show for the public
// page, and the date of the facts. tools/build.mjs writes them into site/index.html only: crawlers need the absolute
// public address, and the preview image exists only on the public servers. The author approves this wording before
// it is published.

/** The main address since 24.12.2026. The page also answers at klauseduard.duckdns.org/droonid/, which was shared first. */
export const PUBLIC_URL = 'https://klauseduard.ee/droonid/';
/** A changed image needs a new file name: Facebook and LinkedIn keep an image by its address. */
export const SHARE_IMAGE = 'share-2026-12-23.jpg';
export const AS_OF = '20.12.2026';

export const SHARE_TITLE = 'Droonid Eesti õhuruumis: kaardid, lennud ja selgitused';
export const SHARE_DESCRIPTION = `Tehisintellekti koostatud interaktiivne ülevaade Ukraina droonidest, mis on eksinud Eesti õhuruumi. Isiklik hobiprojekt; sisu ei ole erialaselt üle vaadatud. Kaitseväe hinnangul eksitab droone peamiselt Venemaa elektrooniline sõjapidamine. Andmed pärinevad avalikest allikatest (seisuga ${AS_OF}).`;
export const SHARE_IMAGE_ALT = 'Eesti kaart droonijuhtumite paikadega, Ust-Luga poole lendav droon ja pealkiri «Droonid Eesti õhuruumis»';
