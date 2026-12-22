import { defineConcept as d, q } from '../helpers'

export const geography = [
  d({
    id: 'plate-tectonics', title: 'Plate Tectonics', category: 'geography', subcategory: 'Earth science', wiki: 'Plate tectonics',
    intro: 'The theory that Earth\'s outer shell is broken into slowly moving plates, whose interactions build mountains, trigger earthquakes and reshape oceans.',
    eli5: 'The ground under us is like a cracked eggshell floating on hot, gooey rock. The pieces slowly move, bump and slide, making mountains, volcanoes and earthquakes.',
    understanding: [
      ['Plates', 'The lithosphere is divided into roughly a dozen major plates and several smaller ones. They move a few centimetres a year, about the speed that fingernails grow.'],
      ['Boundaries', 'At divergent boundaries plates move apart and new crust forms (mid-ocean ridges). At convergent boundaries they collide, creating mountains or subduction zones. At transform boundaries they slide past each other, like the San Andreas Fault.'],
      ['Evidence', 'Matching coastlines and fossils, seafloor spreading, magnetic striping of ocean floors and earthquake patterns all support the theory.'],
    ],
    deepDive: [
      ['Driving forces', 'Mantle convection, slab pull at subduction zones and ridge push are the main contributors. The relative importance of each is still researched, with slab pull widely seen as dominant.'],
      ['Supercontinents', 'Continents have assembled and broken apart repeatedly, for example Pangaea about 300–200 million years ago.'],
    ],
    why: 'It explains where earthquakes and volcanoes happen, the origin of mountain ranges and resources, and the long-term evolution of climate and life.',
    history: [[1912, 'Alfred Wegener proposes continental drift.'], [1960, 'Harry Hess proposes seafloor spreading (published 1962).'], [1963, 'Vine and Matthews link magnetic striping to spreading.'], [1967, 'The plate-tectonic framework is formalised.']],
    contributors: [['Alfred Wegener', 'Continental drift', '1880–1930'], ['Harry Hess', 'Seafloor spreading', '1906–1969'], ['Marie Tharp', 'Mapped the ocean floor and the mid-Atlantic ridge', '1920–2006'], ['Tuzo Wilson', 'Transform faults and hotspots', '1908–1993']],
    facts: ['Wegener\'s idea was widely rejected in his lifetime because he lacked a convincing mechanism.', 'The Himalaya are still rising from India\'s collision with Asia.'],
    related: [['water-cycle', 'Other Earth systems that shape landscapes'], ['monsoon', 'Mountain ranges influence monsoon climates'], ['silk-road', 'Geography shaped trade routes'], ['big-bang', 'Planet formation from the early universe\'s elements']],
    questions: (id) => [
      q.mcq(id, 1, 'Who proposed continental drift in 1912?', ['Alfred Wegener', 'Charles Darwin', 'Harry Hess', 'James Hutton'], 0, 'Wegener\'s hypothesis preceded plate tectonics.'),
      q.mcq(id, 2, 'What happens at a divergent boundary?', ['Plates move apart', 'Plates collide', 'Plates stop', 'Plates melt entirely'], 0, 'New crust forms.'),
      q.tf(id, 3, 'Tectonic plates move at about the speed fingernails grow.', true, 'Typically a few centimetres a year.', 2),
    ],
  }),
  d({
    id: 'amazon-rainforest', title: 'The Amazon Rainforest', category: 'geography', subcategory: 'Ecosystems', wiki: 'Amazon rainforest',
    intro: 'Earth\'s largest tropical rainforest, covering much of the Amazon basin and holding an enormous share of the planet\'s species.',
    eli5: 'The Amazon is a huge, hot, rainy forest in South America with millions of kinds of plants, animals and insects. It also helps make the rain and keep the planet\'s air healthy.',
    understanding: [
      ['Scale', 'The Amazon basin covers about 7 million km² across nine countries, with the majority in Brazil. The Amazon River discharges more water than any other river.'],
      ['Biodiversity', 'It holds roughly one in ten known species on Earth, including thousands of fish, birds and mammals, and an enormous number of insects and plants.'],
      ['Rain recycling', 'Trees release water vapour through transpiration, and a significant part of the rainfall in the region is recycled moisture, so the forest helps make its own rain.'],
    ],
    deepDive: [
      ['Carbon and tipping points', 'The forest stores a large amount of carbon, but deforestation, fire and drought have weakened it in some regions. Scientists discuss risk of a tipping point at which parts could shift toward savanna.'],
      ['People', 'Millions of people, including hundreds of Indigenous groups, live in the Amazon, and Indigenous territories often show lower deforestation rates.'],
    ],
    why: 'It is central to global biodiversity, regional water supply and climate regulation.',
    history: [[1542, 'Francisco de Orellana travels the length of the Amazon River.'], [1970, 'Large-scale road building opens regions to settlement and clearing.'], [2004, 'Deforestation in Brazil peaks and then falls through the 2010s.']],
    contributors: [['Alexander von Humboldt', 'Scientific exploration of South America', '1769–1859'], ['Alfred Russel Wallace', 'Collected species along the Rio Negro', '1823–1913'], ['Henry Walter Bates', 'Studied mimicry in Amazon butterflies', '1825–1892']],
    facts: ['The Amazon River is the largest by discharge, about one-fifth of the world\'s river flow into oceans.', 'Dust from the Sahara fertilises Amazon soils.'],
    related: [['photosynthesis', 'The forest\'s metabolism'], ['water-cycle', 'Forest transpiration feeds rainfall'], ['evolution', 'A hotspot of speciation'], ['monsoon', 'Another major rainfall system']],
    questions: (id) => [
      q.mcq(id, 1, 'Which country holds the largest share of the Amazon rainforest?', ['Brazil', 'Peru', 'Colombia', 'Venezuela'], 0, 'Brazil contains about 60%.'),
      q.tf(id, 2, 'Trees in the Amazon contribute to the region\'s rainfall.', true, 'Through transpiration they recycle moisture.'),
      q.mcq(id, 3, 'Roughly what share of known species lives in the Amazon?', ['1 in 10', '1 in 1,000', '1 in 2', 'Almost none'], 0, 'An estimated 10%.', 2),
    ],
  }),
  d({
    id: 'water-cycle', title: 'The Water Cycle', category: 'geography', subcategory: 'Natural phenomena', wiki: 'Water cycle',
    intro: 'The continuous movement of water between oceans, atmosphere, land and living things.',
    eli5: 'Water goes on a never-ending trip. The sun warms the sea, water rises as invisible vapour, makes clouds, falls as rain and snow, and flows back to the sea.',
    understanding: [
      ['Main steps', 'Evaporation and transpiration move water to the air. Condensation forms clouds. Precipitation returns water to Earth, and runoff and groundwater flow carry it back to the oceans.'],
      ['Where the water is', 'About 97% of Earth\'s water is in the oceans, and most freshwater is locked in ice sheets and glaciers.'],
      ['Energy', 'The cycle is powered by solar energy and gravity, and it redistributes heat around the planet.'],
    ],
    deepDive: [
      ['Residence times', 'Water spends days in the atmosphere on average but thousands of years in deep groundwater or ice caps.'],
      ['Changing climate', 'A warmer atmosphere holds more water vapour, which tends to intensify heavy rainfall events and alter drought patterns.'],
    ],
    why: 'It supplies drinking water and agriculture, and shapes weather and landscapes.',
    history: [[-350, 'Aristotle writes about evaporation and rainfall in Meteorologica.'], [1674, 'Pierre Perrault measures rainfall in the Seine basin, showing it can account for river flow.'], [1687, 'Edmond Halley measures evaporation from the Mediterranean.']],
    contributors: [['Pierre Perrault', 'Quantified rainfall vs. river flow', '1608–1680'], ['Edmond Halley', 'Evaporation and the cycle', '1656–1742'], ['Aristotle', 'Early meteorology', '384–322 BC']],
    facts: ['A water molecule may spend around nine days in the atmosphere on average.', 'Plants release large amounts of water vapour through their leaves.'],
    related: [['photosynthesis', 'Plants take up and release water'], ['amazon-rainforest', 'Rain recycling'], ['monsoon', 'A seasonal expression of the cycle'], ['plate-tectonics', 'Mountains drive rainfall patterns']],
    questions: (id) => [
      q.mcq(id, 1, 'What process turns water vapour into cloud droplets?', ['Condensation', 'Evaporation', 'Erosion', 'Sublimation'], 0, 'Vapour cools and condenses.'),
      q.tf(id, 2, 'Most of Earth\'s water is fresh water.', false, 'About 97% is salty ocean water.'),
      q.mcq(id, 3, 'The water cycle is powered mainly by…', ['Solar energy', 'Volcanic heat', 'The Moon', 'Wind'], 0, 'The Sun drives evaporation.'),
    ],
  }),
  d({
    id: 'monsoon', title: 'Monsoons', category: 'geography', subcategory: 'Natural phenomena', wiki: 'Monsoon',
    intro: 'Seasonal reversals of wind that bring intense wet seasons to large parts of Asia, Africa and Australia.',
    eli5: 'In summer, land heats up faster than the sea, so wet winds blow in from the ocean and bring lots of rain. In winter the winds flip and the weather turns dry.',
    understanding: [
      ['The mechanism', 'Land heats more quickly than ocean in summer, creating low pressure over land that pulls in moist ocean air. In winter the pattern reverses.'],
      ['The Indian monsoon', 'The southwest monsoon brings roughly three-quarters of India\'s annual rainfall between June and September, sustaining agriculture for hundreds of millions.'],
      ['Mountains matter', 'The Himalaya and Tibetan Plateau help shape the Asian monsoon by acting as a heat source and barrier.'],
    ],
    deepDive: [
      ['Variability', 'Monsoon strength changes from year to year with El Niño, the Indian Ocean Dipole and other factors, and long-range forecasting remains challenging.'],
      ['Ancient records', 'Cave stalagmites in China and ocean sediments record monsoon strength over thousands of years, linking it to past civilisations\' fortunes.'],
    ],
    why: 'Billions of people depend on monsoon rains for farming and water, and failures cause drought while excess causes floods.',
    history: [[1686, 'Edmond Halley explains monsoons through differential heating of land and sea.'], [1875, 'The India Meteorological Department is established.'], [1920, 'Gilbert Walker identifies the Southern Oscillation linked to monsoon variability.']],
    contributors: [['Edmond Halley', 'Early explanation', '1656–1742'], ['Gilbert Walker', 'Southern Oscillation', '1868–1958'], ['Henry Blanford', 'First Meteorological Reporter to the Government of India', '1834–1893']],
    facts: ['The word comes from the Arabic "mawsim", meaning season.', 'Mawsynram in India is among the wettest places on Earth.'],
    related: [['water-cycle', 'Core of the seasonal water cycle'], ['plate-tectonics', 'Mountains shape it'], ['amazon-rainforest', 'South America has its own monsoon system'], ['silk-road', 'Seasonal winds drove maritime trade']],
    questions: (id) => [
      q.mcq(id, 1, 'What mainly drives a summer monsoon?', ['Land heating faster than the ocean', 'Ocean cooling faster than land', 'Earthquakes', 'Moon phases'], 0, 'The difference in heating drives seasonal wind reversal.'),
      q.tf(id, 2, 'The word "monsoon" comes from the Arabic word for "season".', true, '"Mawsim".', 2),
      q.mcq(id, 3, 'Which mountains help shape the Asian monsoon?', ['The Himalaya', 'The Andes', 'The Alps', 'The Rockies'], 0, 'The Himalaya and Tibetan Plateau.'),
    ],
  }),
]
