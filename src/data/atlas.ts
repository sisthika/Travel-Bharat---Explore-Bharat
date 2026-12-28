import {
  RAW_REGIONS,
  STITCH_IMAGES,
  type RawRegion,
  type RegionZone,
  type TravelCategory,
} from './regions.generated';

export type { RegionZone, TravelCategory, RegionType } from './regions.generated';
export { STITCH_IMAGES };

export interface RegionDossier extends RawRegion {
  overview: string;
  bestTime: string;
  languages: string;
  cuisine: string;
  craft: string;
  climateNote: string;
  coordinates: string;
  mapsUrl: string;
  attractions: Array<{ name: string; description: string }>;
}

interface DossierExtra {
  overview: string;
  bestTime: string;
  languages: string;
  cuisine: string;
  craft: string;
  climateNote: string;
  coordinates: string;
  attractions: Array<{ name: string; description: string }>;
}

const DOSSIER_EXTRAS: Record<string, DossierExtra> = {
  'andhra-pradesh': {
    overview: 'Stretching along the Bay of Bengal from the Eastern Ghats coffee valleys to sacred temple hills, Andhra Pradesh blends maritime trade history with living classical dance and bold coastal gastronomy.',
    bestTime: 'October to March',
    languages: 'Telugu, Urdu, English',
    cuisine: 'Gongura pachadi, Pesarattu, Hyderabadi-influenced coastal curries',
    craft: 'Kalamkari hand-painted textiles & Kondapalli wooden toys',
    climateNote: 'Tropical coastal summers; cool misty mornings in Araku Valley.',
    coordinates: '15.91° N, 79.74° E',
    attractions: [
      { name: 'Tirumala Venkateswara Temple', description: 'Ancient Dravidian hill shrine drawing pilgrims across the Seshachalam range.' },
      { name: 'Araku Valley', description: 'Mist-wrapped Eastern Ghats plateau known for tribal coffee estates and waterfalls.' },
      { name: 'Borra Caves', description: 'Million-year-old limestone karst formations descending into the Ananthagiri hills.' },
    ],
  },
  'arunachal-pradesh': {
    overview: 'Known as the Land of the Dawn-Lit Mountains, Arunachal Pradesh rises from subtropical river valleys to snowbound Buddhist passes where orchid forests and Apatani bamboo villages endure.',
    bestTime: 'October to April',
    languages: 'Nyishi, Adi, Monpa, Apatani, English',
    cuisine: 'Thukpa, Bamboo shoot curries, Pika pila & millet apong',
    craft: 'Monpa handmade paper, cane weaving & wood mask carving',
    climateNote: 'Alpine chill above 3,000 m; monsoon rains peak June to September.',
    coordinates: '28.21° N, 94.72° E',
    attractions: [
      { name: 'Tawang Monastery', description: 'India’s largest Buddhist monastery overlooking the dramatic Tawang Chu valley.' },
      { name: 'Ziro Valley', description: 'Highland rice plateau framed by pine ridges and indigenous Apatani hamlets.' },
      { name: 'Sela Pass', description: 'High-altitude Himalayan gateway beside frozen glacial lakes and prayer flags.' },
    ],
  },
  assam: {
    overview: 'Anchored by the braided Brahmaputra river, Assam pairs floodplains sheltering the greater one-horned rhinoceros with emerald tea estates, Vaishnava river-island monasteries, and golden muga silk looms.',
    bestTime: 'November to April',
    languages: 'Assamese, Bodo, Bengali',
    cuisine: 'Khar, Masor tenga, Pitha & Assam orthodox black tea',
    craft: 'Muga golden silk weaving, Sarthebari bell-metal & bamboo masks',
    climateNote: 'Pleasant dry winters ideal for wildlife safaris; lush monsoon summers.',
    coordinates: '26.20° N, 92.93° E',
    attractions: [
      { name: 'Kaziranga National Park', description: 'Tall elephant-grass floodplains home to two-thirds of the world’s one-horned rhinos.' },
      { name: 'Majuli River Island', description: 'World’s largest inhabited river island preserving neo-Vaishnava satras and mask art.' },
      { name: 'Kamakhya Temple', description: 'Hilltop Shakti Peetha overlooking Guwahati and the sweeping Brahmaputra.' },
    ],
  },
  bihar: {
    overview: 'Cradle of ancient learning and contemplative traditions, Bihar traces the footsteps of the Buddha and Mahavira through monastic universities, sandstone pillars, and historic river cities.',
    bestTime: 'October to March',
    languages: 'Hindi, Maithili, Bhojpuri, Magahi, Urdu',
    cuisine: 'Litti chokha, Khaja, Sattu paratha & Thekua',
    craft: 'Madhubani (Mithila) painting, Bhagalpuri tussar silk & Sikki grass work',
    climateNote: 'Crisp sunny winters across the Gangetic plains; warm springs.',
    coordinates: '25.09° N, 85.31° E',
    attractions: [
      { name: 'Mahabodhi Temple', description: 'UNESCO brick-and-stone stupa beside the sacred Bodhi Tree in Bodh Gaya.' },
      { name: 'Nalanda Mahavihara', description: 'Ruined monastic university dating back to the 5th century CE.' },
      { name: 'Rajgir Hills', description: 'Ring of wooded hills enclosing hot springs and ancient Buddhist shrines.' },
    ],
  },
  chhattisgarh: {
    overview: 'Forested plateaus, plunging horseshoe waterfalls, and deep indigenous heritage define Chhattisgarh—a quiet heartland of terracotta shrines, sal jungles, and living bell-metal sculpture.',
    bestTime: 'October to March',
    languages: 'Chhattisgarhi, Hindi, Gondi, Halbi',
    cuisine: 'Fara, Chila, Muthia & Aamat seasonal stew',
    craft: 'Dhokra lost-wax bronze casting, Bastar wrought iron & Kosa silk',
    climateNote: 'Waterfalls run fullest September to November; mild dry winters.',
    coordinates: '21.27° N, 81.86° E',
    attractions: [
      { name: 'Chitrakote Falls', description: 'Broad horseshoe cascade plunging nearly 30 meters on the Indravati River.' },
      { name: 'Sirpur Archaeological Site', description: 'Ancient 6th-century brick temple and Buddhist vihara complex.' },
      { name: 'Kanger Valley National Park', description: 'Dense deciduous forest concealing stalactite caves and emerald streams.' },
    ],
  },
  goa: {
    overview: 'Where Konkan laterite villages meet the Arabian Sea, Goa weaves sunlit beaches, spice plantations, and whitewashed baroque churches into a unhurried coastal culture.',
    bestTime: 'November to February',
    languages: 'Konkani, Marathi, English, Portuguese (heritage)',
    cuisine: 'Goan fish curry, Bebinca, Xacuti & Poi bread',
    craft: 'Azulejo hand-painted tiles, Kunbi weave & bamboo basketry',
    climateNote: 'Dry sunlit coastal breeze in winter; dramatic emerald monsoons.',
    coordinates: '15.29° N, 74.12° E',
    attractions: [
      { name: 'Basilica of Bom Jesus', description: 'UNESCO baroque church in Old Goa constructed of unplastered red laterite.' },
      { name: 'Fontainhas Latin Quarter', description: 'Ochre-walled Panaji lanes lined with tiled balconies and heritage chapels.' },
      { name: 'Dudhsagar Falls', description: 'Four-tiered cascade tumbling through the forested Bhagwan Mahaveer sanctuary.' },
    ],
  },
  gujarat: {
    overview: 'From the shimmering salt expanse of the Rann of Kutch to Asiatic lion forests and carved stepwells, Gujarat unites maritime mercantile heritage with vivid textile and architectural traditions.',
    bestTime: 'November to February',
    languages: 'Gujarati, Hindi, Kutchi',
    cuisine: 'Gujarati thali, Dhokla, Undhiyu & Khandvi',
    craft: 'Ajrakh block print, Patan Patola double-ikat silk & Bandhani tie-dye',
    climateNote: 'Arid crisp winters; ideal salt-desert skies under the full moon.',
    coordinates: '22.25° N, 71.19° E',
    attractions: [
      { name: 'Great Rann of Kutch', description: 'Seasonal white salt desert stretching seamlessly to the winter horizon.' },
      { name: 'Rani ki Vav', description: 'Elaborate subterranean stepwell carved with hundreds of mythological panels.' },
      { name: 'Gir National Park', description: 'Dry teak scrublands preserving the world’s last wild Asiatic lions.' },
    ],
  },
  haryana: {
    overview: 'Across fertile plains north of Delhi, Haryana connects ancient epic geography at Kurukshetra with Mughal terraced gardens, rural heritage inns, and vibrant agricultural traditions.',
    bestTime: 'October to March',
    languages: 'Haryanvi, Hindi, Punjabi',
    cuisine: 'Bajra khichdi, Kadhi pakora, Churma & Lassi',
    craft: 'Phulkari embroidery, terracotta pottery & handwoven durries',
    climateNote: 'Cool pleasant winters; bright dry spring days.',
    coordinates: '29.05° N, 76.08° E',
    attractions: [
      { name: 'Brahma Sarovar, Kurukshetra', description: 'Vast sacred water tank framed by historic ghats and stone shrines.' },
      { name: 'Pinjore Gardens', description: 'Seven-tiered Mughal terraced gardens framed by Shivalik foothills.' },
      { name: 'Sultanpur National Park', description: 'Winter wetland sanctuary hosting migratory waterfowl.' },
    ],
  },
  'himachal-pradesh': {
    overview: 'Rising from cedar-scented hill towns to the cold mountain deserts of Spiti and Kinnaur, Himachal Pradesh bridges colonial ridge promenades with centuries-old Tibetan gompas.',
    bestTime: 'March to June & September to November',
    languages: 'Hindi, Pahari, Kangri, Tibetan',
    cuisine: 'Dham feast, Siddu, Chana madra & Babru',
    craft: 'Kullu & Kinnauri wool shawls, Chamba Rumal & Kangra miniature painting',
    climateNote: 'Crisp mountain summers; high passes close under winter snow.',
    coordinates: '31.10° N, 77.17° E',
    attractions: [
      { name: 'Key Monastery, Spiti', description: 'Tiered whitewashed gompa perched dramatically above the Spiti riverbed.' },
      { name: 'Chandratal Lake', description: 'Crescent alpine tarn reflecting rugged Himalayan scree and bright sky.' },
      { name: 'Great Himalayan National Park', description: 'Protected glacial valleys and deodar forests above Kullu.' },
    ],
  },
  jharkhand: {
    overview: 'Meaning "Land of Forests," Jharkhand spreads across the Chota Nagpur plateau with dramatic granite waterfalls, sal woodlands, ancient rock art, and deep tribal craft traditions.',
    bestTime: 'October to March',
    languages: 'Hindi, Santali, Mundari, Ho, Nagpuri',
    cuisine: 'Dhuska, Litti, Rugra mushroom curry & Handia',
    craft: 'Sohrai & Khovar mural painting, Paitkar scrolls & Dokra metalwork',
    climateNote: 'Pleasant elevated plateau climate; waterfalls thunder after monsoon.',
    coordinates: '23.61° N, 85.27° E',
    attractions: [
      { name: 'Hundru Falls', description: 'Ninety-eight-meter Subarnarekha cascade carving smooth rocky gorges.' },
      { name: 'Betla National Park', description: 'Sal forest wildlife reserve sheltering elephants, bison, and old forts.' },
      { name: 'Baidyanath Dham, Deoghar', description: 'Historic Jyotirlinga temple complex surrounded by stone shrines.' },
    ],
  },
  karnataka: {
    overview: 'From Hampi’s granite boulder ruins and Hoysala star-shaped temples to misty Western Ghats coffee estates, Karnataka spans royal courts, ancient stone architecture, and coastline.',
    bestTime: 'October to March',
    languages: 'Kannada, Tulu, Konkani, Kodava',
    cuisine: 'Bisi bele bath, Neer dosa, Mysore pak & Coorg filter coffee',
    craft: 'Channapatna lacquer toys, Mysore silk & Bidriware silver inlay',
    climateNote: 'Cool elevated plateau weather; lush monsoon hills in Coorg.',
    coordinates: '15.31° N, 75.71° E',
    attractions: [
      { name: 'Hampi Vijayanagara Ruins', description: 'UNESCO boulder-strewn capital with stone chariots and musical pillars.' },
      { name: 'Mysuru Palace', description: 'Indo-Saracenic royal residence celebrated for carved halls and courtyard murals.' },
      { name: 'Belur & Halebidu', description: 'Intricately sculpted Hoysala temples carved from fine soapstone.' },
    ],
  },
  kerala: {
    overview: 'Bounded by the Malabar coast and cardamom hills, Kerala unfolds slowly along palm-fringed backwaters, spice ports, high tea ridges, and classical Kathakali theatres.',
    bestTime: 'September to March',
    languages: 'Malayalam, English',
    cuisine: 'Sadya banana-leaf feast, Appam & stew, Karimeen pollichathu',
    craft: 'Kasavu gold-bordered cotton, Aranmula metal mirrors & coir craft',
    climateNote: 'Pleasant breezy winters; rejuvenating monsoon showers June to August.',
    coordinates: '10.85° N, 76.27° E',
    attractions: [
      { name: 'Alappuzha Backwaters', description: 'Network of tranquil brackish canals navigated by hand-stitched kettuvallams.' },
      { name: 'Fort Kochi', description: 'Historic spice harbour with cantilevered fishing nets and merchant bungalows.' },
      { name: 'Munnar Tea Estates', description: 'Rolling mist-covered Western Ghats slopes carpeted in manicured tea rows.' },
    ],
  },
  'madhya-pradesh': {
    overview: 'At the geographic heart of India, Madhya Pradesh preserves sweeping Vindhya sandstone plateaus, prehistoric rock shelters, sculptural temple complexes, and storied tiger reserves.',
    bestTime: 'October to March',
    languages: 'Hindi, Malwi, Bundeli, Gondi',
    cuisine: 'Poha jalebi, Dal bafla, Bhutte ka kees & Seekh delicacies',
    craft: 'Chanderi & Maheshwari weaves, Gond painting & Bagh block printing',
    climateNote: 'Crisp sunny winters ideal for heritage walks and forest drives.',
    coordinates: '22.97° N, 78.65° E',
    attractions: [
      { name: 'Khajuraho Monuments', description: 'Chandela sandstone spires celebrated for luminous medieval relief sculpture.' },
      { name: 'Sanchi Stupa', description: 'Great hemispherical stone stupa preserving finely carved torana gateways.' },
      { name: 'Orchha Cenotaphs', description: 'Bundela riverside chhatris rising above the boulder-strewn Betwa River.' },
    ],
  },
  maharashtra: {
    overview: 'Spanning Sahyadri hill forts, ancient rock-cut cave sanctuaries, Deccan vineyards, and the cosmopolitan harbour of Mumbai, Maharashtra unites coastal energy with timeless stonework.',
    bestTime: 'October to March',
    languages: 'Marathi, Hindi, English',
    cuisine: 'Puran poli, Misal pav, Sol kadhi & Modak',
    craft: 'Paithani silk sarees, Warli tribal painting & Kolhapuri leatherwork',
    climateNote: 'Dry breezy coastal winters; dramatic green Sahyadri cliffs in monsoon.',
    coordinates: '19.75° N, 75.71° E',
    attractions: [
      { name: 'Ajanta & Ellora Caves', description: 'UNESCO rock-cut Buddhist, Hindu, and Jain sanctuaries carved into basalt cliffs.' },
      { name: 'Gateway of India', description: 'Basalt arch overlooking Mumbai Harbour and historic harbourfront promenades.' },
      { name: 'Raigad & Sahyadri Forts', description: 'Dramatic mountain citadels tracing Maratha architectural ingenuity.' },
    ],
  },
  manipur: {
    overview: 'Set inside a ringed emerald valley of the Eastern Himalayas, Manipur is renowned for the floating biomass islands of Loktak Lake, classical Raas Leela dance, and graceful handloom craft.',
    bestTime: 'October to March',
    languages: 'Meiteilon (Manipuri), English',
    cuisine: 'Eromba, Singju, Kangshoi & Chak-hao black rice pudding',
    craft: 'Moibung & Phanek handloom weaving, Longpi black pottery & cane craft',
    climateNote: 'Cool valley winters and clear skies over Loktak Lake.',
    coordinates: '24.66° N, 93.90° E',
    attractions: [
      { name: 'Loktak Lake', description: 'Freshwater lake dotted with floating phumdi rings and fishing canoes.' },
      { name: 'Keibul Lamjao National Park', description: 'World’s only floating national park and refuge of the Sangai deer.' },
      { name: 'Kangla Fort', description: 'Historic moat-ringed seat of the ancient kings of Manipur in Imphal.' },
    ],
  },
  meghalaya: {
    overview: 'Cloud-draped limestone plateaus and deep rainforest canyons define Meghalaya—the "Abode of Clouds"—where Khasi communities patiently weave living bridges from banyan roots.',
    bestTime: 'October to May',
    languages: 'Khasi, Garo, Pnar, English',
    cuisine: 'Jadoh, Dohneiiong, Nakham & wild forest honey',
    craft: 'Cane & bamboo mats, Eri silk weaving & carved Khasi drums',
    climateNote: 'Lush mist throughout the year; crystal-clear rivers in autumn and winter.',
    coordinates: '25.46° N, 91.36° E',
    attractions: [
      { name: 'Nongriat Double-Decker Root Bridge', description: 'Generations-old living bridge trained across rushing rainforest streams.' },
      { name: 'Dawki & Umngot River', description: 'Remarkably clear emerald river gliding through rocky foothills.' },
      { name: 'Nohkalikai Falls', description: 'Plunging cliff waterfall framed by the dramatic Sohra plateau.' },
    ],
  },
  mizoram: {
    overview: 'Steep parallel ridges carpeted in bamboo groves and cloud forest shape Mizoram, known for community warmth, bright woven puan textiles, and unhurried mountain panoramas.',
    bestTime: 'October to March',
    languages: 'Mizo, English',
    cuisine: 'Bai vegetable stew, Vawksa rep, Koat pitha & bamboo shoots',
    craft: 'Handwoven Mizo Puan textiles & intricate bamboo hats',
    climateNote: 'Mild hill air and clear distant ridge horizons through winter.',
    coordinates: '23.16° N, 92.93° E',
    attractions: [
      { name: 'Phawngpui Blue Mountain', description: 'Highest peak in Mizoram sheltering orchids, rhododendrons, and cliff paths.' },
      { name: 'Reiek Heritage Village', description: 'Traditional Mizo hilltop village overlooking the rolling Aizawl ridges.' },
      { name: 'Vantawng Falls', description: 'Two-tiered cascade descending through dense green bamboo valleys.' },
    ],
  },
  nagaland: {
    overview: 'Rugged mist-wrapped ranges, terraced hillside villages, and resilient tribal storytelling give Nagaland a distinctive cultural rhythm—culminating each December in the Hornbill gathering.',
    bestTime: 'October to May',
    languages: 'English, Nagamese, Ao, Angami, Konyak',
    cuisine: 'Smoked pork with axone, Bamboo shoot curry & Galho rice porridge',
    craft: 'Geometric Naga shawls, woodcarving & bead necklaces',
    climateNote: 'Crisp mountain air; Dzukou Valley lilies bloom in early summer.',
    coordinates: '26.15° N, 94.56° E',
    attractions: [
      { name: 'Dzukou Valley', description: 'High-altitude amphitheatre of sculpted bamboo hills and winding streams.' },
      { name: 'Kisama Heritage Village', description: 'Living architectural showcase of traditional morung halls near Kohima.' },
      { name: 'Khonoma Green Village', description: 'Historic terraced Angami village pioneering community forest conservation.' },
    ],
  },
  odisha: {
    overview: 'Along the serene Bay of Bengal, Odisha links grand Kalinga sandstone temples and palm-shaded lakes with classical Odissi dance, silver filigree, and delicate palm-leaf engraving.',
    bestTime: 'October to March',
    languages: 'Odia, Hindi, English',
    cuisine: 'Dalma, Pakhala bhata, Chhena poda & Rasagola',
    craft: 'Pattachitra scroll painting, Ikat Sambalpuri weave & Cuttack silver filigree',
    climateNote: 'Mild coastal winters; migratory birds throng Chilika November to February.',
    coordinates: '20.95° N, 85.09° E',
    attractions: [
      { name: 'Konark Sun Temple', description: 'UNESCO 13th-century stone monument sculpted as Surya’s celestial chariot.' },
      { name: 'Chilika Lake', description: 'Asia’s largest brackish lagoon sheltering Irrawaddy dolphins and winter birds.' },
      { name: 'Old Town Bhubaneswar', description: 'Dense concentration of curved Kalinga rekha-deula sandstone shrines.' },
    ],
  },
  punjab: {
    overview: 'Land of five rivers, golden mustard fields, and unmatched hospitality, Punjab centers on the contemplative serenity of Harmandir Sahib and robust agrarian culinary traditions.',
    bestTime: 'October to March',
    languages: 'Punjabi, Hindi, English',
    cuisine: 'Sarson da saag & makki di roti, Amritsari kulcha & Lassi',
    craft: 'Phulkari embroidered dupattas, Punjabi juttis & Patiala parandas',
    climateNote: 'Crisp sunny days and cool evenings ideal for heritage walks.',
    coordinates: '31.14° N, 75.34° E',
    attractions: [
      { name: 'Sri Harmandir Sahib', description: 'Gilded Sikh sanctum floating in the Amrit Sarovar pool in Amritsar.' },
      { name: 'Anandpur Sahib', description: 'Historic foothill city housing Virasat-e-Khalsa museum architecture.' },
      { name: 'Qila Mubarak, Patiala', description: 'Sprawling Sikh royal fort complex blending Rajput and Mughal arches.' },
    ],
  },
  rajasthan: {
    overview: 'Hilltop sandstone citadels, frescoed havelis, mirrored courtyards, and the sweeping dunes of the Thar Desert make Rajasthan an enduring masterclass in desert architecture and craft.',
    bestTime: 'October to March',
    languages: 'Rajasthani, Hindi, Marwari, Mewari',
    cuisine: 'Dal baati churma, Ker sangri, Gatte ki sabzi & Ghewar',
    craft: 'Bagru & Sanganer block prints, Blue Pottery, Pichwai & Kundan jewelry',
    climateNote: 'Bright warm winter days and cool desert nights under clear skies.',
    coordinates: '27.02° N, 74.21° E',
    attractions: [
      { name: 'Hawa Mahal & Amber Fort', description: 'Iconic rose-sandstone latticework palace and hilltop Rajput citadel in Jaipur.' },
      { name: 'Mehrangarh & Blue City', description: 'Towering Jodhpur fortress rising directly above indigo-washed lanes.' },
      { name: 'Jaisalmer Fort', description: 'Living golden-sandstone citadel perched on Trikuta Hill overlooking the Thar.' },
    ],
  },
  sikkim: {
    overview: 'Tucked beneath the towering massif of Khangchendzonga, Sikkim rises rapidly from subtropical cardamom valleys to rhododendron ridges, prayer-flag lakes, and quiet Tibetan monasteries.',
    bestTime: 'March to May & October to December',
    languages: 'Nepali, Bhutia, Lepcha, English',
    cuisine: 'Momos, Gundruk soup, Kinema & Tongba millet brew',
    craft: 'Thangka scroll painting, Lepcha woven bags & hand-knotted wool carpets',
    climateNote: 'Crisp mountain visibility in spring and autumn; snow above 3,500 m.',
    coordinates: '27.53° N, 88.51° E',
    attractions: [
      { name: 'Tsomgo Lake', description: 'Glacial high-altitude lake reflecting sharp peaks and shifting cloud bands.' },
      { name: 'Rumtek Monastery', description: 'Important Kagyu Buddhist centre framed by forested Gangtok hillsides.' },
      { name: 'Yumthang Valley', description: 'Alpine valley of hot springs and spring rhododendron blooms.' },
    ],
  },
  'tamil-nadu': {
    overview: 'Anchored by towering polychrome temple gopurams, bronze-casting guilds, Coromandel shore monuments, and misty Nilgiri hills, Tamil Nadu preserves one of the world’s longest living architectural lineages.',
    bestTime: 'November to March',
    languages: 'Tamil, English',
    cuisine: 'Idli sambar, Chettinad pepper dishes, Pongal & filter coffee',
    craft: 'Kanchipuram mulberry silk, Swamimalai lost-wax bronzes & Thanjavur art',
    climateNote: 'Pleasant breezy winter months ideal for exploring stone temple towns.',
    coordinates: '11.12° N, 78.65° E',
    attractions: [
      { name: 'Meenakshi Amman Temple', description: 'Historic Madurai complex crowned by fourteen intricately sculpted gopurams.' },
      { name: 'Brihadisvara Temple, Thanjavur', description: 'Monumental Chola granite temple crowned by a soaring monolithic vimana.' },
      { name: 'Mahabalipuram Shore Temple', description: '7th-century rock-cut rathas and coastal shrines facing the Bay of Bengal.' },
    ],
  },
  telangana: {
    overview: 'Across the granite-boulder Deccan plateau, Telangana bridges Indo-Islamic minarets and lake forts with Kakatiya star-plan stonework and vibrant handloom traditions.',
    bestTime: 'October to March',
    languages: 'Telugu, Urdu, English',
    cuisine: 'Hyderabadi biryani, Haleem, Mirchi ka salan & Sarva pindi',
    craft: 'Pochampally Ikat weave, Nirmal wooden toys & Karimnagar silver filigree',
    climateNote: 'Mild dry Deccan winters suitable for fort climbs and evening walks.',
    coordinates: '18.11° N, 79.01° E',
    attractions: [
      { name: 'Charminar & Old City', description: 'Iconic four-minaret granite arch rising beside historic bangle and pearl bazaars.' },
      { name: 'Golconda Fort', description: 'Acoustic granite citadel commanding panoramic views across Hyderabad.' },
      { name: 'Ramappa Temple', description: 'UNESCO Kakatiya temple crafted from finely carved floating bricks and dark basalt.' },
    ],
  },
  tripura: {
    overview: 'Hill-framed valleys, royal whitewater palaces, and ancient rock-cut cliff reliefs lend Tripura a serene, storied presence in India’s northeastern corner.',
    bestTime: 'October to March',
    languages: 'Bengali, Kokborok, English',
    cuisine: 'Mui borok, Gudok, Panch phoron tarkari & bamboo shoots',
    craft: 'Risa handwoven cloth, split bamboo lampshades & cane furniture',
    climateNote: 'Mild winters and lush green monsoon valleys.',
    coordinates: '23.94° N, 91.98° E',
    attractions: [
      { name: 'Neermahal Palace', description: 'White Indo-Mughal water palace floating in the center of Rudrasagar Lake.' },
      { name: 'Unakoti Rock Carvings', description: 'Massive hillside bas-reliefs sculpted amidst mossy bamboo ravines.' },
      { name: 'Ujjayanta Palace', description: 'Former royal palace surrounded by formal gardens and twin domes in Agartala.' },
    ],
  },
  'uttar-pradesh': {
    overview: 'Tracing the sacred arcs of the Ganga and Yamuna, Uttar Pradesh holds India’s highest concentration of classical architecture—from Mughal marble geometry to timeless dawn ghats and nawabi gardens.',
    bestTime: 'October to March',
    languages: 'Hindi, Urdu, Awadhi, Braj Bhasha',
    cuisine: 'Awadhi biryani, Bedmi puri, Chaats & Banarasi paan',
    craft: 'Banarasi silk brocade, Chikankari whitework embroidery & brassware',
    climateNote: 'Crisp sunlit winter mornings; mist-shrouded dawns along Varanasi.',
    coordinates: '26.84° N, 80.94° E',
    attractions: [
      { name: 'Taj Mahal, Agra', description: 'Ivory-white Makrana marble mausoleum famed for symmetrical gardens and pietra dura.' },
      { name: 'Varanasi Ganga Ghats', description: 'Historic crescent of stone river steps alive with dawn rowing and evening aarti.' },
      { name: 'Fatehpur Sikri', description: 'Red sandstone imperial capital built around vast vaulted courtyards.' },
    ],
  },
  uttarakhand: {
    overview: 'Spanning glacial Himalayan riverheads, alpine wildflower meadows, and terraced Kumaon villages, Uttarakhand unites high-altitude pilgrimage routes with tranquil forest retreats.',
    bestTime: 'March to June & September to November',
    languages: 'Hindi, Garhwali, Kumaoni, English',
    cuisine: 'Kafuli, Aloo ke gutke, Bhatt ki churkani & Bal mithai',
    craft: 'Aipan ritual geometric art, ringal bamboo craft & pichora veils',
    climateNote: 'Alpine wildflower peaks July–September; crisp clear views in October.',
    coordinates: '30.06° N, 79.01° E',
    attractions: [
      { name: 'Valley of Flowers', description: 'High-altitude UNESCO biosphere meadow bursting with seasonal Himalayan flora.' },
      { name: 'Rishikesh & Ganga Foothills', description: 'Suspension bridges, quiet riverbanks, and forested ashram terraces.' },
      { name: 'Nainital & Kumaon Lakes', description: 'Emerald mountain lakes framed by oak ridges and timber-verandah cottages.' },
    ],
  },
  'west-bengal': {
    overview: 'Running from misty Darjeeling tea gardens beneath Khangchendzonga down through terracotta temple towns and Kolkata’s literary avenues to the tidal mangroves of the Sundarbans.',
    bestTime: 'October to March',
    languages: 'Bengali, Nepali, English',
    cuisine: 'Machher jhol, Shukto, Mishti doi & Darjeeling first-flush tea',
    craft: 'Kantha stitched textiles, Bankura terracotta horses & Baluchari sarees',
    climateNote: 'Crisp cultural autumn season; cool mountain air in Darjeeling.',
    coordinates: '22.98° N, 87.85° E',
    attractions: [
      { name: 'Darjeeling Himalayan Hills', description: 'High tea terraces and historic narrow-gauge railway facing snow-clad peaks.' },
      { name: 'Sundarbans Mangrove Delta', description: 'World’s largest tidal mangrove forest threaded by winding estuaries.' },
      { name: 'Bishnupur Terracotta Temples', description: '17th-century curved bangla-roof shrines adorned with epic clay panels.' },
    ],
  },
  'andaman-and-nicobar-islands': {
    overview: 'An emerald archipelago scattered across the Bay of Bengal, uniting crescent white-sand beaches, sheltered coral reefs, dense rainforest trails, and poignant maritime history.',
    bestTime: 'November to April',
    languages: 'Hindi, Bengali, Tamil, Nicobarese, English',
    cuisine: 'Grilled reef seafood, Coconut prawn curry & tropical fruits',
    craft: 'Shell inlay work, palm-leaf basketry & carved padauk wood',
    climateNote: 'Calm crystalline waters ideal for diving and island ferries.',
    coordinates: '11.74° N, 92.65° E',
    attractions: [
      { name: 'Radhanagar Beach', description: 'Sweeping white-sand crescent framed by towering tropical rainforest on Swaraj Dweep.' },
      { name: 'Cellular Jail, Sri Vijaya Puram', description: 'Restored coastal heritage memorial tracing India’s independence movement.' },
      { name: 'Neil Island Coral Gardens', description: 'Quiet shallow reef lagoons and natural limestone sea arches.' },
    ],
  },
  chandigarh: {
    overview: 'Conceived as an ordered modernist garden city at the foot of the Shivaliks, Chandigarh pairs Le Corbusier’s monumental concrete civic geometry with tranquil lakes and sculpted gardens.',
    bestTime: 'October to March',
    languages: 'Punjabi, Hindi, English',
    cuisine: 'Chole bhature, Tandoori platters & refreshing sweet lassi',
    craft: 'Modernist architectural heritage & reclaimed ceramic sculpture',
    climateNote: 'Pleasant tree-lined boulevards throughout the cool winter season.',
    coordinates: '30.73° N, 76.77° E',
    attractions: [
      { name: 'Capitol Complex', description: 'UNESCO modernist ensemble including the Open Hand Monument and High Court.' },
      { name: 'Nek Chand Rock Garden', description: 'Whimsical terraced courtyard labyrinth built entirely from reclaimed materials.' },
      { name: 'Sukhna Lake', description: 'Calm rain-fed promenade lake framed by the distant Shivalik ridges.' },
    ],
  },
  'dadra-and-nagar-haveli-and-daman-and-diu': {
    overview: 'Uniting coastal Portuguese sea forts and palm-lined coves on the Arabian Sea with inland forest sanctuaries near the Western Ghats.',
    bestTime: 'October to March',
    languages: 'Gujarati, Hindi, Marathi, English',
    cuisine: 'Seafood vindaloo, Coastal fish curry & Khichdi',
    craft: 'Warli folk painting, bamboo weaving & seashell artistry',
    climateNote: 'Gentle winter sea breezes along the rocky Diu shoreline.',
    coordinates: '20.18° N, 73.01° E',
    attractions: [
      { name: 'Diu Fort', description: '16th-century sea-girt stone bastion overlooking rugged limestone cliffs.' },
      { name: 'Nagoa Beach', description: 'Horseshoe cove fringed by branching Hoka palms.' },
      { name: 'Moti Daman Ramparts', description: 'Quiet cobbled streets enclosing historic churches and shaded squares.' },
    ],
  },
  delhi: {
    overview: 'Layered across seven historic citadels along the Yamuna, Delhi seamlessly juxtaposes sandstone sultanate tombs and lively Old Delhi spice lanes with serene Lutyens avenues.',
    bestTime: 'October to March',
    languages: 'Hindi, Urdu, Punjabi, English',
    cuisine: 'Paranthe Wali Gali flatbreads, Nihari, Chaat & Kulfi falooda',
    craft: 'Zardozi metallic embroidery, miniature calligraphy & stoneware pottery',
    climateNote: 'Crisp sunny autumn and winter afternoons ideal for monument walks.',
    coordinates: '28.70° N, 77.10° E',
    attractions: [
      { name: 'Humayun’s Tomb', description: 'Pioneering red-sandstone and marble garden tomb framed by charbagh channels.' },
      { name: 'Red Fort & Chandni Chowk', description: 'Imperial Mughal walled citadel opening onto bustling historic bazaars.' },
      { name: 'Mehrauli & Qutub Minar', description: 'Towering fluted sandstone victory tower surrounded by medieval arches.' },
    ],
  },
  'jammu-and-kashmir': {
    overview: 'Framed by cedar forests, alpine lakes, saffron terraces, and terraced Mughal gardens, Jammu and Kashmir weaves timeless craft traditions into high mountain hospitality.',
    bestTime: 'April to October (December to February for snow)',
    languages: 'Kashmiri, Dogri, Urdu, Hindi, English',
    cuisine: 'Wazwan royal banquet, Rogan josh, Dum aloo & Saffron kahwa',
    craft: 'Pashmina & Kani shawls, walnut wood carving & papier-mâché',
    climateNote: 'Chinar leaves turn crimson in autumn; spring brings tulip gardens.',
    coordinates: '33.77° N, 76.57° E',
    attractions: [
      { name: 'Dal Lake, Srinagar', description: 'Mirror-still Himalayan lake navigated by painted shikaras and cedar houseboats.' },
      { name: 'Shalimar & Nishat Bagh', description: 'Tiered Mughal pleasure gardens linked by water chutes and chinar trees.' },
      { name: 'Pahalgam & Gulmarg', description: 'Pine-scented mountain meadows and high cable-car vistas.' },
    ],
  },
  ladakh: {
    overview: 'Above 3,000 meters in the rain-shadow of the Great Himalaya, Ladakh unfolds as an austere high-altitude desert of turquoise glacial lakes, apricot villages, and clifftop gompas.',
    bestTime: 'May to September',
    languages: 'Ladakhi, Tibetan, Hindi, English',
    cuisine: 'Thukpa, Skyu pasta stew, Butter tea & apricot jam',
    craft: 'Thangka painting, Pashmina hand-spinning & Ladakhi copper kettles',
    climateNote: 'Intense high-altitude sunlight and crisp dry air; acclimatize slowly.',
    coordinates: '34.15° N, 77.57° E',
    attractions: [
      { name: 'Pangong Tso', description: 'High-altitude endorheic lake shifting from cobalt to sapphire across sunlit ridges.' },
      { name: 'Thiksey Monastery', description: 'Twelve-storey hillside gompa overlooking the braided Indus valley.' },
      { name: 'Nubra Valley Dunes', description: 'Silver desert dunes framed by stark peaks and double-humped Bactrian camels.' },
    ],
  },
  lakshadweep: {
    overview: 'Thirty-six coral atolls floating in crystal Arabian Sea lagoons, Lakshadweep rewards unhurried travelers with vibrant reefs, white sandbars, and coconut-grove stillness.',
    bestTime: 'October to May',
    languages: 'Malayalam, Mahl (Minicoy), English',
    cuisine: 'Mas huni, Tuna curry, Coconut rice & coastal snacks',
    craft: 'Coir rope spinning, coral-island boat carpentry & shell crafts',
    climateNote: 'Clear calm lagoons ideal for snorkeling and lagoon kayaking.',
    coordinates: '10.56° N, 72.64° E',
    attractions: [
      { name: 'Bangaram Atoll', description: 'Teardrop coral island enclosed by luminous turquoise shallows.' },
      { name: 'Agatti Lagoon', description: 'Calm coral lagoon welcoming boats and reef swimmers beneath low palms.' },
      { name: 'Minicoy Lighthouse', description: 'Historic red-and-white coastal beacon overlooking traditional jahadhoni boats.' },
    ],
  },
  puducherry: {
    overview: 'Along the Coromandel coast, Puducherry pairs ochre-walled bougainvillea lanes of its French Quarter with tranquil Tamil temple towns and meditative coastal promenades.',
    bestTime: 'October to March',
    languages: 'Tamil, French, English',
    cuisine: 'Creole seafood curry, Wood-fired sourdough & South Indian filter coffee',
    craft: 'Handmade recycled paper, stoneware ceramics & linen block prints',
    climateNote: 'Sea breezes cool the shady grid of White Town mornings and evenings.',
    coordinates: '11.94° N, 79.80° E',
    attractions: [
      { name: 'White Town French Quarter', description: 'Quiet tree-shaded lanes framed by mustard and ivory courtyard villas.' },
      { name: 'Promenade Beach', description: 'Pedestrianised rocky seafront stretching past colonial statues at dusk.' },
      { name: 'Auroville Matrimandir', description: 'Contemplative geodesic sanctuary set amid regenerated tropical forest.' },
    ],
  },
};

export const REGIONS: RegionDossier[] = RAW_REGIONS.map((region) => {
  const extra = DOSSIER_EXTRAS[region.slug];
  return {
    ...region,
    overview: extra?.overview ?? `${region.name} brings together ${region.highlight} across ${region.cities.join(', ')}.`,
    bestTime: extra?.bestTime ?? 'October to March',
    languages: extra?.languages ?? 'Regional Languages, Hindi, English',
    cuisine: extra?.cuisine ?? 'Traditional regional thali & seasonal dishes',
    craft: extra?.craft ?? 'Handloom weaving & local folk craft traditions',
    climateNote: extra?.climateNote ?? 'Best experienced during the cooler dry season.',
    coordinates: extra?.coordinates ?? '20.59° N, 78.96° E',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${region.highlight} ${region.name} India`)}`,
    attractions: extra?.attractions ?? [
      { name: region.highlight, description: `Flagship landmark representing ${region.name}.` },
    ],
  };
});

export function getRegionBySlug(slug: string): RegionDossier {
  return REGIONS.find((r) => r.slug === slug) ?? REGIONS.find((r) => r.slug === 'rajasthan') ?? REGIONS[0];
}

export interface FeaturedLandmark {
  slug: string;
  location: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  tone: 'tertiary' | 'secondary';
}

export const HOME_FEATURED_LANDMARKS: FeaturedLandmark[] = [
  {
    slug: 'rajasthan',
    location: 'Jaipur, Rajasthan',
    title: 'Hawa Mahal',
    description: '953 latticework jharokhas sculpted in rose sandstone to channel desert breezes through the royal quarters.',
    image: STITCH_IMAGES['hawa_mahal.jpg'],
    alt: 'Hawa Mahal pink sandstone facade in Jaipur, Rajasthan',
    tone: 'tertiary',
  },
  {
    slug: 'tamil-nadu',
    location: 'Madurai, Tamil Nadu',
    title: 'Meenakshi Amman Temple',
    description: 'Dravidian temple architecture crowned by polychrome gopurams and the Hall of a Thousand Pillars.',
    image: STITCH_IMAGES['meenakshi_temple.jpg'],
    alt: 'Meenakshi Amman Temple towering sculpted gopuram in Madurai, Tamil Nadu',
    tone: 'tertiary',
  },
  {
    slug: 'kerala',
    location: 'Alappuzha, Kerala',
    title: 'Kerala Backwaters',
    description: 'A labyrinth of brackish canals, paddy fields, and palm groves navigated by hand-stitched wooden kettuvallams.',
    image: STITCH_IMAGES['kerala_backwaters.jpg'],
    alt: 'Traditional wooden houseboat on the Kerala backwaters at sunset',
    tone: 'secondary',
  },
  {
    slug: 'maharashtra',
    location: 'Mumbai, Maharashtra',
    title: 'Gateway of India',
    description: 'Basalt triumphal arch overlooking Mumbai Harbour, blending Gujarati latticework and Indo-Saracenic geometry.',
    image: STITCH_IMAGES['gateway_of_india.jpg'],
    alt: 'Gateway of India basalt arch monument in Mumbai, Maharashtra',
    tone: 'tertiary',
  },
  {
    slug: 'odisha',
    location: 'Konark, Odisha',
    title: 'Konark Sun Temple',
    description: "13th-century Kalinga sandstone shrine conceived as Surya's twenty-four-wheeled celestial chariot.",
    image: STITCH_IMAGES['konark_sun_temple.jpg'],
    alt: 'Carved stone chariot wheel at Konark Sun Temple, Odisha',
    tone: 'tertiary',
  },
  {
    slug: 'jammu-and-kashmir',
    location: 'Srinagar, Jammu & Kashmir',
    title: 'Dal Lake',
    description: 'Floating vegetable markets, cedar houseboats, and mirror-still Himalayan reflections in the Kashmir Valley.',
    image: STITCH_IMAGES['dal_lake.jpg'],
    alt: 'Shikara boats on Dal Lake in Srinagar with snow-capped mountains',
    tone: 'secondary',
  },
];

export const HOME_SPOTLIGHT_REGIONS = [
  {
    slug: 'rajasthan',
    name: 'Rajasthan',
    label: 'West',
    tone: 'tertiary' as const,
    summary: 'Jaipur, Udaipur & Jaisalmer. Hill forts, painted havelis, and Thar desert dunes.',
  },
  {
    slug: 'kerala',
    name: 'Kerala',
    label: 'South',
    tone: 'secondary' as const,
    summary: 'Alappuzha, Munnar & Kochi. Tranquil lagoons, tea ridges, and Kathakali theatre.',
  },
  {
    slug: 'assam',
    name: 'Assam',
    label: 'Northeast',
    tone: 'tertiary' as const,
    summary: 'Kaziranga, Majuli & Guwahati. Brahmaputra river islands and wild rhinos.',
  },
  {
    slug: 'ladakh',
    name: 'Ladakh',
    label: 'Union Territory',
    tone: 'secondary' as const,
    summary: 'Leh, Pangong Tso & Nubra. High-altitude lakes and centuries-old gompas.',
  },
];

export const HOME_THEMATIC_PILLARS: Array<{
  theme: 'heritage' | 'nature' | 'adventure' | 'religious';
  kicker: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  tone: 'primary' | 'secondary' | 'tertiary';
}> = [
  {
    theme: 'heritage',
    kicker: '01 · Heritage',
    title: 'Forts, Palaces & Ruins',
    description: 'UNESCO citadels from Hampi to Chittorgarh and Mughal marble tombs.',
    image: STITCH_IMAGES['hampi_ruins.jpg'],
    alt: 'Ancient stone chariot and granite ruins at Hampi, Karnataka',
    tone: 'primary',
  },
  {
    theme: 'nature',
    kicker: '02 · Nature',
    title: 'Sanctuaries & Valleys',
    description: 'Kaziranga floodplains, Western Ghats cloud forests, and coral atolls.',
    image: STITCH_IMAGES['kaziranga_park.jpg'],
    alt: 'One-horned rhinoceros in misty grasslands of Kaziranga National Park, Assam',
    tone: 'secondary',
  },
  {
    theme: 'adventure',
    kicker: '03 · Adventure',
    title: 'Passes, Rapids & Reefs',
    description: 'High-altitude Ladakhi traverses, Himalayan treks, and Andaman dives.',
    image: STITCH_IMAGES['ladakh_pangong.jpg'],
    alt: 'Pangong Tso high-altitude turquoise lake in Ladakh',
    tone: 'secondary',
  },
  {
    theme: 'religious',
    kicker: '04 · Religious',
    title: 'Sacred Ghats & Shrines',
    description: 'Timeless pilgrimage rivers, monastery valleys, and carved temple corridors.',
    image: STITCH_IMAGES['varanasi_ghats.jpg'],
    alt: 'Evening oil lamps along the ghats of Varanasi, Uttar Pradesh',
    tone: 'tertiary',
  },
];

export interface CategoryLandmark {
  theme: 'heritage' | 'nature' | 'adventure' | 'religious';
  themeLabel: TravelCategory;
  state: string;
  regionSlug: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  mapsUrl: string;
  accent: 'primary' | 'secondary' | 'tertiary';
}

export const CATEGORY_LANDMARKS: CategoryLandmark[] = [
  // Heritage (4)
  {
    theme: 'heritage',
    themeLabel: 'Heritage',
    state: 'Uttar Pradesh',
    regionSlug: 'uttar-pradesh',
    title: 'Taj Mahal, Agra',
    description: 'Ivory-white marble mausoleum on the Yamuna riverbank, celebrated for pietra dura inlay and Mughal symmetry.',
    image: STITCH_IMAGES['taj_mahal_hero.jpg'],
    alt: 'Taj Mahal, Agra, Uttar Pradesh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Taj+Mahal+Agra+Uttar+Pradesh+India',
    accent: 'primary',
  },
  {
    theme: 'heritage',
    themeLabel: 'Heritage',
    state: 'Karnataka',
    regionSlug: 'karnataka',
    title: 'Hampi Ruins',
    description: 'Granite boulder landscapes studded with 14th-century Vijayanagara stone chariots and pillared mandapas.',
    image: STITCH_IMAGES['hampi_ruins.jpg'],
    alt: 'Hampi Vijayanagara Ruins, Karnataka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hampi+Karnataka+India',
    accent: 'primary',
  },
  {
    theme: 'heritage',
    themeLabel: 'Heritage',
    state: 'Odisha',
    regionSlug: 'odisha',
    title: 'Konark Sun Temple',
    description: '13th-century Kalinga sandstone monument carved as a colossal twelve-wheeled chariot of Surya.',
    image: STITCH_IMAGES['konark_sun_temple.jpg'],
    alt: 'Konark Sun Temple, Odisha',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Konark+Sun+Temple+Odisha+India',
    accent: 'primary',
  },
  {
    theme: 'heritage',
    themeLabel: 'Heritage',
    state: 'Madhya Pradesh',
    regionSlug: 'madhya-pradesh',
    title: 'Khajuraho Temples',
    description: 'Chandela-era sandstone spires renowned for soaring shikharas and intricate medieval stone sculpture.',
    image: STITCH_IMAGES['madhya_pradesh_khajuraho.jpg'],
    alt: 'Khajuraho Group of Monuments, Madhya Pradesh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Khajuraho+Temples+Madhya+Pradesh+India',
    accent: 'primary',
  },
  // Nature (4)
  {
    theme: 'nature',
    themeLabel: 'Nature',
    state: 'Kerala',
    regionSlug: 'kerala',
    title: 'Alleppey Backwaters',
    description: 'Interconnected palm-shaded lagoons, paddy fields, and tranquil houseboat canals along Vembanad Lake.',
    image: STITCH_IMAGES['kerala_backwaters.jpg'],
    alt: 'Alleppey Backwaters, Kerala',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alleppey+Backwaters+Kerala+India',
    accent: 'secondary',
  },
  {
    theme: 'nature',
    themeLabel: 'Nature',
    state: 'Assam',
    regionSlug: 'assam',
    title: 'Kaziranga National Park',
    description: 'Tall elephant-grass floodplains of the Brahmaputra protecting the Indian one-horned rhinoceros.',
    image: STITCH_IMAGES['kaziranga_park.jpg'],
    alt: 'Kaziranga National Park, Assam',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kaziranga+National+Park+Assam+India',
    accent: 'secondary',
  },
  {
    theme: 'nature',
    themeLabel: 'Nature',
    state: 'Uttarakhand',
    regionSlug: 'uttarakhand',
    title: 'Valley of Flowers',
    description: 'High-altitude Himalayan biosphere bursting with wild alpine blooms beneath snow-clad peaks.',
    image: STITCH_IMAGES['uttarakhand_valley_flowers.jpg'],
    alt: 'Valley of Flowers, Uttarakhand',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Valley+of+Flowers+Uttarakhand+India',
    accent: 'secondary',
  },
  {
    theme: 'nature',
    themeLabel: 'Nature',
    state: 'Andaman & Nicobar',
    regionSlug: 'andaman-and-nicobar-islands',
    title: 'Radhanagar Beach',
    description: 'Crescent white-sand shoreline framed by tropical rainforest and clear turquoise Andaman waters.',
    image: STITCH_IMAGES['andaman_radhanagar.jpg'],
    alt: 'Radhanagar Beach, Andaman and Nicobar Islands',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Radhanagar+Beach+Havelock+Andaman+India',
    accent: 'secondary',
  },
  // Adventure (4)
  {
    theme: 'adventure',
    themeLabel: 'Adventure',
    state: 'Ladakh',
    regionSlug: 'ladakh',
    title: 'Pangong Tso & Passes',
    description: 'High-altitude trans-Himalayan motorcycling routes crossing Chang La to sapphire glacial waters.',
    image: STITCH_IMAGES['ladakh_pangong.jpg'],
    alt: 'Pangong Tso, Ladakh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pangong+Tso+Ladakh+India',
    accent: 'primary',
  },
  {
    theme: 'adventure',
    themeLabel: 'Adventure',
    state: 'Himachal Pradesh',
    regionSlug: 'himachal-pradesh',
    title: 'Spiti Valley Trails',
    description: 'Stark mountain desert expeditions linking high villages, Chandratal Lake, and cliffside gompas.',
    image: STITCH_IMAGES['himachal_spiti.jpg'],
    alt: 'Spiti Valley, Himachal Pradesh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Spiti+Valley+Himachal+Pradesh+India',
    accent: 'primary',
  },
  {
    theme: 'adventure',
    themeLabel: 'Adventure',
    state: 'Meghalaya',
    regionSlug: 'meghalaya',
    title: 'Nongriat Root Bridge Trek',
    description: 'Steep rainforest stone steps descending into Khasi canyons to double-decker living root bridges.',
    image: STITCH_IMAGES['meghalaya_root_bridge.jpg'],
    alt: 'Nongriat Living Root Bridge, Meghalaya',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nongriat+Living+Root+Bridge+Meghalaya+India',
    accent: 'primary',
  },
  {
    theme: 'adventure',
    themeLabel: 'Adventure',
    state: 'Nagaland',
    regionSlug: 'nagaland',
    title: 'Dzukou Valley Ridge',
    description: 'Rolling emerald bamboo hills and seasonal wild lily meadows along the Nagaland-Manipur crest.',
    image: STITCH_IMAGES['nagaland_dzukou.jpg'],
    alt: 'Dzukou Valley, Nagaland',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dzukou+Valley+Nagaland+India',
    accent: 'primary',
  },
  // Religious (4)
  {
    theme: 'religious',
    themeLabel: 'Religious',
    state: 'Uttar Pradesh',
    regionSlug: 'uttar-pradesh',
    title: 'Varanasi Ganga Ghats',
    description: 'Ancient crescent of stone riverfront steps illuminated each dusk by the Ganga Aarti ritual.',
    image: STITCH_IMAGES['varanasi_ghats.jpg'],
    alt: 'Varanasi Ganga Ghats, Uttar Pradesh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dashashwamedh+Ghat+Varanasi+India',
    accent: 'tertiary',
  },
  {
    theme: 'religious',
    themeLabel: 'Religious',
    state: 'Tamil Nadu',
    regionSlug: 'tamil-nadu',
    title: 'Meenakshi Amman Temple',
    description: 'Vibrant Dravidian temple complex in Madurai crowned by fourteen sculpted gopuram gateways.',
    image: STITCH_IMAGES['meenakshi_temple.jpg'],
    alt: 'Meenakshi Amman Temple, Tamil Nadu',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Meenakshi+Amman+Temple+Madurai+Tamil+Nadu+India',
    accent: 'tertiary',
  },
  {
    theme: 'religious',
    themeLabel: 'Religious',
    state: 'Punjab',
    regionSlug: 'punjab',
    title: 'Sri Harmandir Sahib',
    description: 'Gilded sanctum set in the Amrit Sarovar pool in Amritsar, welcoming all visitors with community langar.',
    image: STITCH_IMAGES['punjab_golden_temple.jpg'],
    alt: 'Harmandir Sahib Golden Temple, Punjab',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Golden+Temple+Amritsar+Punjab+India',
    accent: 'tertiary',
  },
  {
    theme: 'religious',
    themeLabel: 'Religious',
    state: 'Bihar',
    regionSlug: 'bihar',
    title: 'Mahabodhi Temple',
    description: 'UNESCO brick-and-stone stupa beside the sacred Bodhi Tree where Siddhartha Gautama attained enlightenment.',
    image: STITCH_IMAGES['bihar_bodhgaya.jpg'],
    alt: 'Mahabodhi Temple, Bodh Gaya, Bihar',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Mahabodhi+Temple+Bodh+Gaya+Bihar+India',
    accent: 'tertiary',
  },
];

export interface TravelStory {
  id: string;
  category: 'heritage' | 'wilderness' | 'craft';
  kicker: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
  regionSlug: string;
  dossierLabel: string;
  image: string;
  alt: string;
  mapsUrl: string;
  byline: string;
}

export const LEAD_STORY: TravelStory = {
  id: 'dashashwamedh-steps',
  category: 'heritage',
  kicker: 'Uttar Pradesh',
  readTime: '6 min read',
  title: 'Dawn Along the Dashashwamedh Steps',
  excerpt:
    "Before the river mist lifts over Varanasi, brass bells, conch shells, and wooden oars set the city's oldest rhythm along the crescent of stone ghats.",
  body: [
    'At five in the morning the river is the colour of hammered pewter. A single wooden rowboat pulls away from Dashashwamedh Ghat, its floorboards damp with dew and crushed marigold petals left from the previous night’s lamps. Along the western bank, sandstone steps rise in unbroken tiers—palaces leaning into shrines, laundry platforms giving way to quiet courtyards where brass kettles hiss over coal fires.',
    'The crescent curve of the Ganga makes Varanasi uniquely theatrical at first light. Sunlight clears the sandy far bank slowly, striking the upper balconies first and descending step by step toward the waterline. Here, every hour belongs to a different cadence: swimmers crossing the quiet current at dawn, scholars reciting under canvas umbrellas by mid-morning, and finally the coordinated choreography of camphor flames at dusk.',
    'To walk north from Assi to Manikarnika before breakfast is to read centuries of regional architecture in a single continuous elevation—Maratha plinths beside Nepali timber eaves and Rajput sandstone pavilions, all turning patiently toward the same moving horizon.',
  ],
  regionSlug: 'uttar-pradesh',
  dossierLabel: 'Read Uttar Pradesh Dossier',
  image: STITCH_IMAGES['varanasi_ghats.jpg'],
  alt: 'Evening lamps and stone steps at Varanasi Ganga Ghats, Uttar Pradesh',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dashashwamedh+Ghat+Varanasi+India',
  byline: 'Ananya Deshmukh · Editorial Desk',
};

export const TRAVEL_STORIES: TravelStory[] = [
  {
    id: 'granite-vijayanagara',
    category: 'heritage',
    kicker: 'Heritage · Karnataka',
    readTime: '5 min read',
    title: 'Granite & Silence in Vijayanagara',
    excerpt:
      'Walking the Tungabhadra boulders of Hampi where musical stone pillars and ruined royal bazaars still catch the monsoon wind.',
    body: [
      'From Hemakuta Hill, Hampi appears less built than quarried directly out of the Deccan ridge. Russet boulders balance improbably above irrigated banana groves, while stepped granite tanks and pillared mandapas trace the axial arteries of the 14th-century Vijayanagara Empire.',
      'In the Vittala precinct, silence returns only after late afternoon when tour carts disperse. Fifty-six slender monolithic pillars echo subtly when tapped lightly, framing a carved stone chariot aligned squarely with the rising light.',
    ],
    regionSlug: 'karnataka',
    dossierLabel: 'Karnataka Dossier',
    image: STITCH_IMAGES['hampi_ruins.jpg'],
    alt: 'Granite stone temples at Hampi, Karnataka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hampi+Vijayanagara+Karnataka+India',
    byline: 'Raghavendra Rao · Field Dispatch',
  },
  {
    id: 'mist-brahmaputra',
    category: 'wilderness',
    kicker: 'Wilderness · Assam',
    readTime: '4 min read',
    title: 'Mist Over the Brahmaputra',
    excerpt:
      "Tracking greater one-horned rhinos at daybreak across Kaziranga's tall elephant grass and riverine beels.",
    body: [
      'Dawn in Kaziranga’s Central Range begins as a wall of pale vapour resting flush against six-foot elephant grass. Jeep wheels hush along damp sand tracks as forest guards pause to listen for the alarm call of a swamp deer or the low splash of a buffalo crossing a still beel.',
      'When the mist lifts in sudden ribbons, an adult one-horned rhinoceros emerges beside a reed marsh, its plated hide glistening like weathered slate in the oblique Assam sun.',
    ],
    regionSlug: 'assam',
    dossierLabel: 'Assam Dossier',
    image: STITCH_IMAGES['kaziranga_park.jpg'],
    alt: 'Misty grasslands of Kaziranga National Park, Assam',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kaziranga+National+Park+Assam+India',
    byline: 'Meera Borah · Naturalist Notes',
  },
  {
    id: 'banyan-roots',
    category: 'craft',
    kicker: 'Living Craft · Meghalaya',
    readTime: '7 min read',
    title: 'Bridges Grown from Banyan Roots',
    excerpt:
      'How Khasi communities coax aerial fig roots across monsoon gorges over decades to weave living footbridges.',
    body: [
      'Steel corrodes quickly in the rain-soaked canyons below Sohra, and bamboo gives way after a single heavy monsoon. In response, Khasi elders learned centuries ago to guide the supple aerial roots of Ficus elastica across roaring streams using hollowed areca-nut trunks.',
      'Each decade adds strength instead of decay. Reaching the double-decker bridge at Nongriat requires descending more than three thousand stone steps past fern walls and clear turquoise pools.',
    ],
    regionSlug: 'meghalaya',
    dossierLabel: 'Meghalaya Dossier',
    image: STITCH_IMAGES['meghalaya_root_bridge.jpg'],
    alt: 'Living root bridge over clear stream in Nongriat, Meghalaya',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nongriat+Living+Root+Bridge+Meghalaya+India',
    byline: 'Lalthianghlimi Sailo · Field Dispatch',
  },
  {
    id: 'spiti-monasteries',
    category: 'wilderness',
    kicker: 'Wilderness · Himachal',
    readTime: '6 min read',
    title: 'Monasteries Above the Spiti River',
    excerpt:
      'Tracing high-altitude roads past mud-brick villages, fossil beds, and centuries-old Tibetan gompas.',
    body: [
      'Above Kaza the air thins and every colour sharpens—chalk-white walls, deep maroon robes, ochre scree slopes rising toward cobalt sky. Key Monastery clings to a conical hilltop in stacked terraces of whitewashed timber and mud brick.',
      'Inside the assembly hall, butter lamps cast steady amber reflections across painted murals and ancient Kangyur manuscripts wrapped tightly in saffron silk.',
    ],
    regionSlug: 'himachal-pradesh',
    dossierLabel: 'Himachal Dossier',
    image: STITCH_IMAGES['himachal_spiti.jpg'],
    alt: 'High mountain valley in Spiti, Himachal Pradesh',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Key+Monastery+Spiti+Himachal+Pradesh+India',
    byline: 'Vikramaditya Negi · Mountain Dispatch',
  },
  {
    id: 'looms-block-prints',
    category: 'craft',
    kicker: 'Living Craft · Rajasthan',
    readTime: '5 min read',
    title: 'Looms, Natural Dyes & Block Prints',
    excerpt:
      'Inside family workshops preserving hand-carved teak blocks, indigo vats, and metallic zari brocade.',
    body: [
      'In the shaded courtyards of Bagru outside Jaipur, the day starts with a steady rhythmic thud as master printers stamp carved teak blocks soaked in natural iron-rust and pomegranate-rind pastes across unbleached cotton lengths.',
      'After washing in earthen vats and drying flat beneath the dry desert breeze, each yard carries faint human variations—tiny registers of hand pressure that separate living craft from mechanical print.',
    ],
    regionSlug: 'rajasthan',
    dossierLabel: 'Rajasthan Dossier',
    image: STITCH_IMAGES['indian_craft_textile.jpg'],
    alt: 'Handloom silk weaving in deep burgundy and gold',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bagru+Block+Printing+Jaipur+Rajasthan+India',
    byline: 'Kavita Rathore · Craft Archive',
  },
  {
    id: 'spice-routes-malabar',
    category: 'heritage',
    kicker: 'Heritage · Kerala',
    readTime: '5 min read',
    title: 'Spice Routes & Malabar Canals',
    excerpt:
      "Sailing coir-stitched kettuvallams through Kuttanad's below-sea-level rice paddies and historic spice ports.",
    body: [
      'For centuries, black pepper, cardamom, and coir moved down these silent freshwater arteries toward merchant warehouses in Fort Kochi. Today, wide-bellied wooden barges stitched without a single nail drift past emerald paddy embankments lying below the level of the canals.',
      'At dusk, kerosene lamps flicker along narrow village jetties while kingfishers vanish into overhanging coconut fronds.',
    ],
    regionSlug: 'kerala',
    dossierLabel: 'Kerala Dossier',
    image: STITCH_IMAGES['kerala_backwaters.jpg'],
    alt: 'Wooden houseboat gliding on Kerala backwaters at sunset',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Alleppey+Backwaters+Kerala+India',
    byline: 'Divya Menon · Coastal Essay',
  },
];

export const ZONES: Array<{ id: 'all' | RegionZone; label: string }> = [
  { id: 'all', label: 'All Zones (36)' },
  { id: 'North', label: 'North' },
  { id: 'West', label: 'West' },
  { id: 'Central', label: 'Central' },
  { id: 'East', label: 'East' },
  { id: 'Northeast', label: 'Northeast' },
  { id: 'South', label: 'South & Islands' },
];
