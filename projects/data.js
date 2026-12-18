// Every project, in one place. The gallery reads from here.
const P = (o) => ({ m: 0, w: 0, links: [], features: [], ...o });
const play = (id) => ['Google Play', `https://play.google.com/store/apps/details?id=${id}`];
const ios = (path) => ['App Store', `https://apps.apple.com/us/app/${path}`];

export const CATS = { mobile: 'Mobile apps', web: 'Web & platforms', pos: 'Restaurant & retail', tools: 'Tools & systems' };

export const PROJECTS = [
  P({ slug: 'koala', name: 'Koala Grow', ar: 'كوالا غرو', cat: 'mobile', color: '#7d9b45', m: 9, logo: './projects/logos/koala.png',
    tagline: 'Parenting, in Arabic, made warm', tags: ['Parenting', 'Arabic RTL', 'AI assistant'],
    year: '2026', role: 'Full-stack developer', stack: ['Flutter', 'Cubit', 'Laravel', 'React', 'MySQL'],
    summary: 'A parenting and child development platform with an Arabic-first mobile app, API and admin panel.',
    about: ['Koala Grow helps parents follow their children’s growth in one place. I built the Flutter app, the Laravel API behind it and the React admin panel.', 'The app is right-to-left from the first screen, with its own illustrated nursery design language instead of a stock Material look.'],
    features: [['Children', 'Child profiles, daily tasks, progress and memories.'], ['Community', 'Posts, chat and consultations with specialists.'], ['Kitchen', 'Meal plans, shopping lists and a family cookbook.'], ['Nafsiti', 'A space for the parent’s own wellbeing, with an AI assistant.']] }),

  P({ slug: 'igotplans', name: 'IGotPlans', cat: 'mobile', color: '#ff6a4d', m: 9, logo: './projects/logos/igotplans.jpg',
    tagline: 'Events, from invitation to check-in', tags: ['Events', '3 apps', 'Payments'],
    year: '2025 – 2026', role: 'Senior Flutter developer · The Art Click', stack: ['Flutter', 'BLoC', 'Laravel', 'Firebase', 'MyFatoorah', 'Google Maps'],
    summary: 'A three-app event ecosystem: one for guests, one for service providers, one for managers at the door.',
    about: ['IGotPlans connects the people who attend events, the providers who serve them and the managers who run them. Each has its own app on top of one Laravel backend, built with a team.'],
    features: [['Guest app', 'Discover and book events, tickets, private invitations, friends and a wallet.'], ['Provider app', 'Onboarding, services, availability and incoming orders.'], ['Manager app', 'Events and venues, booking requests, payments and QR check-in.'], ['Platform', 'Social sign-in, push notifications, maps and payment gateways.']],
    links: [['Guest · iOS', ios('igotplans-ksa/id6467752440')[1]], ['Guest · Android', play('com.artclick.igotplan.testing')[1]], ['Provider · iOS', ios('igp-sp/id6755782928')[1]], ['Provider · Android', play('com.igp.sp.app')[1]], ['Manager · iOS', ios('igp-managers/id6757267540')[1]], ['Manager · Android', play('com.igp.managers.app')[1]]] }),

  P({ slug: 'seawise', name: 'Seawise', cat: 'mobile', color: '#2cc7f0', logo: './projects/logos/dic.png', m: 2,
    tagline: 'Ship emissions, tracked live', tags: ['Maritime', 'Life cycle analysis', 'Real time'],
    year: '2026', role: 'Senior Flutter developer · DIC', stack: ['Flutter', 'BLoC', 'MQTT', 'WebSocket', 'OpenStreetMap', 'fl_chart', 'freeRASP'],
    summary: 'Life cycle emission monitoring for ships: live positions, telemetry and GHG, CO₂, SOx and NOx figures.',
    about: ['Seawise shows where a vessel is and what it is emitting. Telemetry arrives over MQTT and WebSocket, and the app turns it into life cycle assessment figures on maps and charts.'],
    features: [['Live tracking', 'Vessel positions and tracks on OpenStreetMap.'], ['Roles', 'Separate vessel operator, port operator and permission flows.'], ['Reports', 'Project dashboards, AI reports, documents and a media library.'], ['Security', 'Passkeys, biometrics and runtime protection with freeRASP.']] }),

  P({ slug: 'pulsehub', name: 'PulseHub', cat: 'mobile', color: '#2ee6a6', logo: './projects/logos/dic.png', m: 1,
    tagline: 'Industrial IoT on your phone', tags: ['IoT', 'Sensors', 'Dashboards'],
    year: '2024 – 2026', role: 'Senior Flutter developer · DIC (lead on the app)', stack: ['Flutter', 'BLoC', 'MQTT', 'WebSocket', 'Firebase', 'fl_chart'],
    summary: 'Live telemetry from 500+ building sensors on real-time dashboards, with QR hardware onboarding.',
    about: ['PulseHub is an industrial and building monitoring platform. Sensor data streams in over MQTT, and engineers read it as dashboards, maps and reports.', 'It runs on Android, iOS and the web from one codebase.'],
    features: [['Sensors', 'Configure data sources and watch readings live.'], ['Onboarding', 'Scan a QR code or barcode to register hardware.'], ['Reports', 'Project reports and AI-written summaries, exported to PDF and spreadsheets.'], ['Collaboration', 'Projects, a media library and passkey or biometric sign-in.']] }),

  P({ slug: 'pulsefin', name: 'PulseFin', cat: 'mobile', color: '#4b6bff', logo: './projects/logos/dic.png',
    tagline: 'Projects, providers and people, secured', tags: ['Finance', 'Users & access', 'Secure'],
    year: '2025 – 2026', role: 'Senior Flutter developer · DIC', stack: ['Flutter', 'BLoC', 'Firebase', 'WebSocket', 'Passkeys'],
    summary: 'Financial and user management with role-based access and multi-factor sign-in for 2,000+ users.',
    about: ['PulseFin manages projects, their providers and the people who work on them, with custom reports and forecasts.'],
    features: [['Users', 'User management with role-based access.'], ['Sign-in', 'Passkeys, biometrics, Google sign-in and encrypted storage.'], ['Projects', 'Projects, providers, parameters and documents.']] }),

  P({ slug: 'projectshub', name: 'ProjectsHub', cat: 'mobile', color: '#6aa7ff', logo: './projects/logos/dic.png', m: 1,
    tagline: 'A program office in your pocket', tags: ['PMO', 'Portfolios', 'Risk'],
    year: '2025 – 2026', role: 'Senior Flutter developer · DIC', stack: ['Flutter', 'BLoC', 'Firebase', 'WebSocket', 'fl_chart'],
    summary: 'PRINCE2-inspired program delivery: portfolios, project dashboards, risk registers and reusable assets.',
    about: ['ProjectsHub gives a project management office one workspace for its portfolio: what is running, what is at risk and which assets can be reused.'],
    features: [['Portfolio', 'Project list, details and dashboards.'], ['Risk register', 'Log, rate and follow project risks.'], ['Hub', 'Shared documents, media and project assets.']] }),

  P({ slug: 'motobox', name: 'Motobox', cat: 'mobile', color: '#ff6a1f', m: 1, logo: './projects/logos/motobox.jpg',
    tagline: 'Delivery for riders, stores and customers', tags: ['Delivery', '3 apps', 'Live location'],
    year: '2025', role: 'Flutter developer', stack: ['Flutter', 'BLoC', 'WebSocket', 'Isolates', 'Maps'],
    summary: 'Customer, partner-store and driver apps with live location.',
    about: ['Motobox is a delivery ecosystem with one app for each side of an order.'],
    features: [['Customer', 'Ordering, live order tracking and a wallet.'], ['Partner store', 'Menu management and incoming orders.'], ['Driver', 'Location telemetry over WebSocket from a background isolate.']],
    links: [play('com.motoboxapp.customer'), ios('motobox/id6482997036')] }),

  P({ slug: 'qurani', name: 'Qurani', cat: 'mobile', color: '#3d8bff', m: 1, logo: './projects/logos/qurani.png',
    tagline: 'Read, listen, pray on time', tags: ['Quran', 'Qibla AR', 'Offline'],
    year: '2024', role: 'Flutter developer', stack: ['Flutter', 'Audio', 'AR compass', 'Offline caching'],
    summary: 'Quran reader, prayer alerts and an AR Qibla finder, with 500+ downloads.',
    about: ['A worship companion that keeps working without a connection.'],
    features: [['Reader', 'Adjustable Quran scripts, tafsir and translations.'], ['Listen', 'Recitations from well-known readers.'], ['Prayer', 'Location-based prayer alerts and an AR Qibla finder.']],
    links: [play('com.quraniapp')] }),

  P({ slug: 'iden', name: 'Iden', cat: 'mobile', color: '#c77dff', m: 3, logo: './projects/logos/iden.jpg',
    tagline: 'Your business card, always current', tags: ['vCard', 'Booking', 'Arabic RTL'],
    year: '2026', role: 'Flutter developer', stack: ['Flutter', 'Signals', 'BLoC', 'Retrofit', 'fl_chart'],
    summary: 'Digital business cards with an appointment booker, enquiries and profile analytics.',
    about: ['Iden turns a business card into a live page with bookings and enquiries, fully localised in Arabic.'],
    features: [['Cards', 'Create and share digital cards.'], ['Appointments', 'Let visitors book time.'], ['Insights', 'Visits and enquiries on a dashboard.']],
    links: [ios('iden-eco/id6760286418')] }),

  P({ slug: 'ayadina', name: 'Ayadina', ar: 'أيادينا', cat: 'mobile', color: '#3fbf55', m: 4, logo: './projects/logos/ayadina.png',
    tagline: 'Egypt’s handmade work, one search away', tags: ['Marketplace', 'Handmade', 'Arabic RTL'],
    year: '2024 – 2026', role: 'Developer · with Mohamed Beshir', stack: ['Android', 'Google Play'],
    summary: 'A marketplace for Egyptian handicrafts: makers list their work and buyers find them by craft and area. 1K+ downloads on Google Play.',
    about: ['Ayadina lets people who make things by hand register and show their work in one place. Buyers pick a craft, a governorate and an area, then browse each maker’s photos and reach them on WhatsApp.', 'The whole app is in Arabic, right to left, in a bright green and rainbow-hands identity.'],
    features: [['For makers', 'Register, add an ad and show previous work.'], ['Search', 'Pick a craft, a governorate and an area to narrow the results.'], ['Profiles', 'Maker photos, ratings and a WhatsApp button.'], ['Live', '3.9 stars from 19 reviews on Google Play.']],
    links: [play('com.ayadina.handmade')] }),

  P({ slug: 'negoom', name: 'Negoom El-Rewayat', ar: 'نجوم الروايات', cat: 'mobile', color: '#c46bff', m: 1, logo: './projects/logos/negoom.png',
    tagline: '158K+ readers across MENA', tags: ['Reading', 'Community', 'Offline'],
    year: '2023', role: 'Flutter developer', stack: ['Flutter', 'Firebase', 'AdMob'],
    summary: 'A novel reading app with offline caching, reader settings and a community.',
    about: ['An Arabic reading app built around comfort: read offline, tune the page to your eyes and talk with other readers.'],
    features: [['Reader', 'Offline reading with customisation.'], ['Community', 'Readers follow and discuss stories.'], ['Ads', 'Full AdMob integration.']] }),

  P({ slug: 'orderatk', name: 'Orderatk', cat: 'pos', color: '#7bd45c', m: 1, w: 5, logo: './projects/logos/orderatk.png',
    tagline: 'Your restaurant’s own ordering', tags: ['Restaurants', 'Multi-branch', 'Bilingual'],
    year: '2026', role: 'Solo full-stack developer', stack: ['Laravel', 'React', 'TypeScript', 'Sanctum', 'Leaflet', 'SQLite / MySQL'],
    summary: 'Multi-branch restaurant ordering: a storefront in English and Arabic, and an admin workspace.',
    about: ['Orderatk gives a restaurant its own ordering channel instead of a marketplace. Customers pick a branch, order for pickup or delivery and follow the order; staff run it from the admin.'],
    features: [['Storefront', 'Branch picker, menu with add-ons, coupons and phone verification.'], ['Delivery', 'Delivery areas drawn on a map, opening hours and order tracking.'], ['Admin', 'Live order queue, products, banners and staff.'], ['Branding', 'Name, logo and colours change the whole storefront.']] }),

  P({ slug: 'bulldozer', name: 'Bulldozer POS', ar: 'البلدوزر', cat: 'pos', color: '#2f6bff', w: 5, logo: './projects/logos/bulldozer.png',
    tagline: 'The whole shop on one Arabic screen', tags: ['POS', 'Inventory', 'Arabic'],
    year: '2025 – 2026', role: 'Solo developer and support', stack: ['Laravel', 'PHP', 'MySQL', 'Blade'],
    summary: 'Point of sale and back office for retail: sales, stock, purchases, shifts, staff and reports.',
    about: ['Bulldozer is a complete Arabic point of sale for retail shops, from the cashier screen to financial reports.'],
    features: [['Sales', 'Fast invoices, several price types, returns and suspended sales.'], ['Stock', 'Warehouses, transfers, barcodes and low-stock alerts.'], ['Money', 'Shifts, expenses, customer and supplier balances.'], ['Team', 'Roles, permissions and an activity log.']] }),

  P({ slug: 'mat3m', name: 'Coffee Shop POS', cat: 'pos', color: '#c98a4b', w: 5, logo: './projects/logos/mat3m.png',
    tagline: 'Built for the counter, works offline', tags: ['Café', 'Kitchen display', 'Thermal printing'],
    year: '2026', role: 'Solo developer', stack: ['Node.js', 'Express', 'MySQL', 'Sequelize', 'Vue', 'ESC/POS'],
    summary: 'A browser POS for coffee shops with silent thermal printing, recipes and shift reports.',
    about: ['A point of sale for small coffee shops that need a professional counter without a subscription, and that keeps working when the internet does not.'],
    features: [['Cashier', 'Touch product grid, modifiers, split payment and coupons.'], ['Printing', 'Kitchen ticket and customer receipt, with no print dialog.'], ['Inventory', 'Recipes deduct raw materials on every order.'], ['Shifts', 'Cash drawer, X and Z reports.']] }),

  P({ slug: 'half-mood', name: 'Half-Mood POS', cat: 'pos', color: '#ffb84d', m: 4, w: 3, logo: './projects/logos/half-mood.png',
    tagline: 'The order pad that talks to the kitchen', tags: ['Waiter', 'Tablets', 'Tables'],
    year: '2026', role: 'Solo Flutter developer', stack: ['Flutter', 'Riverpod', 'Dio', 'WebSocket', 'go_router'],
    summary: 'A waiter terminal for phones and tablets: tables, orders, payments and shifts.',
    about: ['The floor side of a restaurant system: staff take orders at the table and the kitchen sees them as they arrive.'],
    features: [['Tables', 'Floor view and table orders.'], ['Orders', 'Menu, cart, payments and customers.'], ['Staff', 'Attendance, shifts and leave.']] }),

  P({ slug: 'viking-store', name: 'Viking Store', cat: 'pos', color: '#7a1f24', m: 3, w: 4, logo: './projects/logos/viking-store.png',
    tagline: 'A clothing brand with a store, an ERP and WhatsApp behind it', tags: ['E-commerce', 'ERP', 'WhatsApp'],
    year: '2026', role: 'Developer · with Mohamed Beshir', stack: ['Laravel', 'MySQL', 'WhatsApp'],
    summary: 'An Egyptian fashion store for men, women and kids, backed by an ERP, WhatsApp ordering and a marketer portal.',
    about: ['Viking Store sells its own clothing line online: collections for men, women and kids, product pages with colour and size choices, and offers that stack by quantity.', 'Behind the storefront sit the tools the business runs on: an ERP, a WhatsApp channel and a portal for marketers.'],
    features: [['Storefront', 'Collections, product galleries, size and colour picker and a cart.'], ['Offers', 'Bundle prices, a coupon pop-up and free shipping above a set total.'], ['Back office', 'ERP for stock and orders, with WhatsApp messages built in.'], ['Marketers', 'A separate portal for the people who sell it.']],
    links: [['Website', 'https://vikingstore.net/']] }),

  P({ slug: 'taiyoland-laundry', name: 'TaiyoLand Laundry', ar: 'تايو لاند', cat: 'web', color: '#19a7ce', w: 5, m: 3, logo: './projects/logos/taiyoland-laundry.png',
    tagline: 'Laundry picked up, cleaned, returned', tags: ['On-demand', 'Couriers', 'B2B plans'],
    year: '2026', role: 'Solo full-stack developer', stack: ['Flutter', 'Laravel', 'React', 'TypeScript', 'Leaflet'],
    summary: 'An on-demand laundry platform: customer app, Laravel API and an operations dashboard.',
    about: ['Customers order a pickup from their phone, couriers collect it, the workshop prices and processes it, and it comes back. The admin panel runs the whole loop in Arabic or English.'],
    features: [['Orders', 'Workshop inspection, pricing and courier dispatch.'], ['Coverage', 'Service zones drawn on the map.'], ['Business', 'Company accounts and subscription plans.'], ['Access', 'Staff permissions per module and an audit log.']] }),

  P({ slug: 'scionote', name: 'ScioNote', cat: 'web', color: '#ffd23f', m: 2, w: 6, logo: './projects/logos/scionote.png',
    tagline: 'Your Berichtsheft, done before the weekend', tags: ['Education', 'AI coach', 'German apprentices'],
    year: '2026', role: 'Full-stack developer', stack: ['React', 'FastAPI', 'MySQL', 'Excalidraw', 'PDF.js'],
    summary: 'A learning platform for apprentices in Germany: report book, notes, flashcards, quizzes and an AI coach.',
    about: ['ScioNote puts an apprenticeship in one app: the training report that has to be handed in, the notes and cards you learn from, and a tutor that answers in your language.'],
    features: [['Visual notes', 'Multi-page canvases and PDF annotation with export.'], ['AI quizzes', 'Questions generated from your own notes and reports.'], ['Planner', 'Exam countdowns, coverage and a readiness score.'], ['AI coach', 'Chat that ends each answer with a saved takeaway.']] }),

  P({ slug: 'origo', name: 'Origo', cat: 'web', color: '#3fb36a', w: 3, logo: './projects/logos/origo.png',
    tagline: 'A shared workspace for partnerships', tags: ['B2B', 'CRM', 'Admin'],
    year: '2026', role: 'Solo full-stack developer', stack: ['Laravel', 'Livewire', 'MySQL', 'Kumo UI'],
    summary: 'Partner workspace and admin console: company catalog, follow-ups, operations requests and reports.',
    about: ['Partners receive batches of companies to contact, log every call and message, and ask operations for help. Admins see the whole pipeline.'],
    features: [['Catalog', 'One record per company with data quality and source.'], ['Follow-ups', 'Calls, messages, emails and meetings with results.'], ['Operations', 'Requests with a written status.'], ['Reports', 'Partner activity and conversion.']] }),

  P({ slug: 'taiyo-land', name: 'Taiyo Land', cat: 'web', color: '#ffa31a', w: 5, m: 3, logo: './projects/logos/taiyo-land.png',
    tagline: 'A marketing agency that draws on the board', tags: ['Marketing site', 'Arabic', 'CMS'],
    year: '2026', role: 'Solo developer', stack: ['Node.js', 'Express', 'React', 'SQLite'],
    summary: 'Agency site with services, blog, a request form and an admin dashboard.',
    about: ['A marketing site with a whiteboard look, plus a small React app for review requests and the admin, on Node and SQLite with no external database.'],
    features: [['Site', 'Services, blog and contact in Arabic.'], ['Requests', 'A review request form.'], ['Admin', 'Dashboard for incoming requests.']] }),

  P({ slug: 'spark-media', name: 'Spark Media', ar: 'سبارك ميديا', cat: 'web', color: '#2f6bff', m: 3, w: 4, logo: './projects/logos/spark-media.png',
    tagline: 'The centre’s lessons, open at home', tags: ['E-learning', 'Exams', 'Arabic RTL'],
    year: '2026', role: 'Developer · with Mohamed Beshir', stack: ['Next.js', 'React'],
    summary: 'A learning platform for students: teachers, courses, monthly subscriptions or pay per lesson, notes and exams.',
    about: ['Spark Media brings a teacher’s lessons from the tuition centre to the student’s phone. Students find their teacher, subscribe monthly or pay for a single lesson, and watch it straight away.', 'Every course comes with notes and exams, and the site works in light and dark themes, right to left.'],
    features: [['Teachers', 'A directory with subjects, grades and ratings.'], ['Courses', 'A guide you can filter by teacher, subject and grade.'], ['Pricing', 'Monthly plans, or buy one lesson; centre students get their own price.'], ['Exams', 'Notes, exams and smart marking after each lesson.']],
    links: [['Website', 'https://sparkmediaa.net/']] }),

  P({ slug: 'black-team', name: 'Black Team', cat: 'web', color: '#ff5a1f', m: 2, w: 4, logo: './projects/logos/black-team.png',
    tagline: 'A film crew’s portfolio, cut like a trailer', tags: ['Portfolio', 'Film', 'Motion'],
    year: '2026', role: 'Developer · with Mohamed Beshir', stack: ['Next.js', 'React', 'Vercel'],
    summary: 'A cinematic portfolio site for a film key-grip crew: filmography, services and behind-the-lens reels.',
    about: ['Black Team works on film sets, so its site is built like a poster: a huge outlined title behind the founder, an orange accent and big type on black.', 'The filmography is an interactive timeline of productions, and short reels show the rigging and lighting work.'],
    features: [['Hero', 'Outlined title, floating labels and a founder portrait.'], ['Filmography', 'A timeline of productions with posters and years.'], ['Services', 'Camera rigging, lighting support and technical execution.'], ['Reels', 'Behind-the-lens clips embedded from Instagram.']],
    links: [['Website', 'https://black-team-zeta.vercel.app/']] }),

  P({ slug: 'beit-elezz', name: 'Beit El-Ezz', ar: 'بيت العز', cat: 'web', color: '#e0a81f', m: 3, w: 5, logo: './projects/logos/beit-elezz.png',
    tagline: 'A moving company that Riyadh can find', tags: ['SEO', 'Local business', 'Arabic RTL'],
    year: '2026', role: 'Developer · with Mohamed Beshir', stack: ['Next.js', 'React', 'SEO', 'Vercel'],
    summary: 'A website for a furniture moving company in Riyadh: service pages, past work, a blog and one-tap call or WhatsApp.',
    about: ['Beit El-Ezz moves furniture in Riyadh, and most customers arrive from a search. The site has a page for each service and each kind of job, plus guides on the blog, so it can rank for what people type.', 'On a phone the call and WhatsApp buttons stay pinned to the bottom.'],
    features: [['Services', 'Moving, packing, assembly and storage, each with its own page.'], ['Work', 'A gallery of villa, office and furniture jobs.'], ['Blog', 'Moving guides for Riyadh neighbourhoods.'], ['Contact', 'A call button and WhatsApp always in reach.']],
    links: [['Website', 'https://www.beit-elezz.com/']] }),

  P({ slug: 'delta-tables', name: 'Delta Tables', cat: 'web', color: '#ff5c7a', w: 1, logo: './projects/logos/delta-tables.png',
    tagline: 'University timetables from any browser', tags: ['University', 'PWA', 'Admin'],
    year: '2024', role: 'Flutter developer', stack: ['Flutter Web', 'PWA'],
    summary: 'A web console for academic timetables, task trackers and risk logs.',
    about: ['Staff manage timetables and track work from a browser, or install it as an app.'],
    features: [['Timetables', 'Academic tables managed by staff.'], ['Tracking', 'Task trackers and risk logs with an activity history.']],
    links: [['Website', 'https://deltastaff.org/']] }),

  P({ slug: 'order-bot', name: 'WhatsApp Ordering Bot', ar: 'بوت طلبات واتساب', cat: 'tools', color: '#2b49e0', logo: './projects/logos/order-bot.png', w: 7,
    tagline: 'Restaurant orders, taken over chat', tags: ['Automation', 'WhatsApp', 'n8n'],
    year: '2026', role: 'Automation developer', stack: ['n8n', 'WAHA', 'MySQL', 'Docker', 'Google Sheets', 'nginx'],
    summary: 'An n8n system that takes restaurant orders over WhatsApp, records them in Google Sheets and asks for feedback later.',
    about: ['A customer writes the order in their own words. The bot turns it into a structured order, asks for whatever is missing, shows the price and waits for a clear yes before anything is recorded.', 'Prices, totals and confirmation are plain code, not model decisions; the AI only reads what the customer meant, and its provider and model are settings. It is built and tested locally and not yet live.'],
    features: [['Order by chat', 'Free text becomes items, sizes, delivery area and payment.'], ['Menu from Sheets', 'Staff edit the menu in Google Sheets; a validated snapshot is cached.'], ['No double orders', 'Repeated messages and repeated confirmations count once.'], ['Follow-up', 'A feedback message goes out three hours after the order.'], ['Operations', 'Health status, error log, backup and restore scripts.']] }),

  P({ slug: 'powerk', name: 'Powerk', cat: 'tools', color: '#b7ff3c', m: 1, logo: './projects/logos/powerk.png',
    tagline: 'A smart strip with no cloud', tags: ['Hardware', 'Local network', 'Android'],
    year: '2026', role: 'Solo developer', stack: ['Python', 'TCP', 'Kotlin', 'Jetpack Compose'],
    summary: 'Local control for a 4-outlet smart strip: one-file Python server, web UI and an Android app.',
    about: ['Powerk speaks the strip’s own TCP protocol, so it needs no vendor cloud, account or firmware flashing. Run it at home, or on a server to reach it from anywhere.'],
    features: [['Control', 'Switch each outlet and read power and temperature.'], ['Sharing', 'Invite family members by email.'], ['Portable', 'The server is a single standard-library Python file.']] }),

  P({ slug: 'aosp', name: 'AOSP · Mi 10T', cat: 'tools', color: '#3ddc84', logo: './projects/logos/aosp.png',
    tagline: 'Fixing the phone under the apps', tags: ['Android', 'Kernel', 'Linux'],
    year: '2022', role: 'Contributor', stack: ['Android', 'Java', 'Kotlin', 'Bash', 'Linux'],
    summary: 'More than 15 kernel and system fixes for the Xiaomi Mi 10T, with about 20% better battery life.',
    about: ['Device tree work on Android for the Mi 10T: tracking down kernel and system bugs and improving battery life.'] }),
];

export const shotSrc = (p, kind, i) => `./projects/shots/${p.slug}/${kind}${i}.webp`;
export const inkOn = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 140 ? '#0a0a0a' : '#fff'; };
