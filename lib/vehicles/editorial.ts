export const vehicleEditorial: Record<
  string,
  { title: string; paragraphs: string[]; checks: string[] }
> = {
  'byd-han': {
    title: 'BYD Han EV price in Nigeria: compare the sedan before ordering',
    paragraphs: [
      'The Han EV is the executive sedan in this catalogue. Its estimated landed price is tied to the China-market configuration and the current shipping and currency inputs, so use the price panel and specification table on this page before asking for a final quotation.',
      'For family or business travel, confirm the exact model year, battery, seating equipment and charging connector you want. The gallery is illustrative; the written quotation must identify the vehicle and equipment that will actually be sourced.',
    ],
    checks: [
      'China-market model year and battery specification',
      'Cabin equipment and charging connector',
      'Final landed quotation to Lagos',
    ],
  },
  'byd-tang': {
    title:
      'BYD Tang EV price in Nigeria: check the seven-seat SUV specification',
    paragraphs: [
      'The battery-electric Tang is a seven-seat SUV. Its price estimate on this page is for the listed vehicle configuration; confirm the actual supplier offer before treating that estimate as the amount payable.',
      'If you need all seven seats regularly, ask about passenger space, luggage capacity with the rear seats in use and the charging equipment supplied. The Chinese-market battery and drivetrain should be stated in the quotation rather than inferred from a photograph or another market’s brochure.',
    ],
    checks: [
      'Seven-seat layout and usable luggage space',
      'Battery, drivetrain and included charger',
      'Supplier availability and confirmed landed price',
    ],
  },
  'byd-e2': {
    title: 'BYD E2 price in Nigeria: a compact electric hatchback',
    paragraphs: [
      'The E2 is the compact hatchback in the BYD range here. Compare its estimated landed price with the seating, body dimensions and supplier-stated range in the table below rather than assuming a low purchase price tells you the full import cost.',
      'For urban use, check where you will charge, the trips you make most often and whether the chosen trim includes the features you need. Confirm the battery and exact configuration with the supplier before payment; published figures can refer to a different market or model year.',
    ],
    checks: [
      'Exact E2 trim and model year',
      'Daily driving distance and charging location',
      'Confirmed supplier price and Lagos landed cost',
    ],
  },
  'byd-yuan-plus': {
    title: 'BYD Atto 3 price in Nigeria: compare the Yuan Plus configuration',
    paragraphs: [
      'The Yuan Plus is sold internationally as the Atto 3. This listing is for a vehicle sourced from China, so an Atto 3 price seen in another country should not be treated as the Nigerian landed price. Use the Naira estimate and configuration table here, then request a current supplier-backed quotation.',
      'Before choosing this family SUV, confirm the China-market battery, charging standard, included charger and cabin equipment. These details can differ from an export-market Atto 3 brochure. The final quotation should name the exact configuration, supplier price and arrival terms for Lagos.',
    ],
    checks: [
      'Yuan Plus or Atto 3 market specification',
      'Battery, charging standard and included equipment',
      'Current Nigerian landed quotation',
    ],
  },
  'byd-yuan-up': {
    title: 'BYD Yuan Up price in Nigeria: compare the compact SUV',
    paragraphs: [
      'The Yuan Up is a compact electric SUV for city and everyday family use. The estimated landed price shown on this model page depends on the exact supplier configuration and current import inputs; request a quotation before making a payment decision.',
      'Check the battery and range information for the listed variant against your regular journeys. Ask about the supplied charging equipment and the features that matter to you, then have the team confirm availability and the final model-year specification in writing.',
    ],
    checks: [
      'Chosen Yuan Up battery and model year',
      'Home charging and daily route needs',
      'Supplier availability and final landed price',
    ],
  },
  'ruichi-ec75': {
    title: 'Ruichi EC75: cargo, passenger and refrigerated configurations',
    paragraphs: [
      'The EC75 range brings several different jobs under one model name. The supplied catalogue includes freight versions, six- and nine-seat passenger versions, and a refrigerated configuration. Start with the body and seating you need before comparing battery size or price.',
      'For delivery work, compare cargo space with the exterior dimensions needed for access and shipping. For passenger use, choose a listed passenger configuration rather than treating a freight van as an equivalent. Refrigerated transport needs a separate discussion about temperature, load and the working day.',
    ],
    checks: [
      'Freight, passenger or refrigerated body',
      'Battery choice and daily route',
      'Payload or refrigeration requirements',
    ],
  },
  'ruichi-r5': {
    title: 'Ruichi R5: selecting a passenger-van configuration',
    paragraphs: [
      'The R5 is listed in our passenger-van range. Compare the supplied configurations for their battery, seating and range information, then match the choice to your passenger schedule and charging opportunity.',
      'An employee shuttle, passenger service and private-use vehicle can have different priorities. Tell us about occupancy, daily distance, time parked between trips and any essential cabin features. Items not explicitly listed need confirmation in the quotation.',
    ],
    checks: [
      'Seating and passenger access',
      'Cabin equipment and air conditioning',
      'Daily mileage and time available to charge',
    ],
  },
  'ruichi-ec35': {
    title: 'Ruichi EC35: comparing the cargo-van options',
    paragraphs: [
      'The EC35 is part of our electric cargo-van catalogue. Its listed two-seat configurations provide a starting point for comparing an electric van for deliveries and business transport. Use the variant table to keep battery and supplier-stated range tied to the correct version.',
      'Before choosing a delivery van, record the dimensions and weight of the goods you normally carry. Loading space, payload and exterior shipping volume answer different questions. Confirm any missing payload or loading-aperture information before deciding that a particular load will fit.',
    ],
    checks: [
      'Load dimensions and permitted payload',
      'Chosen battery configuration',
      'Delivery-route energy and charging window',
    ],
  },
  'ruichi-c3': {
    title: 'Ruichi C3: choose the body for the work',
    paragraphs: [
      'The C3 catalogue includes different commercial-body configurations, including flatbed and refrigerated options. A body choice changes the working vehicle, so compare the exact configuration instead of making a decision from a shared model photograph.',
      'For a flatbed application, confirm the load dimensions and restraint requirements with your operator. For temperature-controlled goods, specify the product, required temperature and time in transit. The final quotation should identify the body and equipment you are ordering.',
    ],
    checks: [
      'Flatbed or refrigerated configuration',
      'Body dimensions and payload',
      'Any temperature-control duty',
    ],
  },
  'ruichi-c5': {
    title: 'Ruichi C5: matching an electric cargo truck to your load',
    paragraphs: [
      'The C5 sits in the electric cargo-truck range with several listed configurations. Review the body, battery and dimensions together: the version that best serves your load may differ from the one with the lowest initial vehicle price.',
      'Give us a typical load and your busiest route when requesting a quotation. For mixed urban work, include access restrictions, loading arrangements and the time the truck spends away from its charger. Confirm payload and fitted equipment before treating the configuration as suitable for the job.',
    ],
    checks: [
      'Body configuration and usable load area',
      'Payload confirmation',
      'Depot access and charging schedule',
    ],
  },
  'ruichi-c5l': {
    title: 'Ruichi C5L: review the exact commercial configuration',
    paragraphs: [
      'The C5L is offered through the cargo-truck catalogue. The supplied material lists different body options, making it important to establish which vehicle is being priced and which dimensions apply to that configuration.',
      'Use the model gallery as a visual introduction, then use the configuration specification for your buying decision. Where a manufacturer price is still missing, request a quotation rather than borrowing the price of another body or model.',
    ],
    checks: [
      'Exact body and equipment specification',
      'Confirmed supplier price',
      'External dimensions for shipping and site access',
    ],
  },
  'ruichi-c9': {
    title: 'Ruichi C9: plan the vehicle and charging requirement together',
    paragraphs: [
      'The C9 is listed as an electric cargo truck. Review its battery capacity alongside your daily energy requirement and the time it will spend at the depot. Battery size alone does not establish payload, charging speed or a guaranteed route distance.',
      'For a business enquiry, provide typical cargo weight, daily kilometres and departure times. Confirm the body dimensions, payload and supplied charger rating before planning either a loading operation or a depot electrical installation around the truck.',
    ],
    checks: [
      'Body and payload details',
      'Supplied wall-charger rating',
      'Energy needed between working shifts',
    ],
  },
  'ruichi-ec31s': {
    title: 'Ruichi EC31S: assess the listed cargo-truck specification',
    paragraphs: [
      'The EC31S is included in the starting electric cargo-truck range. Its configuration details below help you compare the supplied dimensions and battery information with the other commercial vehicles in the catalogue.',
      'A practical shortlist should account for both the load and the places the vehicle needs to enter. Share your loading requirements, route and parking arrangement, and request confirmation of any specification that is not yet provided.',
    ],
    checks: [
      'Required load space and payload',
      'Site entry and parking dimensions',
      'Operating route and charging location',
    ],
  },
  'ruichi-ed71s': {
    title: 'Ruichi ED71S: compare configurations before ordering',
    paragraphs: [
      'The ED71S range has multiple supplied configurations. Compare their named specifications and Naira estimates in the table rather than assuming that every version of the model has the same battery, range or landed cost.',
      'For a commercial purchase, identify the configuration first and then confirm the operational details. Record any body equipment, load requirements and support arrangements that matter to your business in the quotation.',
    ],
    checks: [
      'Selected variant and battery',
      'Body equipment and load requirement',
      'Warranty and parts-support arrangements',
    ],
  },
  'ruichi-vala-home': {
    title: 'Ruichi Vala Home: review the leisure-vehicle specification',
    paragraphs: [
      'Vala Home is the leisure-vehicle entry in the initial Ruichi catalogue. Its photographs provide a useful look at the interior concept, but the final equipment list needs to identify what comes with the configuration you order.',
      'Before planning a trip around the vehicle, confirm seating, accommodation equipment and charging arrangements. Interior accessories shown in promotional material should not be assumed included unless listed in your quotation.',
    ],
    checks: [
      'Confirmed interior equipment list',
      'Seating and intended use',
      'Route charging and parking arrangements',
    ],
  },
};
