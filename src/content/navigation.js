// How a long-range drone knows where it is. The author's text, copied from reference/page.html by
// tools/extract-content.cjs. Background knowledge; the page gives no separate source for it.

export const NAV_HOW = "<p>Kaugmaa ründedroon ei ole kaugjuhitav lennuk. Selle teekond sisestatakse enne starti teekonnapunktidena ja droon lendab need ise läbi. Tuhande kilomeetri kaugusele raadiosidet üldjuhul ei peeta, mistõttu ei saa eksinud drooni ka tagasi kutsuda.</p>\n<p>Oma asukoha saab droon kahest allikast. Satelliitnavigatsioon annab täpse asukoha, kuid selle signaal on nõrk ja kergesti segatav. Inertsiaalandur mõõdab kiirendusi ja pöördeid ning arvutab nendest läbitud tee. See ei vaja välist signaali, kuid iga väike mõõteviga liitub eelmistele ja asukohaviga kasvab iga lennuminutiga.</p>\n<p>Segamise vastu kasutatakse mitme elemendiga antenne, mis summutavad segaja suunast tuleva signaali. Need vähendavad segamise mõju, kuid ei kõrvalda seda.</p>";

/** The same text in parts: the route, the link, the two sources of position, the antennas against jamming. */
export const NAV_PLAN = "Kaugmaa ründedroon ei ole kaugjuhitav lennuk. Selle teekond sisestatakse enne starti teekonnapunktidena ja droon lendab need ise läbi.";
export const NAV_LINK = "Tuhande kilomeetri kaugusele raadiosidet üldjuhul ei peeta, mistõttu ei saa eksinud drooni ka tagasi kutsuda.";
export const NAV_POSITION = "Oma asukoha saab droon kahest allikast. Satelliitnavigatsioon annab täpse asukoha, kuid selle signaal on nõrk ja kergesti segatav. Inertsiaalandur mõõdab kiirendusi ja pöördeid ning arvutab nendest läbitud tee. See ei vaja välist signaali, kuid iga väike mõõteviga liitub eelmistele ja asukohaviga kasvab iga lennuminutiga.";
export const NAV_ANTENNA = "Segamise vastu kasutatakse mitme elemendiga antenne, mis summutavad segaja suunast tuleva signaali. Need vähendavad segamise mõju, kuid ei kõrvalda seda.";
