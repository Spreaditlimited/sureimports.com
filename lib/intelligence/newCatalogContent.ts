// Editorial descriptions based on the corresponding catalog contents.
export type NewCatalogContent = {
  heading: string;
  hasPrices: boolean;
  summary: string;
  intro: string;
  inside: string[];
  choosing: string;
  buyingNote: string;
  checks: [string, string, string];
};

export const newCatalogContent: Record<string, NewCatalogContent> = {
  "automotive-workshop-equipment": {
    "heading": "Automotive workshop equipment",
    "hasPrices": false,
    "summary": "Tyre changers, wheel balancers, vehicle lifts and workshop service equipment in one illustrated collection. Compare machine layouts, working capacities and model specifications for tyre shops, garages and vehicle service centres.",
    "intro": "This is a workshop equipment catalog, covering the machines used to remove and fit tyres, balance wheels, raise vehicles and carry out servicing. Product pages combine equipment photographs with model references, feature diagrams and technical tables, so you can compare the machines needed for different workshop jobs.",
    "inside": [
      "Tyre changers: conventional and leverless designs, helper-arm arrangements and tyre-lift assistance on selected models.",
      "Wheel balancers: different control and display layouts, balancing modes and listed wheel-size and wheel-weight limits.",
      "Vehicle lifts: two-post, four-post and scissor configurations, with lifting capacity, lifting height and installation dimensions.",
      "Wheel and tyre handling: rim dimensions, maximum wheel diameter and operating requirements help distinguish machines for different vehicles.",
      "Service equipment: transmission-fluid and coolant exchangers, brake bleeding equipment and nitrogen tyre-service options.",
      "Technical comparisons: model-specific motor or power information, air requirements and safety or locking features where listed."
    ],
    "choosing": "Start with the job the machine must do and the largest vehicle, wheel or tyre it needs to accommodate. For lifts, compare capacity and available floor space; for tyre equipment, compare rim sizes and the need for helper arms.",
    "buyingNote": "A workshop can combine several machines from this collection. Sending a list of jobs and vehicle types allows us to quote a coordinated equipment package rather than treating every item as an isolated purchase.",
    "checks": [
      "Selected model codes and quantities for each machine.",
      "Vehicle types, wheel sizes and required lifting capacity.",
      "Workshop dimensions, available electrical supply and delivery location."
    ]
  },
  "height-adjustable-desks": {
    "heading": "Height-adjustable desks",
    "hasPrices": false,
    "summary": "Explore complete desks, motorised lifting frames, gaming tables and pneumatic side tables. The catalog combines room photographs with frame drawings, controller options and dimensions for comparing workspace configurations.",
    "intro": "This collection covers both finished desk designs and the frames used to build them. It includes single- and dual-motor lifting systems, two- and three-section columns, gaming desk layouts and smaller pneumatic tables. The specification pages show how height range, load capacity and frame arrangement vary between models.",
    "inside": [
      "Complete desk designs: tabletop shapes, colour choices and configurations with drawers, USB ports or accessory hooks on selected listings.",
      "Motorised frames: single- and dual-motor options, with two- and three-section lifting columns.",
      "Height and load tables: examples include 700–1150 mm, 720–1180 mm and 590–1220 mm lifting ranges, depending on the frame.",
      "Controller options: two-button and multi-button controls are shown alongside the relevant frame or desk configurations.",
      "Gaming desks: illustrated setups with lighting, headset storage and different leg and tabletop arrangements.",
      "Alternative layouts: opposing workstations, corner-frame arrangements and pneumatic lift side tables."
    ],
    "choosing": "Decide whether you want a complete desk or a frame for a separately sourced tabletop. Then compare the working-height range, tabletop dimensions, controller and load rating of the exact model.",
    "buyingNote": "A frame photograph does not describe a complete desk package. Your quote can specify the frame, tabletop, controller and accessories together, with the colour and dimensions suited to your workspace.",
    "checks": [
      "Desk or frame model, quantity and preferred colour.",
      "Tabletop dimensions, desired height range and equipment weight.",
      "Controller, drawer, USB or accessory requirements."
    ]
  },
  "acrylic-colour-chart": {
    "heading": "Acrylic colour chart",
    "hasPrices": false,
    "summary": "A visual reference for cast acrylic colours, with photographed swatches and identification codes. Compare transparent and solid-colour finishes before selecting a material for signs, displays, fittings or decorative work.",
    "intro": "The catalog is organised around colour samples rather than finished products. Its swatch photographs let you compare the appearance of different acrylic finishes, while the codes identify the sample you want to discuss. Transparent colours and solid colours are presented separately.",
    "inside": [
      "Transparent-colour swatches, showing how light passes through the sample.",
      "Solid-colour swatches for comparing opaque finishes across the collection.",
      "Individual sample codes that distinguish similar shades.",
      "Photographed colour groups that make it easier to shortlist several finishes for one project.",
      "A material-selection reference for a sheet or fabrication enquiry; it is not a catalog of ready-made display products."
    ],
    "choosing": "Choose the sample code first, then specify sheet thickness, sheet size and quantity. If the acrylic must match an existing installation, provide a physical colour reference or request a sample.",
    "buyingNote": "The images are useful for shortlisting colours. A sample lets you compare the actual appearance against your lighting, surrounding materials and intended use before committing to a larger order.",
    "checks": [
      "Colour code or a marked screenshot of the swatch.",
      "Sheet dimensions, thickness and quantity.",
      "Intended use and any sample or colour-matching requirement."
    ]
  },
  "aluminium-tents": {
    "heading": "Aluminium tents and structures",
    "hasPrices": false,
    "summary": "Compare modular tent forms for events, hospitality and covered spaces. The catalog shows A-frame, pagoda, curved-roof, polygon, dome and other structures through roof diagrams, dimensional tables and project photographs.",
    "intro": "This collection helps you compare the shape and scale of a tent structure before developing a site-specific specification. Pages group related roof styles and show size variants, frame diagrams and completed installations. It includes event-style structures as well as hospitality and camping concepts.",
    "inside": [
      "A-frame and pagoda tents, with multiple spans and roof profiles.",
      "TFS, Arcum and other curved-roof structures for larger covered areas.",
      "Multi-sided, polygon, mixed and atrium arrangements for different site layouts.",
      "Double-decker, dome and multi-shape concepts alongside camping and hotel-style structures.",
      "Dimensional references including span, side height, ridge height and frame sections on applicable pages.",
      "Installation photographs showing how the structures can look in event and hospitality settings."
    ],
    "choosing": "Choose a roof style and approximate footprint, then share the site dimensions and intended use. Capacity, layout and the required enclosure can be developed around that brief.",
    "buyingNote": "The photographed installations show possible configurations. Flooring, doors, wall panels, glazing and other fittings should be specified as part of the package you want quoted.",
    "checks": [
      "Preferred tent style and required covered area.",
      "Site dimensions, use and approximate guest or storage capacity.",
      "Wall, door, floor and other fit-out requirements."
    ]
  },
  "body-cameras": {
    "heading": "Body cameras and video systems",
    "hasPrices": false,
    "summary": "Compare wearable cameras, docking stations and evidence-management tools. The collection includes compact recording models and connected cameras, with tables covering resolution, battery, storage and communications features.",
    "intro": "The catalog presents the camera and the supporting workflow together: capturing footage, charging devices, collecting recordings and managing digital evidence. It includes GC550-series compact cameras, SC-series connected models, docking hardware and platform descriptions. Features are presented by model, rather than as one specification for the entire range.",
    "inside": [
      "Compact body cameras: GC550 and GC550 Pro listings with camera, field-of-view and pre/post-recording information.",
      "Connected models: SC580, SC780 and SC880 pages distinguish 4G and 5G product options.",
      "Hardware tables: recording resolution, battery capacity, stated recording time, weight and storage options.",
      "Docking stations: charging and evidence collection, including multi-camera acquisition arrangements.",
      "Evidence management: upload, search, playback, export and audit-related workflow features.",
      "Operational illustrations showing how cameras, docking hardware and the management platform work together."
    ],
    "choosing": "Separate the need for local recording from the need for live connectivity. Compare the camera model, docking capacity and platform functions as one package, with the exact mobile-network variant identified.",
    "buyingNote": "The brochure’s battery figures refer to stated test conditions, and its connected models are not interchangeable. A useful proposal pairs the chosen camera variant with the charging, evidence storage and software functions your team needs.",
    "checks": [
      "Camera quantity, preferred models and intended recording workflow.",
      "Whether live viewing, location tracking or local recording is required.",
      "Docking capacity, software functions and deployment country."
    ]
  },
  "buffet-ware": {
    "heading": "Buffet ware and serving displays",
    "hasPrices": false,
    "summary": "A broad illustrated collection of chafing dishes, serving vessels and buffet display stands. Compare shapes, finishes and presentation arrangements for hotel breakfasts, restaurants, banquets and catered events.",
    "intro": "The catalog combines individual product listings with styled buffet photographs. Its main sections cover buffet chafing dishes and display stands, followed by complementary serving pieces. Use the product references and dimensions to build a coordinated selection instead of choosing from appearance alone.",
    "inside": [
      "Buffet chafing dishes in round, rectangular and other serving formats.",
      "Different lid, body and finish designs for matching the appearance of a buffet line.",
      "Display stands and tiered presentation pieces for cakes, platters and other food displays.",
      "Serving accessories including bowls, trays and ladles shown within the collection.",
      "Product codes and dimensional information on individual listings.",
      "Styled hospitality photographs showing combinations of serving vessels, stands and table presentation."
    ],
    "choosing": "Shortlist by food-service function, capacity and the space available on the counter. Then choose the shape and finish that work with the rest of your serving equipment.",
    "buyingNote": "For a coordinated buffet package, identify the items together: food vessels, lids, stands and trays. The quote can then distinguish each component and quantity rather than relying on a styled photograph alone.",
    "checks": [
      "Product codes and quantities for each serving piece.",
      "Required capacity, finish and counter dimensions.",
      "Whether you need individual replacements or a complete buffet arrangement."
    ]
  },
  "clothes-pegs": {
    "heading": "Clothes pegs and retail packs",
    "hasPrices": true,
    "summary": "Compare clothes-peg designs, retail pack sizes and carton quantities. Each listing pairs a product photograph with a YF reference and USD/RMB prices per listed pack, making pack-to-pack comparisons easier.",
    "intro": "This is a pack-based buying catalog. Listings distinguish the number of pegs in a retail pack, the type of packaging and the number of packs in a carton. The collection includes different peg shapes, materials and colour combinations; the pack description is essential when comparing prices.",
    "inside": [
      "Photographed peg designs identified by individual YF model codes.",
      "Retail pack examples include 12-, 20-, 24-, 30- and 40-piece options across different listings.",
      "Packaging formats such as OPP bags with header cards and shrink-wrapped packs.",
      "Packs-per-carton information for building a wholesale order.",
      "USD and RMB prices per listed pack, rather than per individual peg.",
      "Product and carton details where supplied, alongside the relevant photograph."
    ],
    "choosing": "Compare the pack count as well as the price. For example, a 24-piece bag and a 40-piece bag are different sale units even when the peg designs look similar.",
    "buyingNote": "Build an order using the retail pack you intend to sell and the cartons you want to receive. We can then calculate the total number of packs and individual pegs for your chosen mix.",
    "checks": [
      "YF model code and preferred pack format.",
      "Number of retail packs or full cartons per model.",
      "Preferred colours and any retail packaging requirements."
    ]
  },
  "commercial-induction-cookers": {
    "heading": "Commercial induction cooking equipment",
    "hasPrices": false,
    "summary": "Explore induction equipment for professional kitchens: automatic stir-fry machines, wok cookers, deep fryers, griddles, noodle boilers and multi-burner units. Technical tables help compare output, dimensions and electrical requirements.",
    "intro": "The collection is grouped by cooking task and equipment format. It covers tabletop appliances and freestanding machines, including automated stir-fry equipment with different controls and feeding arrangements. Model tables pair the product image with power, voltage, size and cooking-capacity information where provided.",
    "inside": [
      "Automatic cooking machines: tabletop and freestanding stir-fry equipment, with manual and automated configurations.",
      "Flat and wok induction units: single- and double-position tabletop and built-in arrangements.",
      "Deep fryers: tabletop and freestanding designs with different tank and basket combinations.",
      "Griddles, noodle boilers and soup-boiling equipment for dedicated cooking stations.",
      "Multi-burner cooking lines combining flat burners, wok positions or soup boilers.",
      "Model-by-model power, voltage and dimensional tables for planning a kitchen equipment schedule."
    ],
    "choosing": "Start with the cooking task and expected batch size, then compare the appliance footprint and electrical specification. The same cooking function may be available in both tabletop and freestanding formats.",
    "buyingNote": "A kitchen order can be organised by station: stir-fry, frying, noodles, griddle and soup. This makes it easier to specify a complete cooking line and identify the space and power required for each appliance.",
    "checks": [
      "Cooking tasks, selected models and quantity.",
      "Expected batch size and available kitchen footprint.",
      "Electrical supply and tabletop or freestanding preference."
    ]
  },
  "consumer-electronics": {
    "heading": "Consumer electronics and device configurations",
    "hasPrices": true,
    "summary": "Compare device configurations and listed prices across a wide electronics range. The catalog distinguishes model numbers, storage, RAM and colour variants, with standard and promotional USD/RMB price references where supplied.",
    "intro": "This is a configuration-led price catalog, rather than a photographic product brochure. Phone entries include Apple iPhone and Samsung Galaxy ranges, with separate rows for different capacities and colours. Other electronic-device listings use the same model-and-configuration format, including specialist computing hardware.",
    "inside": [
      "Apple iPhone listings, including different generations and variants such as iPhone 17, iPhone Air and Pro models.",
      "Samsung Galaxy entries, including S-series phones and Z Fold/Z Flip configurations.",
      "Variant details such as storage capacity, RAM, colour, model number and stated regional or unlocked designation.",
      "Separate standard and sale-price references where both are listed.",
      "USD and RMB comparisons for the exact configuration on each row.",
      "Additional electronics and specialist hardware entries, including Innosilicon mining equipment."
    ],
    "choosing": "Use the complete configuration line when selecting a device. A product-family name alone does not identify its storage, memory, colour or regional version.",
    "buyingNote": "This collection is useful for preparing a mixed device order. List each configuration separately so the quote can show the exact quantities and current terms for every variant.",
    "checks": [
      "Complete model number and device configuration.",
      "Storage, RAM, colour and quantity per variant.",
      "Required region, network compatibility and device condition."
    ]
  },
  "electric-bikes": {
    "heading": "Electric bikes and scooters",
    "hasPrices": true,
    "summary": "Compare electric two-wheeler designs using product photographs and technical tables. Listings cover motor power, battery configuration, speed, stated range, braking and packing information, with USD/RMB price references.",
    "intro": "The catalog contains model-specific specifications rather than one standard electric-bike package. It shows how motor output, battery voltage and capacity, dimensions and braking arrangements vary across the collection. Battery and charger options need to be read alongside the vehicle price: the source price basis excludes them on applicable listings.",
    "inside": [
      "Photographed electric two-wheeler models with individual configuration and price tables.",
      "Motor ratings, including examples such as 1000 W, 1200 W, 1800 W and 2000 W across different models.",
      "Battery specifications showing voltage, capacity and battery type where listed.",
      "Stated maximum speed and running range for comparing the published configurations.",
      "Brake type, wheelbase, weight and packed dimensions on model pages.",
      "Packing and container-loading information, including assembled and knocked-down options on applicable listings."
    ],
    "choosing": "Choose the vehicle model together with its battery and charger configuration. Compare the published range and speed against the intended use rather than treating the body style as the complete specification.",
    "buyingNote": "A complete quotation should identify the vehicle, battery, charger and packing arrangement separately. For larger orders, the assembled or knocked-down format also affects the shipment volume.",
    "checks": [
      "Model, quantity and preferred colour.",
      "Battery voltage, capacity, type and charger requirement.",
      "Intended use and assembled or knocked-down packing preference."
    ]
  },
  "electric-cookers": {
    "heading": "Electric pressure cookers and rice cookers",
    "hasPrices": false,
    "summary": "Compare mini, household and larger electric cooking appliances. The catalog lists capacities, controls and cooking programmes across pressure-cooker and rice-cooker models, supported by photographs and model references.",
    "intro": "The range starts with compact pressure cookers and extends to larger-capacity equipment. Product pages show the appearance of each appliance and list its capacity and cooking functions. Different models use different controls, pressure-release arrangements and combinations of preset programmes.",
    "inside": [
      "Mini pressure cookers, including 2.2-litre and 2.5-litre listings.",
      "Household pressure cookers in several capacities, including 4-, 5-, 6- and 8-litre variants.",
      "Larger pressure-cooker models within a collection that lists capacities up to 75 litres.",
      "Rice-cooker options, with the range introduction listing 13- to 16-litre sizes.",
      "Cooking-programme examples such as rice, soup, porridge, meat, steaming and slow cooking, depending on the model.",
      "Control-panel designs and pressure-release features shown alongside the relevant appliance."
    ],
    "choosing": "Match the capacity to the number of portions you want to prepare, then compare the controls and cooking programmes on the exact model.",
    "buyingNote": "A capacity may be available in more than one design. Include the model reference as well as the litre size so your quote describes the appliance you actually selected.",
    "checks": [
      "Model code, litre capacity and quantity.",
      "Required cooking programmes and preferred controls.",
      "Destination and electrical or plug requirements."
    ]
  },
  "electrical-components": {
    "heading": "Electrical components and control equipment",
    "hasPrices": false,
    "summary": "Explore circuit protection, contactors, relays, switches, fuses and meters. The catalog groups electrical components by function and provides model references, ratings and dimensional information for specifying individual parts.",
    "intro": "This technical collection covers components used in distribution and control assemblies. Its sections distinguish miniature and residual-current circuit breakers from contactors, thermal relays, starters and other switching devices. Product photographs and model tables help identify the correct component family and variant.",
    "inside": [
      "Miniature circuit breakers and residual-current protection devices in multiple product families.",
      "Surge-protection and combined protection-related component listings.",
      "Contactors, thermal relays and starters for control applications.",
      "Relays, switches and fuses with model-specific electrical information.",
      "Metering products and float-switch or fluid-level-control options.",
      "Ratings, configurations and dimensions on applicable pages, rather than a single specification for all components."
    ],
    "choosing": "Select by function and electrical rating before appearance. Include the exact model, pole configuration, voltage and current rating in your enquiry.",
    "buyingNote": "For a panel or installation schedule, send the bill of materials with quantities per component. This allows the quotation to follow your specification and separate similar-looking but differently rated parts.",
    "checks": [
      "Part numbers or marked catalog pages with quantities.",
      "Voltage, current rating, pole count and component function.",
      "Any dimensional or compatibility requirements from your equipment schedule."
    ]
  },
  "futura-wigs": {
    "heading": "Futura lace frontal wigs",
    "hasPrices": true,
    "summary": "Browse photographed Japanese-fibre lace frontal wigs using individual JY style references. The catalog combines straight, textured and colour-varied looks with USD/RMB pricing for the listed lace and style options.",
    "intro": "The photographs are organised by JY code so you can identify an exact style. Pricing distinguishes the base lace-frontal option from additions for colour combinations, selected textures, wider lace and longer lengths. This makes the style code and configuration equally important when preparing an order.",
    "inside": [
      "Individual JY style codes linked to photographs of the wigs.",
      "Straight, curly and other textured looks across the illustrated collection.",
      "Single-colour and mixed-colour styling examples.",
      "13 × 4 and 13 × 6 lace-frontal options described in the pricing information.",
      "Price additions for selected textures and lengths above 24 inches.",
      "USD and RMB references for the base configuration and listed additions."
    ],
    "choosing": "Choose the JY style first, then specify colour, finished length and lace size. The photograph is a style reference; the chosen combination determines the quotation.",
    "buyingNote": "For a mixed-style order, list quantities against each JY code and its configuration. This keeps straight, curly, single-colour and mixed-colour selections clearly separated.",
    "checks": [
      "JY style codes and quantities.",
      "Colour, finished length and texture for each style.",
      "13 × 4 or 13 × 6 lace preference."
    ]
  },
  "health-patches": {
    "heading": "Health patches and plaster formats",
    "hasPrices": false,
    "summary": "Compare patch formats, pack quantities and dimensions. The catalog includes menthol and capsicum plasters, cooling gel patches and other topical patch listings, with composition and packaging information where supplied.",
    "intro": "This is a product-format and specification reference. Listings combine an image with fields such as ingredients, patch size and pieces per bag or box. The collection includes several patch constructions and packaging formats.",
    "inside": [
      "Menthol and capsicum plaster listings in different pack presentations.",
      "Topical patch formats with the listed composition or active-ingredient information.",
      "Cooling gel patches and other gel-based patch formats.",
      "Patch dimensions, useful for distinguishing similar packages.",
      "Pieces-per-bag and bags-per-box details where supplied.",
      "Product photographs and description fields that help identify the exact listing."
    ],
    "choosing": "Shortlist by patch type, size, composition and retail pack format. Use the selected listing rather than a broad description such as “health patch”.",
    "buyingNote": "Two products with similar packaging may have different ingredients, dimensions or pack counts. Those fields should remain separate in a product specification and quotation.",
    "checks": [
      "Product name or catalog page.",
      "Required composition, patch size and pack format.",
      "Retail-pack or carton quantity and intended market."
    ]
  },
  "heat-press-equipment": {
    "heading": "Roll heat presses and pretreatment equipment",
    "hasPrices": false,
    "summary": "Compare roll heat presses, lanyard presses and DTG pretreatment equipment. The collection pairs machine photographs with parameter tables and explanations of feeding, pressure, blanket alignment and temperature-control features.",
    "intro": "This catalog focuses on production equipment for transferring designs onto fabric and related materials. It includes several roll-press families and specialised configurations, with technical tables for comparing machine dimensions and operating requirements. Selected pages explain paper feeding, fabric handling and automatic control functions.",
    "inside": [
      "Roll heat-press families including HB21, HB32, HB42 and HB60 model references.",
      "Lanyard roll presses, including dedicated HB21-5 and HB42-5 listings.",
      "Blanket alignment, pneumatic pressure and automatic-shutdown features on applicable models.",
      "Fabric and paper handling arrangements, including dual-paper-roll configurations on selected machines.",
      "Temperature control, adjustable speed and drum options described by model.",
      "DTG pretreatment machines alongside the roll-transfer equipment."
    ],
    "choosing": "Compare the material width, transfer process and desired workflow first. Then identify the relevant machine model, drum configuration and feeding arrangement.",
    "buyingNote": "Continuous fabric, cut pieces and lanyards can call for different handling arrangements. Describe what enters and leaves the machine so the selected configuration matches your production process.",
    "checks": [
      "Model references and material type.",
      "Working width, output requirement and roll or cut-piece workflow.",
      "Available power supply and installation space."
    ]
  },
  "heat-transfer-machines": {
    "heading": "Heat transfer and garment-decoration machines",
    "hasPrices": false,
    "summary": "Explore manual and powered heat presses, multi-station machines, bronzing equipment and rhinestone-application tools. The catalog compares different ways to apply transfers, decorative elements and finishes to garments and other items.",
    "intro": "The collection brings together several decoration processes rather than one type of heat press. It includes compact presses, larger pneumatic or hydraulic arrangements, multiple working stations and specialised application equipment. Photographs are supported by function descriptions and technical tables.",
    "inside": [
      "Manual and multifunction heat presses, including an 8-in-1 configuration.",
      "Compact pneumatic presses for smaller application areas and garment positions.",
      "Double-station and lateral heat presses with different operating arrangements.",
      "Three- and four-station press layouts for repeated production work.",
      "Bronzing and hot-stamping equipment alongside heat-transfer applications.",
      "Ultrasonic and automatic rhinestone-application machines, plus specialised press formats such as tennis-ball equipment."
    ],
    "choosing": "Choose the process and application area first: garment transfer, hot stamping, rhinestones or another listed function. Then compare platen or working size and the level of automation.",
    "buyingNote": "The same workshop may need different machines for pressing transfers and applying decorative elements. A process-based shortlist helps separate essential equipment from optional additions.",
    "checks": [
      "Decoration process and products to be processed.",
      "Model reference, working area and expected output.",
      "Manual, pneumatic or hydraulic preference and available utilities."
    ]
  },
  "hospitality-design": {
    "heading": "Hospitality design and project portfolio",
    "hasPrices": false,
    "summary": "Explore hotel and resort design through completed-project imagery and interior references. The portfolio presents architectural settings, guestrooms, lobbies, restaurants and shared spaces for developing a hospitality design brief.",
    "intro": "This is a project and design portfolio, not a unit-price furniture catalog. It shows different hospitality environments through photographs and project presentations. Use it to compare the overall look of a property, the treatment of individual spaces and the relationship between interiors, furnishings and architecture.",
    "inside": [
      "Hotel and resort project references with exterior and setting imagery.",
      "Guestroom and suite interiors showing furniture arrangement and finishes.",
      "Lobby and reception spaces with different lighting, seating and material treatments.",
      "Restaurant, dining and other shared-space design references.",
      "Examples of fixed and loose furniture within completed interiors.",
      "Photographic inspiration for discussing the style and scope of a new project or refurbishment."
    ],
    "choosing": "Mark the pages that represent the atmosphere and spaces you want to create. A complete project brief can combine references from several examples rather than copying one property.",
    "buyingNote": "For a design enquiry, the useful starting point is your location, drawings, room schedule and intended standard of finish. Reference pages then help translate that brief into a clear visual direction.",
    "checks": [
      "Marked reference pages and the spaces you want designed.",
      "Site or floor plans, location and room or space schedule.",
      "Project scope, preferred finishes and target budget."
    ]
  },
  "leather-footwear": {
    "heading": "Men’s leather footwear",
    "hasPrices": true,
    "summary": "Compare men’s leather shoes through model photographs, material descriptions, colours and size ranges. The catalog includes formal and slip-on designs with USD/RMB price references against the listed models.",
    "intro": "The collection uses individual model references to distinguish silhouettes and material combinations. Entries describe the upper and lining where supplied, with colour and size information beside the photograph. Size ranges vary by model, so the listed range is part of the selection rather than a catalog-wide standard.",
    "inside": [
      "Photographed men’s shoe designs, including lace-up formal shoes and slip-on styles.",
      "Model references that distinguish similar silhouettes.",
      "Upper-material descriptions such as head-layer, second-layer and open-pore cowhide on applicable listings.",
      "Lining information and colour references, including black, brown and patent finishes where listed.",
      "Model-specific size ranges, with examples extending from 38–44 to wider ranges on selected designs.",
      "USD and RMB product-price references for comparing the listed options."
    ],
    "choosing": "Select a model and colour, then prepare a quantity by size. Compare the stated upper and lining rather than treating all leather descriptions as equivalent.",
    "buyingNote": "A footwear order is best specified as a size assortment for each model. That makes the total number of pairs and the distribution of sizes clear in the quotation.",
    "checks": [
      "Model codes, colours and material preference.",
      "Quantity of pairs for each size.",
      "Retail packaging and any required size-assortment details."
    ]
  },
  "leather-shoes": {
    "heading": "Leather shoes and boots",
    "hasPrices": false,
    "summary": "Browse cowhide shoes and boots with model numbers, material details and size references. The catalog groups lace-up, slip-on, buckle and ankle-height styles, with upper, lining and sole descriptions beside the photographs.",
    "intro": "This collection is a compact style-and-material reference. Its grids show several models on each page, making it easy to compare toe shape, fastening and profile. Individual entries identify the shoe construction, available colour information and model-specific size range.",
    "inside": [
      "Lace-up shoes, slip-on styles and buckle-fastened designs.",
      "Ankle-height boots and other variations in shoe profile.",
      "Cowhide upper descriptions attached to individual model numbers.",
      "Lining and insole materials, including pigskin or cowhide on relevant listings.",
      "Sole descriptions such as rubber and combined-material constructions.",
      "Colour and size information, with ranges such as 37–46 or 38–45 appearing on selected models."
    ],
    "choosing": "Choose the exact model number, finish and size assortment. Use the material notes to distinguish models that look similar in the photo grid.",
    "buyingNote": "Send one line per model and colour with the quantity required in each size. We can then quote the chosen assortment without assuming that every design shares the same size range.",
    "checks": [
      "Model numbers and preferred colours.",
      "Required upper, lining and sole construction.",
      "Pairs per size and packaging requirements."
    ]
  },
  "left-hand-drive-vehicles": {
    "heading": "Left-hand-drive vehicles",
    "hasPrices": true,
    "summary": "Compare left-hand-drive sedans, SUVs, compact cars and pickups. The catalog lists petrol, plug-in hybrid and battery-electric options with model summaries, seating or powertrain details and USD/RMB price ranges.",
    "intro": "The collection is organised by vehicle model, with photographs and short configuration summaries. It includes BYD, Geely, Changan and Chery entries, covering different body styles and powertrains. Price ranges and published range figures are references for the listed variants, not one specification shared by every trim.",
    "inside": [
      "BYD models including Qin Plus DM-i, Song Plus DM-i, Han EV, Tang EV, Yuan Plus and Shark listings.",
      "Geely sedans and SUVs, with entries such as Emgrand, Coolray, Azkarra and Tugella.",
      "Changan and Chery options spanning sedans, SUVs, small urban vehicles and pickup listings.",
      "Powertrain labels distinguishing petrol, plug-in hybrid and pure-electric vehicles.",
      "Seating, engine or battery-related summaries and stated driving-range references where supplied.",
      "USD and RMB price ranges for comparing the shortlisted vehicle families."
    ],
    "choosing": "Shortlist the body style and powertrain, then identify the exact trim and model year you want quoted. Treat the catalog’s price range as a starting point for that configuration.",
    "buyingNote": "The same model can have different equipment, batteries or engine variants. Your vehicle quote should specify those details along with left-hand drive and the destination requirements.",
    "checks": [
      "Vehicle model, trim, model year and quantity.",
      "Preferred powertrain, seating and key equipment.",
      "Destination and charging requirements for electric or plug-in models."
    ]
  },
  "personal-care": {
    "heading": "Personal care and hygiene products",
    "hasPrices": true,
    "summary": "Explore intimate-care and hygiene products in different retail formats. The catalog includes wipes, washes, gels, sprays, pads and liners, with product photographs, pack details and USD/RMB price information.",
    "intro": "This collection is organised around individual retail products and their packaging. Listings describe the format and, where supplied, composition, net content or pack quantity. The range includes feminine-care products and other personal-care items.",
    "inside": [
      "Intimate washes and gel-format products with bottle or tube details.",
      "Feminine and intimate wipes in their listed retail packs.",
      "Sanitary pads and panty-liner products within the hygiene range.",
      "Personal-care sprays and other small-pack liquid products.",
      "Net content, ingredient descriptions and packaging information where supplied.",
      "USD and RMB pricing, including quantity tiers on applicable listings."
    ],
    "choosing": "Choose the product format and pack size, then specify the required quantity. Compare like-for-like net contents and pack counts when assessing price tiers.",
    "buyingNote": "For a retail assortment, separate each product and packaging size in the order. The quotation can then identify the exact unit, quantity tier and presentation you selected.",
    "checks": [
      "Product name or page and required pack size.",
      "Quantity for each item and packaging preference.",
      "Composition or labelling requirements for your intended market."
    ]
  },
  "power-banks": {
    "heading": "Power banks and portable charging",
    "hasPrices": true,
    "summary": "Compare portable chargers with built-in cables, fast-charge outputs and wireless options. The catalog provides model photographs, capacity and port specifications, colour references and USD/RMB pricing.",
    "intro": "The listings distinguish power-bank designs by their charging connections and output ratings. Examples include palm-size units, models with integrated cables, multifunction designs with lights and wireless-charging options. The specification text identifies which input or output belongs to each port or cable.",
    "inside": [
      "10,000 mAh listings and other stated capacity options by model.",
      "Integrated USB-C, Lightning and Micro cable arrangements on applicable designs.",
      "USB and USB-C input/output ratings, including listed 22.5 W maximum outputs on selected models.",
      "PD and QC references attached to the relevant model specifications.",
      "Wireless-charging designs and multifunction options with lights.",
      "Model codes, colours and USD/RMB prices for comparing the available configurations."
    ],
    "choosing": "Select by the devices and connections you need to charge. Compare the rating of the specific port or cable you will use, rather than relying only on a headline wattage.",
    "buyingNote": "Built-in cables, port combinations and wireless functions vary between models. A clear order identifies the exact model, colour and required charging features.",
    "checks": [
      "Model code, capacity and quantity.",
      "Required cable ends, ports and charging outputs.",
      "Preferred colours and wireless or lighting features."
    ]
  },
  "protective-cases": {
    "heading": "Protective cases and equipment storage",
    "hasPrices": false,
    "summary": "Explore shaped cases for electronics, tools, medical items and other equipment. The catalog groups designs by application, showing external forms, carrying arrangements and fitted interiors for comparing packaging concepts.",
    "intro": "This is a design collection for choosing a case format around the item it must hold. Product groups include VR equipment, headsets, cameras, storage drives, drones and other devices, alongside tool and medical cases. Photographs show how the interior layout changes with the contents.",
    "inside": [
      "Electronics cases for VR headsets, headphones, cameras, hard drives and computer accessories.",
      "Drone, projector, speaker and game-equipment case designs.",
      "Beauty and personal-item cases, including makeup, essential-oil and styling-tool formats.",
      "Tool, medical, sports and musical-instrument storage concepts.",
      "Interior arrangements showing shaped recesses, compartments and equipment positioning.",
      "Different carrying and closure designs across compact and larger case formats."
    ],
    "choosing": "Start with the dimensions and contents of the item to be protected. Then choose a reference design and the internal layout that best suits it.",
    "buyingNote": "A reference photograph is a starting point for the case specification. Dimensions, insert layout, material, fastening and branding should be defined together for the item you want packed.",
    "checks": [
      "Reference case or catalog page.",
      "Dimensions and photographs of the contents.",
      "Quantity, insert layout and any logo or packaging requirements."
    ]
  },
  "protective-and-safety-equipment": {
    "heading": "Protective and safety equipment",
    "hasPrices": false,
    "summary": "Compare tactical carriers, helmets, protective panels, shields and related equipment. The catalog provides product photographs with listed materials, weights, dimensions and configuration information for individual items.",
    "intro": "The collection covers several protective-equipment categories rather than one complete kit. Pages distinguish carriers and vests from inserts, helmets, shields and other accessories. The stated protection classifications belong to particular listings.",
    "inside": [
      "Tactical vests and plate carriers, including MOLLE-style and detachable-pocket configurations.",
      "Helmet designs with different profiles and accessory arrangements.",
      "Hard plates and soft panels with listed material, size and weight information.",
      "Protective vests, shields and riot-equipment listings.",
      "Masks and related safety items within the wider collection.",
      "Model-specific construction and stated performance information for preparing an exact equipment specification."
    ],
    "choosing": "Specify the item’s role and required protection specification, then identify the model and size. A carrier, protective insert and complete equipped vest are separate order configurations.",
    "buyingNote": "The quotation should name the exact components included in the package. For items carrying protection ratings, request the documentation that relates to the selected model and supplied configuration.",
    "checks": [
      "Selected item, model, size and quantity.",
      "Required materials, protection specification and supporting documentation.",
      "Carrier, insert, accessory and complete-kit requirements."
    ]
  },
  "sofas-and-seating": {
    "heading": "Sofas and seating",
    "hasPrices": false,
    "summary": "Explore contemporary sofa shapes through product photographs, model codes and selected dimensions. The collection includes curved, asymmetrical, extended and compact seating designs for different room layouts.",
    "intro": "The catalog combines individual sofa presentations with grids of additional designs. Some featured models include more than one size, while the collection pages are useful for comparing silhouettes and colours. The model reference links a design to the dimensions or specification you want to discuss.",
    "inside": [
      "Contemporary sofa silhouettes, including curved and irregular forms.",
      "Compact and extended designs for different seating layouts.",
      "Featured QY model references such as QY-S1764 and QY-S1669.",
      "Length, depth and height measurements on selected product presentations.",
      "Multiple dimensional options shown for some designs.",
      "Photo grids that help compare the shape, base and overall appearance of additional models."
    ],
    "choosing": "Choose the model and overall dimensions before selecting the finish. Use the room plan and access dimensions to decide how much length and depth the seating can occupy.",
    "buyingNote": "Photographed colours are visual references. Your quote can define the upholstery, colour, size and quantity for the exact sofa design you selected.",
    "checks": [
      "QY model code or marked catalog image.",
      "Required overall dimensions and quantity.",
      "Upholstery, colour and room-layout requirements."
    ]
  },
  "sports-bras": {
    "heading": "Sports bras and activewear styles",
    "hasPrices": true,
    "summary": "Browse photographed sports-bra styles with model references, sizes, fabric information and USD/RMB prices. Compare strap arrangements, necklines, back designs and colour options across the collection.",
    "intro": "The catalog is organised around individual BRA style references and their variants. Product images show the front or back construction, while listing details identify sizes and the stated fabric composition. This makes it possible to build an assortment by design, colour and size rather than ordering a generic sports bra.",
    "inside": [
      "BRA model codes that distinguish each style and variant.",
      "Photographs showing different necklines, strap widths and back arrangements.",
      "Single-strap, multi-strap and other construction variations across the collection.",
      "Model-specific colour references and size information.",
      "Fabric descriptions including nylon and spandex on applicable listings.",
      "USD and RMB price references attached to the listed styles."
    ],
    "choosing": "Select the style code, colour and size assortment together. Compare the photographed construction and listed fabric rather than assuming all designs provide the same fit or support.",
    "buyingNote": "For a retail or studio assortment, list quantities by style, colour and size. This produces a clearer quotation and a more useful stock mix than a single total quantity.",
    "checks": [
      "BRA style codes and preferred colours.",
      "Quantity for each size and style.",
      "Fabric, fit and packaging preferences."
    ]
  },
  "topical-health-products": {
    "heading": "Topical care products and formats",
    "hasPrices": false,
    "summary": "Compare cream, spray, plaster and other topical-care formats. The catalog lists product presentations, composition information and packaging details, with photographs to help distinguish the individual items.",
    "intro": "This collection covers several topical product categories, including creams, sprays, patches and nasal-care formats. Entries provide product descriptions and pack information where supplied. It is useful for identifying the formulation and retail format being offered.",
    "inside": [
      "Cream and spray presentations across different topical-care categories.",
      "Capsicum plasters and other patch formats with pack information.",
      "Nasal strips, nasal-care items and related small-format products.",
      "Product composition or ingredient descriptions on applicable listings.",
      "Net-content and pack-count references such as millilitres per piece or pieces per bag.",
      "Photographs of the retail presentation for matching the exact product in an enquiry."
    ],
    "choosing": "Choose the exact format and composition, then compare pack size and quantity. Similar category names can refer to different formulations and retail units.",
    "buyingNote": "A product schedule should identify each formulation and its pack separately. Include the labelling and documentation required for the market where the products will be supplied.",
    "checks": [
      "Product name or catalog page and preferred format.",
      "Composition, net content and quantity.",
      "Packaging, labelling and product-documentation requirements."
    ]
  },
  "two-way-radios": {
    "heading": "Two-way radios and communication equipment",
    "hasPrices": false,
    "summary": "Compare analogue and digital handheld radios with different power, battery and feature combinations. The catalog also includes DMR and repeater-related equipment, with technical tables beside individual model photographs.",
    "intro": "The collection distinguishes everyday handheld designs from more specialised digital and rugged models. Product tables identify frequency ranges, channel capacity, battery options and dimensions where provided. Feature lists make it possible to compare controls and functions without assuming every radio has the same capabilities.",
    "inside": [
      "Analogue handheld radios in compact and larger formats.",
      "Digital and DMR model listings, including analogue/digital-compatible options.",
      "Frequency information such as VHF 136–174 MHz and UHF 400–480 MHz on applicable models.",
      "Transmit-power, channel and battery-capacity references by model.",
      "Features such as VOX, channel copying, noise reduction and waterproof construction on selected listings.",
      "Repeater and repeater-compatible equipment within the wider collection."
    ],
    "choosing": "Start with the radio system and frequency requirements, then compare power, battery and the features required by the team. Match any new units to the intended communication system.",
    "buyingNote": "For a mixed equipment order, identify handhelds, repeaters and accessories separately. The selected frequency variant and programming requirements should be included in the quotation.",
    "checks": [
      "Radio models, quantity and existing system details.",
      "Required frequency band and analogue or digital operation.",
      "Battery, charger, accessory and programming requirements."
    ]
  },
  "vehicle-video-systems": {
    "heading": "Vehicle cameras and recording systems",
    "hasPrices": false,
    "summary": "Explore dashcams, mobile recorders, display terminals and vehicle-safety camera systems. The catalog compares channel arrangements, connectivity and AI-related functions for fleet and specialist-vehicle installations.",
    "intro": "The collection includes compact dashcam designs as well as systems built around a mobile DVR and separate cameras. It also presents forklift-safety and display-terminal products. Model tables identify which recording, connectivity and driver- or vehicle-monitoring features apply to each configuration.",
    "inside": [
      "Compact dashcams with different built-in and external-camera arrangements.",
      "Mobile DVR models with model-specific camera-channel, storage and connection options.",
      "ADAS, driver-monitoring and blind-spot functions listed as supported or optional on particular systems.",
      "Forklift-safety terminals and camera arrangements for specialist-vehicle use.",
      "Connected display and recording products with 4G, GPS and other options where listed.",
      "Rugged recorder specifications, including IP67 and IK10 references on designated models, plus remote-viewing and playback illustrations."
    ],
    "choosing": "Decide which views must be recorded and whether you need local recording, remote viewing or specific safety functions. Then select the recorder, cameras and connectivity options together.",
    "buyingNote": "A vehicle-video package should identify the recorder, camera positions, storage and communications configuration. This is more precise than ordering by the dashcam photograph alone.",
    "checks": [
      "Vehicle types, quantities and required camera views.",
      "Recording channels, storage and live-viewing requirements.",
      "Desired safety functions and vehicle electrical supply."
    ]
  }
};
