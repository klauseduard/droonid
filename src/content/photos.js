// Photos that illustrate the drone classes, some models and some means of defence in the panel.
//
// Every photo is in the public domain or released under CC0; the licence of each was read through the Wikimedia
// Commons API on 6 December 2026, and src/content/img/README.md gives the basis. A caption states only what the
// file's own description says. Where a photo stands in for a class, the caption says what it actually shows.
// The image files are imported in src/app/photos.js, because node cannot import a .jpg when the tests load this file.

export const PHOTOS = {
  shahed: {
    file: 'shahed136-osad.jpg', w: 640, h: 437, licence: 'Public domain', credit: 'U.S. Navy',
    page: 'https://commons.wikimedia.org/wiki/File:Shahed-136_debris_fragments_from_attack_on_MT_Pacific_Zircon_221122-N-NO146-1003.JPG',
    alt: 'Halli kolmnurkse tiivaga drooni pealtvaade, mille ümber on fotod üksikutest osadest: kütuseluuk, õhurõhutoru, satelliitnavigatsiooni antennid, tiivaservo ja vertikaalstabilisaator.',
    caption: 'USA mereväe joonis osadest, mille mereväe demineerijad kogusid 16. novembril 2022 tankeri Pacific Zircon pardalt. Mereväe hinnangul näitavad need osad, et tankerit ründas Iraanis valmistatud Shahed-136. Joonise sildid on inglise keeles.'
  },
  puma: {
    file: 'puma.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Marine Corps, Brian Bolin Jr.',
    page: 'https://commons.wikimedia.org/wiki/File:US_Navy_sailor_hand_launches_RQ-20_Puma_unmanned_aircraft_in_southern_Finland,_February_2025.jpg',
    alt: 'Talvises maskeeringus sõdur viskab lumisel rannamaastikul käest õhku pika kitsa tiivaga drooni.',
    caption: 'USA mereväelane viskab NATO operatsioonil Baltic Sentry Lõuna-Soomes 24. veebruaril 2025 õhku drooni RQ-20 Puma. Foto on siin luuredroonide näitena; Venemaa Orlan-10 see ei ole.'
  },
  fpv: {
    file: 'fpv.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Army, Tyler Wassmer',
    page: 'https://commons.wikimedia.org/wiki/File:2ID-RUCD,_Marines,_strengthen_lethality_during_FPV_drone_training_(9853488).jpg',
    alt: 'Nelja propelleri ja esikaameraga väike droon transpordikasti peal.',
    caption: 'FPV-droon Neros Archer USA armee ja merejalaväe õppusel Lõuna-Koreas 5. augustil 2026. Lasti ei ole veel kinnitatud.'
  },
  pyydur: {
    file: 'pyydur.jpg', w: 640, h: 360, licence: 'Public domain', credit: 'U.S. Army, Jacob Kohrs',
    page: 'https://commons.wikimedia.org/wiki/File:C-UAS_T3_course_(9394922).jpg',
    alt: 'Kahe sabauimega valge droon kasti peal, juhtmetega akulaadija küljes.',
    caption: 'USA armee teatel laetakse selle droonitõrjesüsteemi akut järgmiseks lennuks. Foto on tehtud mitme riigi droonitõrjekursusel Lipa lähedal Poolas 10. novembril 2025. Kirjeldus süsteemi nime ei anna. Foto on siin teisi droone tõrjuvate droonide näitena.'
  },
  f16: {
    file: 'f16-bap.jpg', w: 640, h: 360, licence: 'CC0', credit: 'Ministerie van Defensie',
    page: 'https://commons.wikimedia.org/wiki/File:J-003_Baltic_Air_Policing_2017.jpg',
    alt: 'Hall hävitaja lendab maastiku ja lennuvälja kohal; tiivaotsas on rakett.',
    caption: 'Hollandi kaitseministeeriumi foto Balti õhuturbe missioonilt Leedus 2017. aastal. Ministeeriumi artikli järgi, millele foto viitab, osalesid missioonil Hollandi F-16-d.'
  },
  hornet: {
    file: 'hornet.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Marine Corps, Dominic Romero',
    page: 'https://commons.wikimedia.org/wiki/File:Missile-armed_McDonnell_Douglas_FA-18C_Hornet_of_VMFA-323_in_flight_off_Southern_California_on_6_March_2019_(190306-M-WI555-0324).JPG',
    alt: 'Hävitaja altvaade kaldes lennul mere kohal; tiibade all ja tiivaotstes on rida rakette.',
    caption: 'USA merejalaväe hävitaja F/A-18C Hornet õppelennul Lõuna-California ranniku lähedal 6. märtsil 2019. Foto on siin rakettide AIM-9 ja AIM-120 näitena; hävitaja ise ei ole F-16. Wikimedia Commonsi kirjelduse järgi on see relvastatud kümne AIM-120 AMRAAM-i ja kahe AIM-9X Sidewinderiga.'
  },
  piorun: {
    file: 'piorun.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Army, Davide Dalla Massara',
    page: 'https://commons.wikimedia.org/wiki/File:Exercise_Shield_2024_(8343265).jpg',
    alt: 'Rakett lendab sinises taevas; põõsastes on kaks sõdurit, ühel neist stardiseade õlal.',
    caption: 'Poola sõdurid lasevad õppusel Shield 24 Horvaatias 12. aprillil 2024 õhku kaasaskantava õhutõrjeraketi Piorun.'
  },
  mistral: {
    file: 'mistral.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Army, Paolo Bovo',
    page: 'https://commons.wikimedia.org/wiki/File:Mistral_3_of_the_Croatian_army.jpg',
    alt: 'Kaks kiivris sõdurit kolmjalal seisva raketiheitja juures mere kaldal.',
    caption: 'Horvaatia sõdurid valmistuvad õppusel Shield 24 Horvaatias 12. aprillil 2024 laskma õhutõrjeraketti Mistral.'
  }
};

/** The photo of each drone class (by its name in TYPES), model (by id in MODELS) and means of defence (by id in LAYERS). */
export const CLASS_PHOTO = { 'Kaugmaa ründedroon': 'shahed', 'Luuredroon': 'puma', 'FPV-ründedroon': 'fpv', 'Püüdurdroon': 'pyydur' };
export const MODEL_PHOTO = { geran2: 'shahed', aim9: 'hornet', aim120: 'hornet' };
export const LAYER_PHOTO = { havitaja: 'f16', piorun: 'piorun', mistral: 'mistral' };

export const PHOTO_LICENCE = { 'Public domain': 'avalik omand', CC0: 'CC0' };
export const PHOTO_WORD = 'Foto';
