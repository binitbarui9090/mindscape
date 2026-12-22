import { defineConcept as d, q } from '../helpers'

export const history = [
  d({
    id: 'printing-press', title: 'The Printing Press', category: 'history', subcategory: 'Early modern', wiki: 'Printing press',
    intro: 'Johannes Gutenberg\'s movable-type press (c. 1450) made books cheap enough to change how Europe learned, argued and believed.',
    eli5: 'Before the printing press, every book was copied by hand and took months. Gutenberg\'s machine could make many copies fast, so more people could read, and ideas travelled much faster.',
    understanding: [
      ['The invention', 'Gutenberg combined a screw press, oil-based ink and reusable metal type cast in moulds. Movable type had existed earlier in East Asia, but his system suited the small alphabet of European scripts.'],
      ['Scale', 'By 1500, presses in hundreds of towns had printed millions of volumes. Costs fell and literacy gradually rose.'],
      ['Spread of ideas', 'Print helped spread Renaissance humanism, the Protestant Reformation and the Scientific Revolution by letting texts circulate widely and identically.'],
    ],
    deepDive: [
      ['Standardisation', 'Identical copies allowed scholars to cite page numbers, compare editions and build on one another\'s work. Elizabeth Eisenstein argued this "fixity" of text was a driver of scientific progress, a thesis historians still debate.'],
      ['Control and censorship', 'Authorities responded with licensing, censorship and indexes of banned books, showing how significant print was seen to be.'],
    ],
    why: 'It is a model case of how an information technology reshapes institutions, which is why it is often compared with the internet.',
    history: [[1440, 'Gutenberg is believed to begin work on movable-type printing in Mainz (c. 1440s).'], [1455, 'The Gutenberg Bible is printed (c. 1455).'], [1517, 'Luther\'s Ninety-five Theses spread rapidly in print.'], [1543, 'Vesalius and Copernicus publish major works in print.']],
    contributors: [['Johannes Gutenberg', 'Developed movable-type printing in Europe', 'c. 1400–1468'], ['Bi Sheng', 'Invented clay movable type in China', 'c. 990–1051'], ['Martin Luther', 'Used print for the Reformation', '1483–1546'], ['Aldus Manutius', 'Venetian printer who popularised small portable books', 'c. 1449–1515']],
    facts: ['Korea\'s Jikji (1377) is the oldest surviving book printed with movable metal type.', 'Around 49 copies of the Gutenberg Bible survive in whole or part.'],
    related: [['internet', 'Another information revolution'], ['memory', 'External records reduced reliance on memorisation'], ['shakespeare', 'Playwrights reached readers through print'], ['french-revolution', 'Pamphlets spread revolutionary ideas']],
    questions: (id) => [
      q.mcq(id, 1, 'In which German city did Gutenberg work?', ['Mainz', 'Berlin', 'Munich', 'Hamburg'], 0, 'He worked in Mainz.'),
      q.tf(id, 2, 'Movable type was invented in Europe by Gutenberg and nowhere earlier.', false, 'Movable type had earlier forms in China and Korea; Gutenberg developed an influential European system.', 2),
      q.mcq(id, 3, 'Which book is the famous first major work printed in Europe with movable type?', ['The Gutenberg Bible', 'Don Quixote', 'Hamlet', 'The Divine Comedy'], 0, 'Printed c. 1455.'),
    ],
  }),
  d({
    id: 'french-revolution', title: 'The French Revolution', category: 'history', subcategory: 'Modern', wiki: 'French Revolution',
    intro: 'A decade of upheaval from 1789 that toppled France\'s monarchy and spread ideas of citizenship, rights and popular sovereignty.',
    eli5: 'People in France were hungry and angry that a king and nobles had all the power. They fought to change the rules so that everyone would have rights, and the changes shook the whole world.',
    understanding: [
      ['Causes', 'Fiscal crisis, bad harvests, social inequality between the three "estates" and Enlightenment ideas combined to create pressure for reform.'],
      ['Key events', 'The storming of the Bastille (14 July 1789), the Declaration of the Rights of Man and of the Citizen (August 1789), the abolition of the monarchy (1792) and the Terror (1793–94).'],
      ['Outcome', 'The revolution ended with Napoleon Bonaparte\'s coup in 1799, but many of its legal and social changes endured.'],
    ],
    deepDive: [
      ['Interpretations', 'Historians debate whether it was chiefly a class conflict, a political-cultural transformation or a crisis of state finance. Each view highlights different evidence.'],
      ['Global effects', 'It inspired the Haitian Revolution (1791–1804) and nationalist and liberal movements across Europe and Latin America, and it prompted counter-revolutionary reactions.'],
    ],
    why: 'Modern political vocabulary such as "left" and "right", ideas about citizenship and the nation-state, and debates on rights trace back to this period.',
    history: [[1789, 'Estates-General convenes; the Bastille falls; Declaration of the Rights of Man.'], [1792, 'France becomes a republic.'], [1793, 'Louis XVI is executed; the Terror begins.'], [1799, 'Napoleon seizes power.']],
    contributors: [['Maximilien Robespierre', 'Jacobin leader during the Terror', '1758–1794'], ['Olympe de Gouges', 'Wrote the Declaration of the Rights of Woman', '1748–1793'], ['Napoleon Bonaparte', 'Ended the revolution', '1769–1821'], ['Jean-Jacques Rousseau', 'Political philosopher whose ideas influenced revolutionaries', '1712–1778']],
    facts: ['The metric system emerged from revolutionary reforms in the 1790s.', 'The "left" and "right" in politics come from seating in the French National Assembly.'],
    related: [['printing-press', 'Pamphlets spread ideas'], ['utilitarianism', 'Enlightenment-era reform thinking'], ['industrial-revolution', 'Parallel transformation of society'], ['romanticism', 'A cultural reaction to revolution and reason']],
    questions: (id) => [
      q.mcq(id, 1, 'In which year did the storming of the Bastille take place?', ['1689', '1789', '1815', '1848'], 1, '14 July 1789.'),
      q.tf(id, 2, 'Napoleon came to power in 1799.', true, 'He took power in the coup of 18 Brumaire.'),
      q.mcq(id, 3, 'Which document proclaimed liberty and equality of rights in August 1789?', ['Declaration of the Rights of Man and of the Citizen', 'Magna Carta', 'The Communist Manifesto', 'The Bill of Rights'], 0, 'Adopted by the National Constituent Assembly.', 2),
    ],
  }),
  d({
    id: 'silk-road', title: 'The Silk Road', category: 'history', subcategory: 'Ancient civilizations', wiki: 'Silk Road',
    intro: 'A web of trade routes linking China, Central Asia, India, Persia and the Mediterranean that carried goods, religions, technologies and diseases.',
    eli5: 'Long ago, traders walked and rode camels thousands of miles to swap silk, spices, paper and ideas between faraway lands. It was not one road, but many paths.',
    understanding: [
      ['A network', 'The name was coined by German geographer Ferdinand von Richthofen in 1877. It refers to many overland and maritime routes rather than a single road.'],
      ['What moved', 'Silk, spices, glassware, horses and metals travelled, but so did Buddhism, Islam, paper, gunpowder and mathematical ideas.'],
      ['Middlemen', 'Few traders travelled the entire length. Goods passed through chains of merchants and oasis cities such as Samarkand and Kashgar.'],
    ],
    deepDive: [
      ['Disease', 'The Black Death likely spread along trade routes in the 14th century, showing a cost of connection.'],
      ['Decline', 'Mongol rule (13th–14th centuries) briefly secured the routes. Later, maritime routes and shifting empires reduced overland importance.'],
    ],
    why: 'It is the classic example of how exchange spreads culture and knowledge, and it still frames discussions about connectivity in Eurasia.',
    history: [[-130, 'Han Dynasty envoy Zhang Qian\'s travels open links to Central Asia (c. 130 BC).'], [751, 'The Battle of Talas; paper-making is said to have spread westward afterwards.'], [1271, 'Marco Polo begins his travels to China.'], [1347, 'The Black Death reaches Europe.']],
    contributors: [['Zhang Qian', 'Han diplomat and explorer', 'd. c. 114 BC'], ['Marco Polo', 'Venetian traveller', '1254–1324'], ['Ibn Battuta', 'Moroccan traveller', '1304–c. 1369'], ['Xuanzang', 'Buddhist monk who travelled to India', '602–664']],
    facts: ['Roman writers complained about gold flowing east to buy silk.', 'Samarkand lies in modern Uzbekistan.'],
    related: [['printing-press', 'Paper and printing travelled west'], ['comparative-advantage', 'Trade theory describes the gains from exchange'], ['plate-tectonics', 'Mountains and deserts shaped the routes']],
    questions: (id) => [
      q.tf(id, 1, 'The Silk Road was a single paved road.', false, 'It was a network of many routes.'),
      q.mcq(id, 2, 'Who coined the term "Silk Road" in 1877?', ['Ferdinand von Richthofen', 'Marco Polo', 'Zhang Qian', 'Herodotus'], 0, 'A German geographer.', 2),
      q.mcq(id, 3, 'Which of these travelled along the Silk Road?', ['Buddhism', 'Steam engines', 'Telephones', 'Potatoes from the Americas'], 0, 'Religions and technologies as well as goods.'),
    ],
  }),
  d({
    id: 'industrial-revolution', title: 'The Industrial Revolution', category: 'history', subcategory: 'Modern', wiki: 'Industrial Revolution',
    intro: 'The transition from hand production to machines, factories and fossil fuels that began in Britain in the late 18th century.',
    eli5: 'People started using steam engines and machines to make cloth, move goods and build things much faster than by hand. Cities grew, factories appeared and life changed enormously.',
    understanding: [
      ['Key technologies', 'Mechanised textile spinning and weaving, James Watt\'s improved steam engine, coal and iron production, and later railways and steamships.'],
      ['Social change', 'Large numbers moved from farms to rapidly growing cities. Output and average incomes began a sustained rise, but early industrial conditions were often harsh, including child labour and pollution.'],
      ['Spread', 'Industrialisation reached Belgium, the United States and Germany in the 19th century and later Japan and many other places.'],
    ],
    deepDive: [
      ['Why Britain?', 'Explanations include abundant coal, high wages and cheap energy (Robert Allen\'s thesis), strong property institutions, trade networks and colonial markets. Historians still debate the weighting.'],
      ['Long-run effect', 'After millennia of near-stagnant living standards, incomes per person began a sustained increase, a break sometimes called the Great Enrichment. It also began the rise in carbon emissions.'],
    ],
    why: 'It created the modern economy, modern cities and the climate challenge we are dealing with today.',
    history: [[1712, 'Newcomen builds an early practical steam engine.'], [1769, 'Watt patents his improved steam engine; Arkwright patents the water frame.'], [1825, 'The Stockton and Darlington Railway opens.'], [1848, 'Marx and Engels publish The Communist Manifesto in response to industrial society.']],
    contributors: [['James Watt', 'Improved steam engine', '1736–1819'], ['Richard Arkwright', 'Factory system in cotton spinning', '1732–1792'], ['George Stephenson', 'Railway pioneer', '1781–1848'], ['Ada Lovelace', 'Early insight into programmable machines', '1815–1852']],
    facts: ['The unit of power "watt" is named after James Watt.', 'London\'s population grew from about one million in 1800 to over six million by 1900.'],
    related: [['french-revolution', 'Parallel political upheaval'], ['great-depression', 'Industrial economies faced new kinds of crisis'], ['electromagnetism', 'Later electrification extended the revolution'], ['romanticism', 'A cultural reaction to industrial society']],
    questions: (id) => [
      q.mcq(id, 1, 'In which country did the Industrial Revolution begin?', ['Britain', 'France', 'Japan', 'Russia'], 0, 'Britain led in mechanised textiles and steam.'),
      q.mcq(id, 2, 'Which inventor is associated with the improved steam engine?', ['James Watt', 'Samuel Morse', 'Thomas Edison', 'Karl Benz'], 0, 'Watt\'s separate condenser improved efficiency.'),
      q.tf(id, 3, 'Living conditions improved immediately for all workers.', false, 'Early industrial life was often harsh before wages and conditions improved.', 2),
    ],
  }),
]
