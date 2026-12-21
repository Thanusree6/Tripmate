/**
 * Multilingual (English / Telugu / Hindi) deterministic AI fallback.
 * Used when GEMINI_API_KEY is not configured in .env, so the entire app
 * remains interactive and testable out of the box.
 */
import { enforceBudget } from './budgetService.js';

const CURATED_DESTINATIONS = {
  goa: {
    name: 'Goa',
    center: { lat: 15.4909, lng: 73.8278 },
    hotels: [
      { name: 'Zostel Goa Calangute', desc: 'Social boutique stay near Calangute Beach with clean private & dorm rooms.', address: 'Calangute, North Goa', lat: 15.5438, lng: 73.7553, rating: 4.3, cost: 1400, timings: 'Check-in 12:00 PM' },
      { name: 'Sea Breeze Residency Baga', desc: 'Comfortable mid-range stay 5 minutes from Baga Beach.', address: 'Baga Beach Rd, North Goa', lat: 15.5524, lng: 73.7517, rating: 4.4, cost: 2800, timings: 'Check-in 2:00 PM' },
      { name: 'Palolem Beach Garden Cottages', desc: 'Peaceful coastal cottages close to South Goa sunset beaches.', address: 'Palolem, South Goa', lat: 15.01, lng: 74.0232, rating: 4.5, cost: 2200, timings: 'Check-in 1:00 PM' },
      { name: 'Panjim Heritage Inn', desc: 'Charming Portuguese-style boutique inn in Fontainhas.', address: 'Fontainhas, Panaji', lat: 15.4967, lng: 73.8312, rating: 4.6, cost: 2500, timings: 'Check-in 12:00 PM' },
    ],
    breakfast: [
      { name: 'Infantaria Cafe', desc: 'Iconic Goan bakery known for poi, eggs & fresh filter coffee.', address: 'Calangute', lat: 15.5453, lng: 73.7574, rating: 4.4, cost: 350, timings: '7:30 AM – 11:30 AM', diet: 'both' },
      { name: 'Cafe Bodega', desc: 'Sunlit courtyard cafe in Fontainhas serving artisanal breakfasts.', address: 'Altinho, Panaji', lat: 15.4945, lng: 73.8318, rating: 4.6, cost: 400, timings: '8:30 AM – 12:00 PM', diet: 'veg' },
      { name: 'Artjuna Cafe', desc: 'Garden cafe with smoothie bowls, hummus plates & artisan coffee.', address: 'Anjuna', lat: 15.5815, lng: 73.7438, rating: 4.5, cost: 420, timings: '8:00 AM – 12:00 PM', diet: 'veg' },
      { name: 'Kamaki Pure Veg Udupi', desc: 'Authentic South Indian dosas, idlis, vada & filter coffee.', address: 'Panaji, Goa', lat: 15.4961, lng: 73.8265, rating: 4.5, cost: 220, timings: '7:00 AM – 11:30 AM', diet: 'veg' },
      { name: 'Nireas Healthy Kitchen', desc: 'Breezy South Goa breakfast spot with fresh tropical fruit bowls.', address: 'Palolem', lat: 15.0124, lng: 74.0238, rating: 4.5, cost: 320, timings: '8:00 AM – 11:30 AM', diet: 'both' },
    ],
    lunch: [
      { name: 'Ritz Classic Panjim', desc: 'Legendary Goan fish thali loved by locals and travelers alike.', address: 'MG Road, Panaji', lat: 15.4985, lng: 73.8286, rating: 4.5, cost: 480, timings: '12:30 PM – 3:30 PM', diet: 'non-veg' },
      { name: 'Navtara Pure Veg Restaurant', desc: 'Beloved Goan-Udupi vegetarian thalis, chaat & North Indian meals.', address: 'Calangute, North Goa', lat: 15.5458, lng: 73.7582, rating: 4.4, cost: 320, timings: '12:00 PM – 4:00 PM', diet: 'veg' },
      { name: 'Saraya Art Cafe (Pure Veg)', desc: 'Organic vegetarian wood-fired pizzas & fresh farm salads.', address: 'Sangolda, North Goa', lat: 15.5349, lng: 73.7972, rating: 4.6, cost: 460, timings: '12:30 PM – 3:30 PM', diet: 'veg' },
      { name: 'Vinayak Family Restaurant', desc: 'Authentic home-style seafood thali in Assagao.', address: 'Assagao, North Goa', lat: 15.5955, lng: 73.7707, rating: 4.6, cost: 450, timings: '12:30 PM – 3:30 PM', diet: 'non-veg' },
      { name: 'Fisherman’s Cove Colva', desc: 'Relaxed coastal kitchen serving prawn curry & xacuti.', address: 'Colva, South Goa', lat: 15.2797, lng: 73.9135, rating: 4.3, cost: 520, timings: '12:00 PM – 4:00 PM', diet: 'non-veg' },
      { name: 'Gunpowder Assagao', desc: 'Lush courtyard restaurant offering coastal South Indian plates.', address: 'Assagao, North Goa', lat: 15.5939, lng: 73.7712, rating: 4.5, cost: 650, timings: '12:30 PM – 3:30 PM', diet: 'both' },
    ],
    dinner: [
      { name: 'Thalassa Greek Taverna', desc: 'Sunset dining overlooking the backwaters with live music.', address: 'Siolim, North Goa', lat: 15.619, lng: 73.7604, rating: 4.4, cost: 850, timings: '6:30 PM – 11:00 PM', diet: 'both' },
      { name: 'Britto’s Baga', desc: 'Classic beachfront shack serving grilled seafood & Goan desserts.', address: 'Baga Beach', lat: 15.5579, lng: 73.7501, rating: 4.2, cost: 680, timings: '7:00 PM – 11:30 PM', diet: 'non-veg' },
      { name: 'Bean Me Up (Pure Veg)', desc: 'Popular garden restaurant serving creative plant-based dinners.', address: 'Vagator, North Goa', lat: 15.5965, lng: 73.7432, rating: 4.5, cost: 540, timings: '6:30 PM – 10:30 PM', diet: 'veg' },
      { name: 'Tataki Pure Veg Corner', desc: 'Cozy pure-veg dinner spot with paneer curries, dals & tandoori rotis.', address: 'Panaji, Goa', lat: 15.4972, lng: 73.8291, rating: 4.4, cost: 420, timings: '7:00 PM – 10:30 PM', diet: 'veg' },
      { name: 'Martin’s Corner', desc: 'Beloved South Goa dinner spot famous for Goan seafood & vindaloo.', address: 'Betalbatim, South Goa', lat: 15.3029, lng: 73.9158, rating: 4.5, cost: 720, timings: '6:30 PM – 11:00 PM', diet: 'non-veg' },
      { name: 'Viva Panjim', desc: 'Intimate heritage lane dining with authentic Goan curries & bebinca.', address: 'Fontainhas, Panaji', lat: 15.4979, lng: 73.8304, rating: 4.6, cost: 550, timings: '7:00 PM – 10:30 PM', diet: 'both' },
    ],
    attractions: [
      // Cluster 1: Calangute / Baga / Aguada
      { name: 'Fort Aguada', desc: '17th-century Portuguese sea fort with sweeping Arabian Sea views.', address: 'Sinquerim, North Goa', lat: 15.492, lng: 73.7736, rating: 4.5, cost: 50, timings: '9:30 AM – 6:00 PM', mins: 90, tag: 'fort' },
      { name: 'Calangute Beach', desc: 'Goa’s lively central beach great for morning walks & water sports.', address: 'Calangute', lat: 15.5439, lng: 73.7524, rating: 4.3, cost: 0, timings: 'Open 24 hrs', mins: 90, tag: 'beach' },
      { name: 'Baga Beach', desc: 'Vibrant shoreline lined with shacks and sunset views.', address: 'Baga', lat: 15.5553, lng: 73.7517, rating: 4.4, cost: 0, timings: 'Open 24 hrs', mins: 120, tag: 'beach' },
      // Cluster 2: Panaji / Old Goa
      { name: 'Fontainhas Latin Quarter', desc: 'Colorful heritage lanes with Indo-Portuguese architecture.', address: 'Panaji', lat: 15.4969, lng: 73.8305, rating: 4.7, cost: 0, timings: '7:00 AM – 8:00 PM', mins: 90, tag: 'heritage' },
      { name: 'Basilica of Bom Jesus', desc: 'UNESCO World Heritage baroque church built in 1605.', address: 'Old Goa', lat: 15.5009, lng: 73.9116, rating: 4.7, cost: 0, timings: '9:00 AM – 6:30 PM', mins: 75, tag: 'heritage' },
      { name: 'Dona Paula Viewpoint', desc: 'Panoramic bay viewpoint where the Mandovi and Zuari rivers meet.', address: 'Dona Paula', lat: 15.4529, lng: 73.8012, rating: 4.2, cost: 50, timings: '6:00 AM – 10:00 PM', mins: 60, tag: 'viewpoint' },
      // Cluster 3: Anjuna / Vagator / Chapora
      { name: 'Anjuna Flea Market & Beach', desc: 'Bohemian cliff beach with local crafts, music, and cafes.', address: 'Anjuna', lat: 15.5733, lng: 73.7393, rating: 4.4, cost: 0, timings: '9:00 AM – 7:00 PM', mins: 120, tag: 'beach' },
      { name: 'Chapora Fort', desc: 'Hilltop fort offering dramatic sunset panoramas over Vagator.', address: 'Vagator', lat: 15.6061, lng: 73.7367, rating: 4.5, cost: 0, timings: '8:00 AM – 6:00 PM', mins: 75, tag: 'fort' },
      { name: 'Vagator Beach', desc: 'Scenic red-cliff beach ideal for golden hour relaxation.', address: 'Vagator', lat: 15.5988, lng: 73.736, rating: 4.5, cost: 0, timings: 'Open 24 hrs', mins: 90, tag: 'beach' },
      // Cluster 4: South Goa
      { name: 'Colva Beach', desc: 'Powder-soft white sand beach perfect for a calm morning.', address: 'Colva, South Goa', lat: 15.2798, lng: 73.9125, rating: 4.4, cost: 0, timings: 'Open 24 hrs', mins: 90, tag: 'beach' },
      { name: 'Palolem Beach', desc: 'Crescent-shaped turquoise bay surrounded by swaying palms.', address: 'Palolem, South Goa', lat: 15.01, lng: 74.0232, rating: 4.8, cost: 0, timings: 'Open 24 hrs', mins: 150, tag: 'beach' },
      { name: 'Butterfly Beach', desc: 'Hidden cove accessible by boat with calm crystal waters.', address: 'Canacona, South Goa', lat: 15.0211, lng: 73.9922, rating: 4.6, cost: 600, timings: '8:00 AM – 5:30 PM', mins: 120, tag: 'beach' },
      // Cluster 5: Nature & Culture
      { name: 'Dudhsagar Falls', desc: 'Majestic four-tiered waterfall inside Bhagwan Mahaveer Sanctuary.', address: 'Mollem, Goa', lat: 15.3144, lng: 74.3143, rating: 4.7, cost: 750, timings: '6:00 AM – 5:00 PM', mins: 210, tag: 'nature' },
      { name: 'Sahakari Spice Farm', desc: 'Guided aromatic spice plantation walk with traditional lunch.', address: 'Ponda, Goa', lat: 15.4018, lng: 74.0355, rating: 4.4, cost: 500, timings: '9:00 AM – 4:00 PM', mins: 120, tag: 'nature' },
    ],
  },
  jaipur: {
    name: 'Jaipur',
    center: { lat: 26.9124, lng: 75.7873 },
    hotels: [
      { name: 'Zostel Jaipur', desc: 'Artistic hostel & private rooms in the historic Pink City.', address: 'MI Road, Jaipur', lat: 26.9219, lng: 75.8148, rating: 4.5, cost: 1300, timings: 'Check-in 12:00 PM' },
      { name: 'Alsisar Haveli', desc: 'Restored Rajput heritage stay with courtyard pool.', address: 'Sansar Chandra Rd, Jaipur', lat: 26.9212, lng: 75.8025, rating: 4.6, cost: 3400, timings: 'Check-in 2:00 PM' },
      { name: 'Pearl Palace Heritage', desc: 'Themed boutique hotel celebrated for hospitality & rooftop dining.', address: 'Hathroi Fort, Jaipur', lat: 26.9179, lng: 75.7924, rating: 4.7, cost: 2200, timings: 'Check-in 12:00 PM' },
    ],
    breakfast: [
      { name: 'Rawat Mishthan Bhandar', desc: 'Famous for piping hot pure-veg pyaaz kachori & masala chai.', address: 'Sindhi Camp', lat: 26.921, lng: 75.7999, rating: 4.4, cost: 250, timings: '7:00 AM – 11:00 AM', diet: 'veg' },
      { name: 'Tapri Central', desc: 'Rooftop tea lounge serving creative vegetarian Indian breakfast plates.', address: 'C-Scheme', lat: 26.9061, lng: 75.8012, rating: 4.6, cost: 380, timings: '7:30 AM – 11:30 AM', diet: 'veg' },
    ],
    lunch: [
      { name: 'Laxmi Misthan Bhandar (LMB)', desc: 'Classic pure-veg Rajasthani thali inside Johari Bazaar.', address: 'Johari Bazaar', lat: 26.9204, lng: 75.8266, rating: 4.3, cost: 480, timings: '12:00 PM – 3:30 PM', diet: 'veg' },
      { name: 'Handi Restaurant', desc: 'Authentic Rajasthani curries & tandoori non-veg specialties.', address: 'MI Road', lat: 26.9163, lng: 75.8091, rating: 4.4, cost: 520, timings: '12:30 PM – 3:30 PM', diet: 'non-veg' },
    ],
    dinner: [
      { name: 'Peacock Rooftop Restaurant', desc: 'Lantern-lit terrace with panoramic views of Hathroi Fort.', address: 'Hathroi Fort', lat: 26.918, lng: 75.7926, rating: 4.5, cost: 550, timings: '7:00 PM – 11:00 PM', diet: 'veg' },
      { name: 'Spice Court', desc: 'Courtyard dining famous for traditional laal maas & folk vibes.', address: 'Civil Lines', lat: 26.9083, lng: 75.7866, rating: 4.5, cost: 680, timings: '7:00 PM – 11:00 PM', diet: 'non-veg' },
    ],
    attractions: [
      { name: 'Hawa Mahal', desc: 'Iconic Palace of Winds with 953 honeycomb jharokha windows.', address: 'Badi Choupad', lat: 26.9239, lng: 75.8267, rating: 4.6, cost: 50, timings: '9:00 AM – 5:00 PM', mins: 60 },
      { name: 'City Palace', desc: 'Royal residence blending Mughal & Rajput courtyards and museums.', address: 'Old City', lat: 26.9258, lng: 75.8237, rating: 4.6, cost: 200, timings: '9:30 AM – 5:00 PM', mins: 120 },
      { name: 'Jantar Mantar', desc: 'UNESCO astronomical observatory housing the world’s largest stone sundial.', address: 'Old City', lat: 26.9248, lng: 75.8246, rating: 4.5, cost: 50, timings: '9:00 AM – 4:30 PM', mins: 75 },
      { name: 'Amber Fort', desc: 'Grand hilltop sandstone fortress overlooking Maota Lake.', address: 'Amer', lat: 26.9855, lng: 75.8513, rating: 4.8, cost: 100, timings: '8:00 AM – 5:30 PM', mins: 150 },
      { name: 'Jal Mahal', desc: 'Serene floating water palace set in the middle of Man Sagar Lake.', address: 'Amer Road', lat: 26.9535, lng: 75.8462, rating: 4.4, cost: 0, timings: '6:00 AM – 9:00 PM', mins: 45 },
      { name: 'Nahargarh Fort', desc: 'Best sunset vantage point over the entire Pink City.', address: 'Aravalli Hills', lat: 26.9373, lng: 75.8155, rating: 4.6, cost: 50, timings: '10:00 AM – 5:30 PM', mins: 90 },
      { name: 'Albert Hall Museum', desc: 'Indo-Saracenic museum illuminated beautifully after dusk.', address: 'Ram Niwas Garden', lat: 26.9116, lng: 75.8195, rating: 4.5, cost: 50, timings: '9:00 AM – 5:00 PM', mins: 90 },
      { name: 'Patrika Gate', desc: 'Vibrant hand-painted archway showcasing Rajasthani artistry.', address: 'Jawahar Circle', lat: 26.8428, lng: 75.802, rating: 4.7, cost: 0, timings: 'Open 24 hrs', mins: 45 },
    ],
  },
  hyderabad: {
    name: 'Hyderabad',
    center: { lat: 17.385, lng: 78.4867 },
    hotels: [
      { name: 'Banjara Hills Comfort Inn', desc: 'Central boutique hotel close to cafes & Hussain Sagar.', address: 'Banjara Hills, Hyderabad', lat: 17.4156, lng: 78.4347, rating: 4.4, cost: 2100, timings: 'Check-in 12:00 PM' },
      { name: 'Green Park Begumpet', desc: 'Well-rated business & leisure hotel near major metro stations.', address: 'Begumpet, Hyderabad', lat: 17.4366, lng: 78.4581, rating: 4.5, cost: 2900, timings: 'Check-in 2:00 PM' },
      { name: 'Backpackers Hostel Jubilee', desc: 'Clean, budget-friendly stay in Jubilee Hills.', address: 'Jubilee Hills, Hyderabad', lat: 17.4319, lng: 78.407, rating: 4.3, cost: 1200, timings: 'Check-in 12:00 PM' },
    ],
    breakfast: [
      { name: 'Chutneys Banjara Hills', desc: 'Iconic pure-veg South Indian tiffin spot with six signature chutneys.', address: 'Banjara Hills', lat: 17.4171, lng: 78.4426, rating: 4.5, cost: 320, timings: '7:00 AM – 11:30 AM', diet: 'veg' },
      { name: 'Nimrah Cafe & Bakery', desc: 'Classic Irani chai & warm Osmania biscuits facing Charminar.', address: 'Charminar', lat: 17.3616, lng: 78.4742, rating: 4.6, cost: 160, timings: '6:00 AM – 11:00 PM', diet: 'veg' },
    ],
    lunch: [
      { name: 'Paradise Biryani', desc: 'Classic Hyderabadi dum biryani with mirchi ka salan.', address: 'Secunderabad', lat: 17.4411, lng: 78.4876, rating: 4.2, cost: 420, timings: '12:00 PM – 4:00 PM', diet: 'non-veg' },
      { name: 'Shadab Hotel', desc: 'Heritage Old City spot renowned for fragrant mutton biryani.', address: 'Madina, Old City', lat: 17.3679, lng: 78.4727, rating: 4.4, cost: 380, timings: '12:00 PM – 4:00 PM', diet: 'non-veg' },
      { name: 'Simply South (Pure Veg)', desc: 'Wholesome Telugu & South Indian vegetarian thalis.', address: 'Jubilee Hills', lat: 17.4295, lng: 78.4148, rating: 4.6, cost: 400, timings: '12:00 PM – 3:30 PM', diet: 'veg' },
    ],
    dinner: [
      { name: 'Jewel of Nizam', desc: 'Royal dining inspired by Nizami culinary traditions.', address: 'Masab Tank', lat: 17.4017, lng: 78.4508, rating: 4.6, cost: 720, timings: '7:00 PM – 11:00 PM', diet: 'non-veg' },
      { name: 'Tatva Pure Veg Fine Dining', desc: 'Upscale pure-vegetarian North Indian & continental dinner.', address: 'Jubilee Hills', lat: 17.4312, lng: 78.4091, rating: 4.5, cost: 580, timings: '7:00 PM – 11:00 PM', diet: 'veg' },
      { name: 'Eat Street Hussain Sagar', desc: 'Breezy lakeside promenade with street snacks & kebabs.', address: 'Necklace Road', lat: 17.4209, lng: 78.4638, rating: 4.3, cost: 350, timings: '6:00 PM – 10:30 PM', diet: 'both' },
    ],
    attractions: [
      { name: 'Charminar', desc: 'Iconic 1591 four-minaret monument at the heart of the Old City.', address: 'Old City', lat: 17.3616, lng: 78.4747, rating: 4.6, cost: 25, timings: '9:00 AM – 5:30 PM', mins: 75 },
      { name: 'Chowmahalla Palace', desc: 'Opulent former seat of the Nizams with grand chandeliers.', address: 'Khilwat', lat: 17.3578, lng: 78.4717, rating: 4.6, cost: 100, timings: '10:00 AM – 5:00 PM', mins: 90 },
      { name: 'Salar Jung Museum', desc: 'One of India’s largest art & antique collections.', address: 'Darulshifa', lat: 17.3714, lng: 78.4804, rating: 4.6, cost: 50, timings: '10:00 AM – 5:00 PM', mins: 120 },
      { name: 'Golconda Fort', desc: 'Massive medieval citadel famous for acoustics & sunset views.', address: 'Golconda', lat: 17.3833, lng: 78.4011, rating: 4.7, cost: 50, timings: '9:00 AM – 5:30 PM', mins: 150 },
      { name: 'Hussain Sagar Lake & Buddha Statue', desc: 'Historic lake offering boat rides & evening lights.', address: 'Tank Bund', lat: 17.4239, lng: 78.4738, rating: 4.4, cost: 100, timings: '8:00 AM – 9:30 PM', mins: 90 },
      { name: 'Birla Mandir', desc: 'Serene white marble temple perched on Kala Pahad hill.', address: 'Adarsh Nagar', lat: 17.4062, lng: 78.4691, rating: 4.7, cost: 0, timings: '7:00 AM – 9:00 PM', mins: 60 },
      { name: 'Qutb Shahi Tombs', desc: 'Tranquil landscaped complex of domed royal tombs.', address: 'Ibrahim Bagh', lat: 17.3949, lng: 78.3971, rating: 4.6, cost: 40, timings: '9:30 AM – 6:30 PM', mins: 75 },
    ],
  },
  manali: {
    name: 'Manali',
    center: { lat: 32.2396, lng: 77.1887 },
    hotels: [
      { name: 'Zostel Old Manali', desc: 'Pine-valley mountain stay with cafe & river views.', address: 'Old Manali', lat: 32.2564, lng: 77.1843, rating: 4.6, cost: 1400, timings: 'Check-in 12:00 PM' },
      { name: 'Apple Country Resort', desc: 'Cozy Himalayan retreat surrounded by apple orchards.', address: 'Log Huts Area, Manali', lat: 32.2489, lng: 77.1778, rating: 4.5, cost: 2900, timings: 'Check-in 2:00 PM' },
    ],
    breakfast: [
      { name: 'Cafe 1947', desc: 'Riverside cafe serving fresh pancakes, coffee & mountain views.', address: 'Old Manali', lat: 32.2547, lng: 77.1852, rating: 4.5, cost: 380, timings: '8:30 AM – 11:30 AM', diet: 'veg' },
      { name: 'Dylan’s Toasted & Roasted', desc: 'Artisan bakery loved for bagels and Himalayan roast coffee.', address: 'Old Manali', lat: 32.2557, lng: 77.1847, rating: 4.6, cost: 320, timings: '9:00 AM – 12:00 PM', diet: 'veg' },
    ],
    lunch: [
      { name: 'Johnson’s Cafe', desc: 'Famous orchard cafe specializing in fresh Himachali trout.', address: 'Circuit House Rd', lat: 32.2464, lng: 77.1869, rating: 4.5, cost: 550, timings: '12:30 PM – 3:30 PM', diet: 'non-veg' },
      { name: 'Khyber Pure Veg Dhaba', desc: 'Hearty Himalayan rajma chawal, dal makhani & hot parathas.', address: 'Mall Road', lat: 32.2439, lng: 77.1882, rating: 4.4, cost: 340, timings: '12:00 PM – 4:00 PM', diet: 'veg' },
      { name: 'The Lazy Dog', desc: 'Laid-back wooden deck cafe along the Manalsu River.', address: 'Old Manali', lat: 32.2535, lng: 77.1859, rating: 4.5, cost: 480, timings: '12:00 PM – 4:00 PM', diet: 'both' },
    ],
    dinner: [
      { name: 'Il Forno', desc: 'Warm Italian wood-fired veg pizza & pasta beneath snow peaks.', address: 'Hadimba Rd', lat: 32.2488, lng: 77.1819, rating: 4.6, cost: 600, timings: '6:30 PM – 10:30 PM', diet: 'veg' },
      { name: 'Chopsticks Mall Road', desc: 'Beloved Tibetan & Himalayan comfort food spot.', address: 'Mall Road', lat: 32.2432, lng: 77.1891, rating: 4.4, cost: 420, timings: '6:30 PM – 10:30 PM', diet: 'both' },
    ],
    attractions: [
      { name: 'Hadimba Devi Temple', desc: 'Ancient pagoda-style cedar temple tucked in deodar forest.', address: 'Dhungri Forest', lat: 32.2483, lng: 77.1806, rating: 4.7, cost: 0, timings: '8:00 AM – 6:00 PM', mins: 75 },
      { name: 'Mall Road & Van Vihar', desc: 'Stroll mountain bazaars and peaceful cedar park.', address: 'Central Manali', lat: 32.2432, lng: 77.1892, rating: 4.4, cost: 30, timings: '8:00 AM – 9:00 PM', mins: 90 },
      { name: 'Solang Valley', desc: 'Alpine valley offering ropeway rides, paragliding & snow views.', address: 'Solang', lat: 32.3166, lng: 77.157, rating: 4.6, cost: 600, timings: '8:00 AM – 5:30 PM', mins: 180 },
      { name: 'Jogini Waterfall', desc: 'Scenic pine-trail trek leading to cascading mountain falls.', address: 'Vashisht', lat: 32.2712, lng: 77.1886, rating: 4.7, cost: 0, timings: '7:00 AM – 5:00 PM', mins: 150 },
      { name: 'Vashisht Hot Water Springs', desc: 'Traditional stone temple famous for natural thermal baths.', address: 'Vashisht Village', lat: 32.2654, lng: 77.1879, rating: 4.4, cost: 0, timings: '7:00 AM – 9:00 PM', mins: 75 },
      { name: 'Atal Tunnel Viewpoint', desc: 'High-altitude engineering marvel opening into Lahaul valley.', address: 'Rohtang Rd', lat: 32.3712, lng: 77.1292, rating: 4.8, cost: 400, timings: '8:00 AM – 4:30 PM', mins: 180 },
    ],
  },
  kerala: {
    name: 'Kerala',
    center: { lat: 9.9312, lng: 76.2673 },
    hotels: [
      { name: 'Fort Kochi Heritage Stay', desc: 'Airy colonial bungalow stay walking distance to Chinese nets.', address: 'Fort Kochi', lat: 9.9658, lng: 76.2421, rating: 4.6, cost: 2200, timings: 'Check-in 12:00 PM' },
      { name: 'Munnar Tea Valley Cottage', desc: 'Misty hillside cottage overlooking emerald tea plantations.', address: 'Munnar', lat: 10.0889, lng: 77.0595, rating: 4.5, cost: 2600, timings: 'Check-in 1:00 PM' },
      { name: 'Alleppey Backwater Villa', desc: 'Calm lakeside homestay with traditional Kerala hospitality.', address: 'Alappuzha', lat: 9.4981, lng: 76.3388, rating: 4.6, cost: 2400, timings: 'Check-in 12:00 PM' },
    ],
    breakfast: [
      { name: 'Kashi Art Cafe', desc: 'Courtyard art gallery cafe with fresh cakes & cold brew.', address: 'Fort Kochi', lat: 9.9665, lng: 76.2435, rating: 4.6, cost: 380, timings: '8:30 AM – 12:00 PM', diet: 'veg' },
      { name: 'Saravana Bhavan Munnar', desc: 'Crisp pure-veg masala dosas, appam & hot filter coffee.', address: 'Munnar Town', lat: 10.0894, lng: 77.0609, rating: 4.4, cost: 260, timings: '7:30 AM – 11:00 AM', diet: 'veg' },
    ],
    lunch: [
      { name: 'Oceanos Restaurant', desc: 'Coastal Kerala seafood curries & appam near the beach.', address: 'Fort Kochi', lat: 9.9645, lng: 76.2408, rating: 4.5, cost: 520, timings: '12:30 PM – 3:30 PM', diet: 'non-veg' },
      { name: 'Brindhavan Pure Veg Kochi', desc: 'Authentic Kerala vegetarian sadya on banana leaf.', address: 'Palarivattom, Kochi', lat: 10.0061, lng: 76.3065, rating: 4.5, cost: 320, timings: '12:00 PM – 3:30 PM', diet: 'veg' },
      { name: 'Thaff Delicacy', desc: 'Classic Malabar biryani & traditional meals.', address: 'Alappuzha', lat: 9.4961, lng: 76.3372, rating: 4.4, cost: 380, timings: '12:00 PM – 3:30 PM', diet: 'non-veg' },
    ],
    dinner: [
      { name: 'Dhe Puttu', desc: 'Creative takes on Kerala’s beloved steamed puttu & curries.', address: 'Edappally, Kochi', lat: 10.0252, lng: 76.3085, rating: 4.5, cost: 450, timings: '7:00 PM – 10:30 PM', diet: 'both' },
      { name: 'Fort House Seafood Grill', desc: 'Waterfront lantern dining overlooking Cochin harbour.', address: 'Fort Kochi', lat: 9.9681, lng: 76.2442, rating: 4.6, cost: 680, timings: '6:30 PM – 10:30 PM', diet: 'non-veg' },
    ],
    attractions: [
      { name: 'Chinese Fishing Nets', desc: 'Iconic cantilevered wooden nets along Fort Kochi coast.', address: 'Fort Kochi', lat: 9.9683, lng: 76.2428, rating: 4.5, cost: 0, timings: '6:00 AM – 7:00 PM', mins: 60 },
      { name: 'Jew Town & Paradesi Synagogue', desc: 'Historic spice market lanes lined with antique shops.', address: 'Mattancherry', lat: 9.9574, lng: 76.2594, rating: 4.6, cost: 50, timings: '10:00 AM – 5:00 PM', mins: 90 },
      { name: 'Alleppey Backwaters Shikara Cruise', desc: 'Gliding through palm-fringed canals and emerald lagoons.', address: 'Alappuzha', lat: 9.5006, lng: 76.3461, rating: 4.8, cost: 800, timings: '8:00 AM – 5:30 PM', mins: 180 },
      { name: 'Marari Beach', desc: 'Quiet golden beach fringed with fishing hamlets.', address: 'Mararikulam', lat: 9.6001, lng: 76.2981, rating: 4.6, cost: 0, timings: 'Open 24 hrs', mins: 120 },
      { name: 'Munnar Tea Museum', desc: 'Hands-on journey through Nilgiri tea processing & tastings.', address: 'Munnar', lat: 10.0983, lng: 77.0522, rating: 4.5, cost: 125, timings: '9:00 AM – 4:00 PM', mins: 90 },
      { name: 'Eravikulam National Park', desc: 'Lush rolling hills home to the endangered Nilgiri Tahr.', address: 'Munnar', lat: 10.1942, lng: 77.0518, rating: 4.7, cost: 200, timings: '8:00 AM – 4:00 PM', mins: 150 },
    ],
  },
};

const CITY_ALIASES = {
  goa: 'goa',
  గోవా: 'goa',
  गोवा: 'goa',
  jaipur: 'jaipur',
  జైపూర్: 'jaipur',
  जयपुर: 'jaipur',
  hyderabad: 'hyderabad',
  హైదరాబాద్: 'hyderabad',
  हैदराबाद: 'hyderabad',
  manali: 'manali',
  మనాలి: 'manali',
  मनाली: 'manali',
  kerala: 'kerala',
  కేరళ: 'kerala',
  केरल: 'kerala',
  kochi: 'kerala',
  munnar: 'kerala',
  alleppey: 'kerala',
};

const MONTHS = {
  jan: 0, january: 0, జనవరి: 0, जनवरी: 0,
  feb: 1, february: 1, ఫిబ్రవరి: 1, फरवरी: 1,
  mar: 2, march: 2, మార్చి: 2, मार्च: 2,
  apr: 3, april: 3, ఏప్రిల్: 3, अप्रैल: 3,
  may: 4, మే: 4, मई: 4,
  jun: 5, june: 5, జూన్: 5, जून: 5,
  jul: 6, july: 6, జూలై: 6, जुलाई: 6,
  aug: 7, august: 7, ఆగస్టు: 7, अगस्त: 7,
  sep: 8, sept: 8, september: 8, సెప్టెంబర్: 8, सितंबर: 8,
  oct: 9, october: 9, అక్టోబర్: 9, अक्टूबर: 9,
  nov: 10, november: 10, నవంబర్: 10, नवंबर: 10,
  dec: 11, december: 11, డిసెంబర్: 11, दिसंबर: 11,
};

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function pickDestinationData(destination) {
  const key = (destination || '').toLowerCase().trim();
  for (const [alias, target] of Object.entries(CITY_ALIASES)) {
    if (key.includes(alias)) return CURATED_DESTINATIONS[target];
  }
  return buildGenericDestination(destination);
}

function buildGenericDestination(name) {
  const cleanName = name.trim() || 'Your Destination';
  const baseLat = 17.6868;
  const baseLng = 83.2185;
  return {
    name: cleanName,
    center: { lat: baseLat, lng: baseLng },
    hotels: [
      { name: `${cleanName} Budget Boutique Stay`, desc: `Clean, central accommodation in ${cleanName}.`, address: `City Center, ${cleanName}`, lat: baseLat + 0.008, lng: baseLng + 0.006, rating: 4.3, cost: 1600, timings: 'Check-in 12:00 PM' },
      { name: `${cleanName} Comfort Residency`, desc: `Well-rated mid-range hotel with breakfast option.`, address: `Main Road, ${cleanName}`, lat: baseLat - 0.006, lng: baseLng + 0.01, rating: 4.4, cost: 2600, timings: 'Check-in 2:00 PM' },
    ],
    breakfast: [
      { name: `${cleanName} Morning Cafe`, desc: 'Popular local spot for fresh breakfast & filter coffee.', address: `Central ${cleanName}`, lat: baseLat + 0.005, lng: baseLng + 0.003, rating: 4.4, cost: 280, timings: '7:30 AM – 11:00 AM' },
    ],
    lunch: [
      { name: `Heritage Kitchen ${cleanName}`, desc: 'Regional favorites and wholesome thalis.', address: `Market Area, ${cleanName}`, lat: baseLat + 0.012, lng: baseLng - 0.004, rating: 4.5, cost: 420, timings: '12:30 PM – 3:30 PM' },
    ],
    dinner: [
      { name: `Sunset Terrace ${cleanName}`, desc: 'Cozy evening dining featuring local specialties.', address: `Old Town, ${cleanName}`, lat: baseLat - 0.004, lng: baseLng + 0.014, rating: 4.5, cost: 520, timings: '7:00 PM – 10:30 PM' },
    ],
    attractions: [
      { name: `${cleanName} Historic Fort / Landmark`, desc: `Signature heritage landmark of ${cleanName}.`, address: `Old Quarter, ${cleanName}`, lat: baseLat + 0.015, lng: baseLng + 0.009, rating: 4.6, cost: 50, timings: '9:00 AM – 5:30 PM', mins: 90 },
      { name: `${cleanName} Scenic Viewpoint`, desc: `Panoramic viewpoint ideal for morning or sunset walks.`, address: `Hilltop Rd, ${cleanName}`, lat: baseLat + 0.021, lng: baseLng + 0.014, rating: 4.5, cost: 0, timings: '6:00 AM – 8:00 PM', mins: 75 },
      { name: `${cleanName} Local Craft Bazaar`, desc: `Bustling street market for textiles, art, and souvenirs.`, address: `Bazaar Lane, ${cleanName}`, lat: baseLat + 0.006, lng: baseLng - 0.009, rating: 4.4, cost: 0, timings: '10:00 AM – 8:30 PM', mins: 90 },
      { name: `${cleanName} Waterfront Promenade`, desc: `Relaxing evening stroll along the scenic shoreline.`, address: `Promenade, ${cleanName}`, lat: baseLat - 0.012, lng: baseLng + 0.018, rating: 4.5, cost: 0, timings: 'Open 24 hrs', mins: 90 },
      { name: `${cleanName} Cultural Museum`, desc: `Curated exhibits exploring local history and traditions.`, address: `Civic Square, ${cleanName}`, lat: baseLat - 0.003, lng: baseLng - 0.007, rating: 4.3, cost: 60, timings: '10:00 AM – 5:00 PM', mins: 90 },
      { name: `${cleanName} Botanical Garden`, desc: `Lush green escape perfect for a calm afternoon.`, address: `Garden Rd, ${cleanName}`, lat: baseLat + 0.018, lng: baseLng - 0.011, rating: 4.4, cost: 30, timings: '8:00 AM – 6:00 PM', mins: 75 },
    ],
  };
}

function formatPriceRange(cost) {
  if (cost <= 0) return 'Free Entry';
  if (cost <= 200) return `₹${cost} / person`;
  const low = Math.max(50, Math.round((cost * 0.85) / 50) * 50);
  const high = Math.round((cost * 1.15) / 50) * 50;
  return `₹${low.toLocaleString('en-IN')} – ₹${high.toLocaleString('en-IN')}`;
}

function filterByDiet(list, dietaryPreference = 'both') {
  if (!Array.isArray(list) || list.length === 0) return list;
  if (dietaryPreference === 'veg') {
    const vegOnly = list.filter((r) => r.diet === 'veg' || r.diet === 'both' || !r.diet);
    const pureVeg = vegOnly.filter((r) => r.diet === 'veg');
    return pureVeg.length > 0 ? pureVeg : vegOnly;
  }
  if (dietaryPreference === 'non-veg') {
    const nonVeg = list.filter((r) => r.diet === 'non-veg');
    return nonVeg.length > 0 ? nonVeg : list;
  }
  return list;
}

export function fallbackGenerateItinerary({
  destination,
  startDate,
  endDate,
  budget,
  travelers,
  dietaryPreference = 'both',
  preferences = '',
}) {
  const data = pickDestinationData(destination);
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const numDays = Math.min(7, Math.max(1, Math.floor((end - start) / 86400000) + 1));

  const bfList = filterByDiet(data.breakfast, dietaryPreference);
  const lnList = filterByDiet(data.lunch, dietaryPreference);
  const dnList = filterByDiet(data.dinner, dietaryPreference);
  const dietLabel =
    dietaryPreference === 'veg'
      ? 'Pure Veg'
      : dietaryPreference === 'non-veg'
      ? 'Non-Veg'
      : 'Veg & Non-Veg';

  // Choose hotel tier proportionally to per-night budget
  const stayBudgetPerNight = (budget * 0.36) / numDays;
  const sortedHotels = [...data.hotels].sort((a, b) => a.cost - b.cost);
  const pickedHotel =
    sortedHotels.find((h) => h.cost <= stayBudgetPerNight * 1.15) || sortedHotels[0];

  const items = [];
  const usedAttractions = data.attractions;
  const spotsPerDay = Math.max(2, Math.min(3, Math.ceil(usedAttractions.length / numDays)));

  for (let day = 1; day <= numDays; day++) {
    // Pick hotel (same hotel or alternate scenic area on multi-day trips)
    const hotel =
      numDays >= 4 && day > Math.ceil(numDays / 2) && data.hotels[2]
        ? data.hotels[2]
        : pickedHotel;
    const roomCount = Math.ceil(travelers / 2);
    const hotelCost = Math.round(hotel.cost * roomCount);

    items.push({
      dayNumber: day,
      itemType: 'hotel',
      sortOrder: 0,
      name: hotel.name,
      description: hotel.desc,
      address: hotel.address,
      lat: hotel.lat,
      lng: hotel.lng,
      rating: hotel.rating,
      priceRange: formatPriceRange(hotelCost),
      estimatedCost: hotelCost,
      timings: hotel.timings,
      durationMins: null,
      notes: `Estimated for ${roomCount} room${roomCount > 1 ? 's' : ''} (${travelers} traveler${travelers > 1 ? 's' : ''}).`,
    });

    const bf = bfList[(day - 1) % bfList.length];
    items.push({
      dayNumber: day,
      itemType: 'breakfast',
      sortOrder: 1,
      name: bf.name,
      description: bf.desc,
      address: bf.address,
      lat: bf.lat,
      lng: bf.lng,
      rating: bf.rating,
      priceRange: formatPriceRange(bf.cost * travelers),
      estimatedCost: bf.cost * travelers,
      timings: bf.timings,
      durationMins: 60,
      dietaryTag: dietaryPreference === 'veg' ? 'veg' : bf.diet || dietaryPreference,
      notes: `${dietLabel} breakfast stop`,
    });

    const ln = lnList[(day - 1) % lnList.length];
    items.push({
      dayNumber: day,
      itemType: 'lunch',
      sortOrder: 3,
      name: ln.name,
      description: ln.desc,
      address: ln.address,
      lat: ln.lat,
      lng: ln.lng,
      rating: ln.rating,
      priceRange: formatPriceRange(ln.cost * travelers),
      estimatedCost: ln.cost * travelers,
      timings: ln.timings,
      durationMins: 75,
      dietaryTag: dietaryPreference === 'veg' ? 'veg' : ln.diet || dietaryPreference,
      notes: `${dietLabel} lunch stop`,
    });

    const dn = dnList[(day - 1) % dnList.length];
    items.push({
      dayNumber: day,
      itemType: 'dinner',
      sortOrder: 5,
      name: dn.name,
      description: dn.desc,
      address: dn.address,
      lat: dn.lat,
      lng: dn.lng,
      rating: dn.rating,
      priceRange: formatPriceRange(dn.cost * travelers),
      estimatedCost: dn.cost * travelers,
      timings: dn.timings,
      durationMins: 90,
      dietaryTag: dietaryPreference === 'veg' ? 'veg' : dn.diet || dietaryPreference,
      notes: `${dietLabel} dinner stop`,
    });

    for (let s = 0; s < spotsPerDay; s++) {
      const idx = ((day - 1) * spotsPerDay + s) % usedAttractions.length;
      const spot = usedAttractions[idx];
      items.push({
        dayNumber: day,
        itemType: 'attraction',
        sortOrder: 2 + s,
        name: spot.name,
        description: spot.desc,
        address: spot.address,
        lat: spot.lat,
        lng: spot.lng,
        rating: spot.rating,
        priceRange: spot.cost > 0 ? formatPriceRange(spot.cost * travelers) : 'Free Entry',
        estimatedCost: spot.cost * travelers,
        timings: spot.timings,
        durationMins: spot.mins || 90,
        notes: 'Grouped by proximity for minimal travel time.',
      });
    }
  }

  const trip = {
    title: `${numDays}-Day ${data.name} Getaway`,
    destination: data.name,
    startDate,
    endDate,
    numDays,
    travelers,
    dietaryPreference,
    totalBudget: budget,
    currency: 'INR',
    center: data.center,
    summary: `A proximity-grouped ${numDays}-day ${dietLabel.toLowerCase()} dining itinerary in ${data.name} tailored for ${travelers} traveler${travelers > 1 ? 's' : ''} within ₹${Number(budget).toLocaleString('en-IN')}${preferences ? ` (${preferences})` : ''}.`,
    aiSource: 'demo',
    items,
  };

  return enforceBudget(trip);
}

const MESSAGES = {
  en: {
    missing: (fields) => `I'd love to plan that! Could you also share the ${fields.join(', ')}?`,
    ready: (f) => `Got it! Planning ${f.numDays || ''} day(s) in ${f.destination} for ${f.travelers || 1} traveler(s) under ₹${Number(f.budget).toLocaleString('en-IN')}.`,
    modifyReady: 'Got it! I can update your itinerary with that change.',
    replacedHotel: (day, name, cost) => `Replaced Day ${day} hotel with ${name} (approx ₹${cost.toLocaleString('en-IN')}), a more budget-friendly option.`,
    addedPlace: (day, name) => `Added ${name} to Day ${day} and re-grouped stops by proximity.`,
    cheaperAll: 'Adjusted hotel and dining costs across your itinerary to save more of your budget.',
    genericMod: 'Updated your itinerary based on your request and re-balanced the budget.',
  },
  te: {
    missing: (fields) => `నేను మీ ప్రయాణాన్ని ప్లాన్ చేస్తాను! దయచేసి ${fields.join(', ')} కూడా చెప్పగలరా?`,
    ready: (f) => `సరే! ${f.destination} కోసం ${f.numDays || ''} రోజులు, ${f.travelers || 1} మంది ప్రయాణికులు, ₹${Number(f.budget).toLocaleString('en-IN')} బడ్జెట్‌లో ప్లాన్ సిద్ధం చేస్తున్నాను.`,
    modifyReady: 'సరే! మీ ప్లాన్‌ను ఆ మార్పుతో అప్‌డేట్ చేస్తున్నాను.',
    replacedHotel: (day, name, cost) => `రోజు ${day} హోటల్‌ను తక్కువ ధర గల ${name} (సుమారు ₹${cost.toLocaleString('en-IN')}) తో మార్చాను.`,
    addedPlace: (day, name) => `రోజు ${day} లో ${name} ను చేర్చాను మరియు దగ్గరి స్థలాల ప్రకారం అమర్చాను.`,
    cheaperAll: 'మీ బడ్జెట్‌ను ఆదా చేసేలా హోటల్ మరియు భోజన ఖర్చులను తగ్గించాను.',
    genericMod: 'మీ అభ్యర్థన ప్రకారం ట్రిప్ ప్లాన్‌ను అప్‌డేట్ చేశాను.',
  },
  hi: {
    missing: (fields) => `मैं आपकी यात्रा की योजना बनाऊँगा! कृपया ${fields.join(', ')} भी बताएं।`,
    ready: (f) => `ठीक है! ${f.destination} के लिए ${f.numDays || ''} दिन, ${f.travelers || 1} यात्री और ₹${Number(f.budget).toLocaleString('en-IN')} बजट में प्लान बना रहा हूँ।`,
    modifyReady: 'ठीक है! मैं आपके प्लान में यह बदलाव कर रहा हूँ।',
    replacedHotel: (day, name, cost) => `दिन ${day} का होटल बदलकर ${name} (लगभग ₹${cost.toLocaleString('en-IN')}) कर दिया है।`,
    addedPlace: (day, name) => `दिन ${day} में ${name} जोड़ दिया है और नज़दीकी जगहों के हिसाब से व्यवस्थित किया है।`,
    cheaperAll: 'आपका बजट बचाने के लिए होटल और खाने का खर्च कम कर दिया गया है।',
    genericMod: 'आपके निर्देश के अनुसार प्लान अपडेट कर दिया गया है।',
  },
};

const FIELD_LABELS = {
  en: { destination: 'destination', startDate: 'start date', endDate: 'end date (up to 7 days)', budget: 'total budget in INR', travelers: 'number of travelers' },
  te: { destination: 'గమ్యస్థానం', startDate: 'ప్రారంభ తేదీ', endDate: 'ముగింపు తేదీ (గరిష్టంగా 7 రోజులు)', budget: 'మొత్తం బడ్జెట్ (INR)', travelers: 'ప్రయాణికుల సంఖ్య' },
  hi: { destination: 'गंतव्य (destination)', startDate: 'शुरुआत की तारीख', endDate: 'अंतिम तारीख (अधिकतम 7 दिन)', budget: 'कुल बजट (INR)', travelers: 'यात्रियों की संख्या' },
};

export function fallbackParseIntent({ transcript, language = 'en', currentForm = {}, hasActiveTrip = false }) {
  const text = transcript.trim();
  const lower = text.toLowerCase();
  const lang = MESSAGES[language] ? language : 'en';

  // Detect if user wants to modify an existing itinerary
  const isModifyVerb =
    /(replace|change|swap|add|remove|delete|cheaper|upgrade|budget|instead|shift|move|మార్చ|చేర్చ|తగ్గించ|बदल|जोड़|हटा|सस्ता)/.test(lower);
  if (hasActiveTrip && isModifyVerb) {
    return {
      action: 'modify',
      extracted: {},
      missingFields: [],
      followUpQuestion: MESSAGES[lang].modifyReady,
      modificationInstruction: text,
      aiSource: 'demo',
    };
  }

  const extracted = {
    destination: currentForm.destination || '',
    startDate: currentForm.startDate || '',
    endDate: currentForm.endDate || '',
    budget: currentForm.budget ? Number(currentForm.budget) : null,
    travelers: currentForm.travelers ? Number(currentForm.travelers) : null,
    dietaryPreference: currentForm.dietaryPreference || 'both',
  };

  // Dietary preference extraction (EN / TE / HI / Tanglish)
  if (/(non[\s-]?veg|meat|seafood|chicken|mutton|fish|బిర్యాని|మాంసాహార|నాన్[\s-]?వెజ్|नॉन[\s-]?वेज|मांसाहारी)/.test(lower)) {
    extracted.dietaryPreference = 'non-veg';
  } else if (/(pure\s*veg|vegetarian|\bveg\b|శాకాహార|వెజ్|शाकाहारी|\bवेज\b)/.test(lower)) {
    extracted.dietaryPreference = 'veg';
  } else if (/(both veg|veg and non|veg\/non)/.test(lower)) {
    extracted.dietaryPreference = 'both';
  }

  // Destination extraction
  for (const [alias, target] of Object.entries(CITY_ALIASES)) {
    if (lower.includes(alias)) {
      extracted.destination = CURATED_DESTINATIONS[target].name;
      break;
    }
  }
  if (!extracted.destination) {
    const inMatch = text.match(/\b(?:in|to|for|visit)\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/i);
    if (inMatch) {
      const candidate = inMatch[1].replace(/\b(under|from|for|with|days?)\b.*$/i, '').trim();
      if (candidate.length >= 3 && !/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(candidate)) {
        extracted.destination = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }

  // Also handle simple spoken word numbers ("twenty thousand", "five days", "two people")
  const normalizedLower = lower
    .replace(/\bten thousand\b/g, '10000')
    .replace(/\bfifteen thousand\b/g, '15000')
    .replace(/\btwenty thousand\b/g, '20000')
    .replace(/\btwenty five thousand\b/g, '25000')
    .replace(/\bthirty thousand\b/g, '30000')
    .replace(/\bforty thousand\b/g, '40000')
    .replace(/\bfifty thousand\b/g, '50000')
    .replace(/\bone day\b/g, '1 day')
    .replace(/\btwo days\b/g, '2 days')
    .replace(/\bthree days\b/g, '3 days')
    .replace(/\bfour days\b/g, '4 days')
    .replace(/\bfive days\b/g, '5 days')
    .replace(/\bsix days\b/g, '6 days')
    .replace(/\bseven days\b/g, '7 days')
    .replace(/\bone (?:person|traveler|traveller)\b/g, '1 traveler')
    .replace(/\btwo (?:people|persons|travelers|travellers|friends)\b/g, '2 travelers')
    .replace(/\bthree (?:people|persons|travelers|travellers|friends)\b/g, '3 travelers')
    .replace(/\bfour (?:people|persons|travelers|travellers|friends)\b/g, '4 travelers')
    .replace(/\bfive (?:people|persons|travelers|travellers|friends)\b/g, '5 travelers');

  // Budget extraction (supports 30,000, 30000, 30k, 30 వేలు, 30 हजार)
  const kMatch = normalizedLower.match(/(?:under|budget|within|rs\.?|₹|inr)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|వేలు|వేల|हजार|हज़ार)\b/i);
  if (kMatch) {
    extracted.budget = Math.round(Number(kMatch[1]) * 1000);
  } else {
    const numMatches = [...normalizedLower.matchAll(/(?:under|budget|within|rs\.?|₹|inr)?\s*(\d{1,3}(?:,\d{3})+|\d{4,7})\b/gi)];
    for (const m of numMatches) {
      const val = Number(m[1].replace(/,/g, ''));
      if (val >= 2000 && val !== 2025 && val !== 2026 && val !== 2027 && val !== 2028) {
        extracted.budget = val;
        break;
      }
    }
  }

  // Days extraction
  let numDays = null;
  const daysMatch = normalizedLower.match(/(\d+)\s*(?:day|days|rojulu|రోజులు|రోజు|दिन)/i);
  if (daysMatch) {
    numDays = Math.min(7, Math.max(1, Number(daysMatch[1])));
  }

  // Travelers extraction
  if (/\b(solo|alone|myself|single|ఒక్కడినే|ఒక్కరికే|अकेले)\b/i.test(normalizedLower)) {
    extracted.travelers = 1;
  } else if (/\b(couple|two of us|honeymoon|జంట|ఇద్దరు|idhariki|iddariki)\b/i.test(normalizedLower)) {
    extracted.travelers = 2;
  } else {
    const travMatch = normalizedLower.match(/(\d+)\s*(?:traveler|travelers|traveller|travellers|people|persons|friends|members|mandi|మంది|लोग|यात्री)/i);
    if (travMatch) {
      extracted.travelers = Math.min(20, Math.max(1, Number(travMatch[1])));
    }
  }

  // Start date extraction ("from Jan 10", "Jan 10", "2027-01-10")
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    extracted.startDate = isoMatch[1];
  } else {
    const now = new Date();
    const monthNamesPattern = Object.keys(MONTHS).join('|');
    const mdMatch = lower.match(new RegExp(`(${monthNamesPattern})\\s+(\\d{1,2})(?:st|nd|rd|th)?`, 'i'));
    const dmMatch = lower.match(new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthNamesPattern})`, 'i'));
    if (mdMatch || dmMatch) {
      const monthStr = mdMatch ? mdMatch[1].toLowerCase() : dmMatch[2].toLowerCase();
      const dayNum = Number(mdMatch ? mdMatch[2] : dmMatch[1]);
      const monthIdx = MONTHS[monthStr];
      if (monthIdx != null && dayNum >= 1 && dayNum <= 31) {
        let year = now.getFullYear();
        const candidate = new Date(year, monthIdx, dayNum);
        if (candidate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
          year += 1;
        }
        extracted.startDate = toISODate(new Date(year, monthIdx, dayNum));
      }
    }
  }

  if (extracted.startDate && numDays) {
    extracted.endDate = addDays(extracted.startDate, numDays - 1);
  } else if (!extracted.startDate && numDays) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    extracted.startDate = toISODate(tomorrow);
    extracted.endDate = addDays(extracted.startDate, numDays - 1);
  }

  const missingFields = [];
  if (!extracted.destination) missingFields.push('destination');
  if (!extracted.startDate) missingFields.push('startDate');
  if (!extracted.endDate) missingFields.push('endDate');
  if (!extracted.budget) missingFields.push('budget');
  if (!extracted.travelers) missingFields.push('travelers');

  const labelMap = FIELD_LABELS[lang];
  const followUpQuestion =
    missingFields.length > 0
      ? MESSAGES[lang].missing(missingFields.map((f) => labelMap[f]))
      : MESSAGES[lang].ready({
          destination: extracted.destination,
          numDays: numDays || 3,
          travelers: extracted.travelers,
          budget: extracted.budget,
        });

  return {
    action: missingFields.length === 0 ? 'generate' : 'fill_form',
    extracted,
    missingFields,
    followUpQuestion,
    aiSource: 'demo',
  };
}

export function fallbackModifyItinerary({ instruction, trip, language = 'en' }) {
  const lower = instruction.toLowerCase();
  const lang = MESSAGES[language] ? language : 'en';
  const dayMatch = lower.match(/(?:day|రోజు|दिन)\s*(\d)/i);
  const targetDay = dayMatch ? Math.min(trip.numDays, Math.max(1, Number(dayMatch[1]))) : 1;
  const items = trip.items.map((item) => ({ ...item }));
  let message = MESSAGES[lang].genericMod;

  if (/(veg|non[\s-]?veg|vegetarian|శాకాహార|వెజ్|నాన్[\s-]?వెజ్|वेज|नॉन[\s-]?वेज)/.test(lower)) {
    const targetDiet = /(non[\s-]?veg|నాన్[\s-]?వెజ్|नॉन[\s-]?वेज)/.test(lower) ? 'non-veg' : 'veg';
    const destData = pickDestinationData(trip.destination);
    const bfList = filterByDiet(destData.breakfast, targetDiet);
    const lnList = filterByDiet(destData.lunch, targetDiet);
    const dnList = filterByDiet(destData.dinner, targetDiet);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!['breakfast', 'lunch', 'dinner'].includes(it.itemType)) continue;
      const pool = it.itemType === 'breakfast' ? bfList : it.itemType === 'lunch' ? lnList : dnList;
      const pick = pool[(it.dayNumber - 1) % pool.length];
      if (pick) {
        items[i] = {
          ...it,
          name: pick.name,
          description: pick.desc,
          address: pick.address,
          lat: pick.lat,
          lng: pick.lng,
          rating: pick.rating,
          estimatedCost: pick.cost * trip.travelers,
          priceRange: formatPriceRange(pick.cost * trip.travelers),
          timings: pick.timings,
          dietaryTag: targetDiet,
          notes: `Switched to ${targetDiet === 'veg' ? 'Pure Veg' : 'Non-Veg'} by voice request.`,
        };
      }
    }
    const updatedDiet = enforceBudget({ ...trip, dietaryPreference: targetDiet, items });
    return {
      trip: updatedDiet,
      message: `Switched all restaurants to ${targetDiet === 'veg' ? 'Pure Veg' : 'Non-Veg'} options across your trip!`,
      aiSource: 'demo',
    };
  }

  if (/(hotel|stay|room|హోటల్|होटल)/.test(lower) && /(cheaper|budget|low|less|affordable|తక్కువ|सस्ता|बजट)/.test(lower)) {
    const idx = items.findIndex((i) => i.dayNumber === targetDay && i.itemType === 'hotel');
    if (idx !== -1) {
      const old = items[idx];
      const cheaperCost = Math.max(800, Math.round((old.estimatedCost * 0.65) / 50) * 50);
      const newName = old.name.includes('Budget') ? `${trip.destination} Value Inn` : `Budget Stay near ${old.address || trip.destination}`;
      items[idx] = {
        ...old,
        name: newName,
        description: `Wallet-friendly stay chosen to reduce Day ${targetDay} accommodation cost.`,
        estimatedCost: cheaperCost,
        priceRange: formatPriceRange(cheaperCost),
        rating: Math.max(4.0, Number(((old.rating || 4.3) - 0.1).toFixed(1))),
        notes: 'Replaced by voice request for a cheaper option.',
      };
      message = MESSAGES[lang].replacedHotel(targetDay, newName, cheaperCost);
    }
  } else if (/(add|include|visit|చేర్చ|जोड़)/.test(lower)) {
    const destData = pickDestinationData(trip.destination);
    let candidate = null;
    if (/beach|బీచ్|समुद्र|ब‍ीच/.test(lower)) {
      candidate =
        destData.attractions.find(
          (a) =>
            (a.tag === 'beach' || a.name.toLowerCase().includes('beach')) &&
            !items.some((i) => i.dayNumber === targetDay && i.name === a.name)
        ) || {
          name: `${trip.destination} Sunset Beach`,
          desc: 'Relaxing sandy shoreline added for sunset views.',
          address: `Coastline, ${trip.destination}`,
          lat: (trip.center?.lat || 15.49) + 0.015,
          lng: (trip.center?.lng || 73.82) - 0.012,
          rating: 4.5,
          cost: 0,
          timings: 'Open 24 hrs',
          mins: 90,
        };
    } else if (/cafe|coffee|restaurant|food|కేఫ్|कैफे/.test(lower)) {
      candidate = {
        name: `Local Artisan Cafe (${trip.destination})`,
        desc: 'Cozy cafe spot added for coffee and light bites.',
        address: trip.destination,
        lat: (trip.center?.lat || 15.49) + 0.008,
        lng: (trip.center?.lng || 73.82) + 0.009,
        rating: 4.5,
        cost: 300,
        timings: '10:00 AM – 9:00 PM',
        mins: 60,
      };
    } else if (/temple|fort|museum|park|garden|lake/.test(lower)) {
      const noun = lower.match(/(temple|fort|museum|park|garden|lake)/)[1];
      const cap = noun.charAt(0).toUpperCase() + noun.slice(1);
      candidate = {
        name: `${trip.destination} Heritage ${cap}`,
        desc: `Added scenic ${noun} stop tailored to your request.`,
        address: trip.destination,
        lat: (trip.center?.lat || 15.49) + 0.012,
        lng: (trip.center?.lng || 73.82) + 0.007,
        rating: 4.5,
        cost: 50,
        timings: '8:00 AM – 6:30 PM',
        mins: 75,
      };
    } else {
      candidate =
        destData.attractions.find((a) => !items.some((i) => i.name === a.name)) || {
          name: `${trip.destination} Local Highlight`,
          desc: 'Additional recommended stop grouped nearby.',
          address: trip.destination,
          lat: (trip.center?.lat || 15.49) + 0.01,
          lng: (trip.center?.lng || 73.82) - 0.008,
          rating: 4.5,
          cost: 100,
          timings: '9:00 AM – 6:00 PM',
          mins: 90,
        };
    }

    items.push({
      dayNumber: targetDay,
      itemType: 'attraction',
      sortOrder: 4,
      name: candidate.name,
      description: candidate.desc,
      address: candidate.address,
      lat: candidate.lat,
      lng: candidate.lng,
      rating: candidate.rating,
      priceRange: candidate.cost > 0 ? formatPriceRange(candidate.cost * trip.travelers) : 'Free Entry',
      estimatedCost: candidate.cost * trip.travelers,
      timings: candidate.timings,
      durationMins: candidate.mins || 90,
      notes: 'Added via voice assistant.',
    });
    message = MESSAGES[lang].addedPlace(targetDay, candidate.name);
  } else if (/(remove|delete|drop|తొలగించ|हटा)/.test(lower)) {
    const idx = items.findIndex(
      (i) => i.dayNumber === targetDay && i.itemType === 'attraction'
    );
    if (idx !== -1) {
      const removed = items.splice(idx, 1)[0];
      message = `Removed ${removed.name} from Day ${targetDay}.`;
    }
  } else if (/(cheaper|save|reduce|budget|తక్కువ|सस्ता)/.test(lower)) {
    for (const item of items) {
      if (['hotel', 'dinner', 'lunch'].includes(item.itemType)) {
        item.estimatedCost = Math.round((item.estimatedCost * 0.8) / 10) * 10;
        item.priceRange = formatPriceRange(item.estimatedCost);
      }
    }
    message = MESSAGES[lang].cheaperAll;
  }

  const updated = enforceBudget({ ...trip, items });
  return { trip: updated, message, aiSource: 'demo' };
}
