// Photos that illustrate the drone classes, some models and some means of defence in the panel.
//
// Every photo is in the public domain, released under CC0, or under CC BY 4.0, which asks for the author, a link to the
// licence and a note of changes; the figure gives all three. The licence of each was read through the Wikimedia
// Commons API on 6 December 2026, and src/content/img/README.md gives the basis. A caption states only what the
// file's own description says. Where a photo stands in for a class, the caption says what it actually shows.
// The image files are imported in src/app/photos.js, because node cannot import a .jpg when the tests load this file.

export const PHOTOS = {
  an196: {
    file: 'an196-kouvola.jpg', w: 640, h: 365, licence: 'Public domain', credit: 'Soome politsei', changed: 'cropped',
    page: 'https://commons.wikimedia.org/wiki/File:Antonov_An-196_Liutyi_in_Kouvola.jpg',
    alt: 'Metsas samblal lebavad musta drooni rusud ja propeller.',
    caption: 'Ukraina drooni An-196 Ljutõi rusud Kouvolas Soomes, 29. märtsil 2026.'
  },
  fp1: {
    file: 'fp1-mspo.jpg', w: 640, h: 427, licence: 'CC BY 4.0', credit: 'KrzysztofPoplawski', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Fire_Point_FP-1_unmanned_aerial_vehicle_at_MSPO_2026_in_Kielce,_Poland.jpg',
    alt: 'Pika sirge tiiva ja kahe sabatalaga hall droon ripub messihalli valgustusraami all.',
    caption: 'Fire Pointi droon FP-1 näitusel MSPO 2026 Kielces Poolas.'
  },
  geran5: {
    file: 'geran5-start.jpg', w: 640, h: 363, licence: 'CC BY 4.0', credit: 'Venemaa presidendi kantselei', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Geran-5_launch_-_9_May_2026.png',
    alt: 'Tumehall sigarikujuline droon sirge tiiva ja kere kohal asuva reaktiivmootoriga kaldus stardirampil.',
    caption: 'Kaader 9. mail 2026 näidatud videoesitlusest: drooni Geran-5 start.'
  },
  gerbera: {
    file: 'gerbera-dpsu.jpg', w: 640, h: 360, licence: 'CC BY 4.0', credit: 'Ukraina riiklik piirivalveteenistus', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:%D0%93%D0%B5%D1%80%D0%B1%D0%B5%D1%80%D0%B0_%D0%BA%D0%BE%D0%BF%D1%96%D1%8F.jpg',
    alt: 'Rohul lebavad drooni rusud: kaks noolekujulist tiivapoolt ja kere, millel on üks vertikaalne stabilisaator.',
    caption: 'Ukraina piirivalve foto 2. augustist 2025. Piirivalve teatel tulistati Sumõ oblastis alla üks Gerbera.'
  },
  orlan: {
    file: 'orlan-mvs.jpg', w: 640, h: 343, licence: 'CC BY 4.0', credit: 'Ukraina siseministeerium', changed: 'cropped',
    page: 'https://commons.wikimedia.org/wiki/File:Russian_drone_shot_down_by_National_Guard_of_Ukraine,_23_April_2022.jpg',
    alt: 'Rohul lebab valge droon, mille ninas on must propeller. Üks tiib on kere küljest lahti ja lebab selle kõrval. Taga on näha sõduri jalad.',
    caption: 'Ukraina siseministeeriumi foto, avaldatud 23. aprillil 2022. Ministeeriumi teatel tulistasid rahvuskaardi sõdurid Vene drooni Orlan Luhanski oblastis käsitulirelvadest alla.'
  },
  sting: {
    file: 'sting-114.jpg', w: 640, h: 426, licence: 'CC BY 4.0', credit: 'Ukraina relvajõudude kindralstaap', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Sting_launch_114th_tobr.jpg',
    alt: 'Sõdur hoiab pilvise taeva taustal üleval väikest silindrilist drooni, millel on kaks lühikest tiiba ja neli propellerit.',
    caption: '114. territoriaalkaitsebrigaadi sõdur laseb õhku püüdurdrooni Sting, 22. juunil 2026.'
  },
  shahedFoto: {
    file: 'shahed-politsei.jpg', w: 640, h: 481, licence: 'CC BY 4.0', credit: 'Ukraina riiklik politsei', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Shahed_drone_in_Dnipropetrovsk_Oblast_(2024-02-09)_01.jpg',
    alt: 'Peaaegu terve valge kolmnurkse tiivaga droon lebab öösel kuivas rohus; taga on sõdur.',
    caption: 'Peaaegu terve Vene droon Geran-2 (Shahed-136) Dnipropetrovski oblastis. Oblasti politsei teatas 9. veebruaril 2024, et õhutõrje oli selle mõni päev varem Venemaa rünnaku ajal alla toonud. Demineerijad kavatsesid lõhkepea eemaldada ja hävitada, asjatundjad aga drooni lahti võtta ja uurida.'
  },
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
  // the photo round of 14.12.2026: each licence read through the Commons API that day; the captions (fifty-fifth
  // language pass) say only what the file's own description says, and a photo that stands in for a class says so
  giraffe: {
    file: 'giraffe-eesti.jpg', w: 640, h: 426, licence: 'Public domain', credit: 'U.S. Army, Alexander Watkins',
    page: 'https://commons.wikimedia.org/wiki/File:Air_Defenders_test_new_command_and_control_systems_during_Digital_Shield_1_0_in_Estonia_(9384761).jpg',
    alt: 'Veoki kasti peal kõrgel mastil olev radariantenn halli taeva taustal.',
    caption: 'Eesti radar Giraffe AMB õppusel Digital Shield 1.0 Eestis 6. novembril 2025. Õppusel katsetati uusi tehnoloogiaid, mille abil saab aktiivsete ja passiivsete andurite andmeid kiiresti Eesti juhtimis- ja teatekeskusele edastada. Foto on siin radari näitena.'
  },
  f35: {
    file: 'f35-amari.jpg', w: 640, h: 426, licence: 'CC BY-SA 4.0', credit: 'Hollandi kaitseministeerium', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Dutch_F-35_fighter_at_%C3%84mari_Air_Base_(20250401gtf1001).jpg',
    alt: 'Hall hävitaja seisab lennuvälja platsil.',
    caption: 'Hollandi hävitaja F-35 Ämari lennubaasis 1. aprillil 2025. Hollandi kaitseministeeriumi teatel tuvastasid F-35-d nelja kuu jooksul NATO idatiival patrullides 23 Vene lennukit.'
  },
  zu23: {
    file: 'zu23-ngu.jpg', w: 640, h: 426, licence: 'CC BY 4.0', credit: 'Ukraina rahvuskaart', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Mobile_groups_of_National_Guard_of_Ukraine_hunt_for_Russian_drones_(2023-12-21)_01.jpg',
    alt: 'Kaheraudse õhutõrjekahuri juures istub kaks sõdurit, seljaga vaataja poole.',
    caption: 'Ukraina rahvuskaardi brigaadi «Rubiž» sõdurid õppusel. Brigaad teatas 2023. aasta detsembris, et tema mobiilsed tulegrupid kaitsevad iga päev Ukraina taevast kamikaze-droonide eest. Foto on siin õhutõrjekahuri näitena.'
  },
  irist: {
    file: 'irist-kills.jpg', w: 640, h: 360, licence: 'CC BY 4.0', credit: 'Ukraina õhuväe väejuhatus «Lääs»', changed: 'resized',
    page: 'https://commons.wikimedia.org/wiki/File:Ukr_af_iris-t_slm_kills.jpg',
    alt: 'Rohelise sõiduki küljel on read valgeid rakettide, tiibrakettide ja droonide siluette.',
    caption: 'Ukraina õhuväe väejuhatuse «Lääs» IRIS-T SLM 30. jaanuaril 2026. Sõiduki küljel on rida rakettide ja droonide siluette. Kaader pärineb väejuhatuse videost, mis räägib õhutõrjeüksuste ja lendurite alla tulistatud sihtmärkidest. Foto on siin IRIS-T SLM-i näitena; Eesti süsteem see ei ole.'
  },
  merops: {
    file: 'merops-start.jpg', w: 640, h: 457, licence: 'Public domain', credit: 'U.S. Army, Jacob Kohrs',
    page: 'https://commons.wikimedia.org/wiki/File:C-UAS_T3_course_(9394919).jpg',
    alt: 'Hallis taevas lendab neljarootoriline droon ja selle all väike tiibadega droon, mis on just stardiseadmest välja lennanud.',
    caption: 'Droonitõrjesüsteem lastakse välja stardiseadmest mitme riigi droonitõrjekursusel Lipa lähedal Poolas 9. novembril 2025. USA armee nimetab sama kursuse teise foto allkirjas drooni MEROPS T3-ks. Foto on siin püüdurdroonide näitena.'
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
    caption: 'USA merejalaväe hävitaja F/A-18C Hornet õppelennul Lõuna-California ranniku lähedal 6. märtsil 2019. USA merejalaväe teatel on see relvastatud kümne AIM-120 AMRAAM-i ja kahe AIM-9X Sidewinderiga. Foto on siin rakettide AIM-9 ja AIM-120 näitena. Hävitaja ise ei ole F-16.'
  },
  piorun: {
    file: 'piorun.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Army, Davide Dalla Massara',
    page: 'https://commons.wikimedia.org/wiki/File:Exercise_Shield_2024_(8343265).jpg',
    alt: 'Rakett lendab sinises taevas; põõsastes on kaks sõdurit, ühel neist laskeseade õlal.',
    caption: 'Poola sõdurid lasevad õppusel Shield 24 Horvaatias 12. aprillil 2024 õhku kaasaskantava õhutõrjeraketi Piorun.'
  },
  mistral: {
    file: 'mistral.jpg', w: 640, h: 427, licence: 'Public domain', credit: 'U.S. Army, Paolo Bovo',
    page: 'https://commons.wikimedia.org/wiki/File:Mistral_3_of_the_Croatian_army.jpg',
    alt: 'Kaks kiivris sõdurit kolmjalal seisva laskeseadme juures mere kaldal.',
    caption: 'Horvaatia sõdurid valmistuvad õppusel Shield 24 Horvaatias 12. aprillil 2024 laskma õhutõrjeraketti Mistral.'
  }
};

/** The photo of each drone class (by its name in TYPES), model (by id in MODELS) and means of defence (by id in LAYERS). */
export const CLASS_PHOTO = { 'Kaugmaa ründedroon': 'shahed', 'Luuredroon': 'puma', 'FPV-ründedroon': 'fpv', 'Püüdurdroon': 'merops' };
/** A model's photos: the first in the panel, the others as small pictures under it. */
export const MODEL_PHOTO = { an196: 'an196', fp1: 'fp1', geran2: ['shahedFoto', 'shahed'], geran5: 'geran5', gerbera: 'gerbera', orlan10: 'orlan', sting: 'sting', aim9: 'hornet', aim120: 'hornet' };
export const LAYER_PHOTO = { iris: 'irist', kahur: 'zu23', puudur: 'merops', seire: 'giraffe', havitaja: ['f35', 'f16'], piorun: 'piorun', mistral: 'mistral' };

export const PHOTO_LICENCE = { 'Public domain': 'avalik omand', CC0: 'CC0', 'CC BY 4.0': 'CC BY 4.0', 'CC BY-SA 4.0': 'CC BY-SA 4.0' };
export const PHOTO_LICENCE_URL = { CC0: 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/' };
/** What was changed in a photo, as the credit line says it. */
export const PHOTO_CHANGED = { resized: 'vähendatud', cropped: 'kärbitud ja vähendatud' };
export const PHOTO_WORD = 'Foto';
/** The lightbox and the small pictures. */
export const PHOTO_UI = { open: 'Ava foto suuremalt', close: 'Sulge', prev: 'Eelmine foto', next: 'Järgmine foto', more: 'Veel fotosid:' };
