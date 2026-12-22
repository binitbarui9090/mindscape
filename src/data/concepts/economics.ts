import { defineConcept as d, q } from '../helpers'

export const economics = [
  d({
    id: 'supply-and-demand', title: 'Supply and Demand', category: 'economics', subcategory: 'Markets', wiki: 'Supply and demand',
    intro: 'The basic model of how prices and quantities are set in markets by the interaction of buyers and sellers.',
    eli5: 'If lots of people want something and there is not much of it, the price goes up. If there is a lot of it and few want it, the price goes down.',
    understanding: [
      ['Two curves', 'The demand curve slopes downward: at higher prices people buy less. The supply curve slopes upward: at higher prices producers offer more. Where they cross is the equilibrium price and quantity.'],
      ['Shifts', 'A change in tastes, income or related prices shifts demand; a change in costs or technology shifts supply. A shift moves the equilibrium.'],
      ['Elasticity', 'How sharply quantity responds to price is called elasticity. Necessities such as insulin tend to be inelastic; luxury goods are more elastic.'],
    ],
    deepDive: [
      ['Assumptions', 'The simple model assumes competitive markets, many buyers and sellers and good information. Monopoly, externalities and imperfect information can lead to market failure.'],
      ['Price controls', 'Price ceilings below equilibrium can cause shortages; price floors above it can cause surpluses, though real-world effects depend on elasticities and enforcement.'],
    ],
    why: 'It is a core tool for understanding prices, wages, housing, energy and the effects of policies like taxes and subsidies.',
    history: [[1776, 'Adam Smith writes about the "invisible hand" of markets in The Wealth of Nations.'], [1838, 'Cournot formalises demand functions mathematically.'], [1890, 'Alfred Marshall publishes Principles of Economics with the supply-and-demand cross diagram.']],
    contributors: [['Adam Smith', 'Classical economist', '1723–1790'], ['Alfred Marshall', 'Popularised the supply-demand diagram', '1842–1924'], ['Antoine Augustin Cournot', 'Early mathematical economics', '1801–1877']],
    facts: ['The famous diagram has price on the vertical axis, a convention that comes from Marshall.', 'Surge pricing for rides is a modern application: higher demand and limited supply raise the price.'],
    related: [['inflation', 'General price changes'], ['comparative-advantage', 'Why trade makes both sides better off'], ['calculus', 'Marginal analysis'], ['utilitarianism', 'Welfare economics']],
    questions: (id) => [
      q.mcq(id, 1, 'If demand rises and supply stays fixed, what usually happens to price?', ['It rises', 'It falls', 'It stays the same', 'It becomes zero'], 0, 'More buyers chasing the same supply bids price up.'),
      q.tf(id, 2, 'The demand curve typically slopes downward.', true, 'At higher prices quantity demanded falls.'),
      q.mcq(id, 3, 'Where supply and demand curves cross is called…', ['Equilibrium', 'Inflation', 'Surplus', 'Monopoly'], 0, 'Price and quantity are balanced.'),
    ],
  }),
  d({
    id: 'inflation', title: 'Inflation', category: 'economics', subcategory: 'Finance', wiki: 'Inflation',
    intro: 'A sustained rise in the general level of prices, which reduces what each unit of money can buy.',
    eli5: 'When prices go up over time, the same coin buys less than before. A sweet that cost one coin last year might cost two coins now.',
    understanding: [
      ['Measuring it', 'Statistical agencies track the price of a basket of goods and services (for example the Consumer Price Index) and report its annual change.'],
      ['Causes', 'Demand-pull inflation comes from too much spending chasing limited goods; cost-push inflation from rising input costs; and expectations can make inflation self-reinforcing. Monetary expansion is a key long-run factor.'],
      ['Who gains and loses', 'Unexpected inflation hurts savers and people on fixed incomes while helping borrowers with fixed-rate debt.'],
    ],
    deepDive: [
      ['Central banks', 'Many central banks target low, stable inflation, often about 2%, using interest rates. Raising rates cools spending but can slow growth and raise unemployment.'],
      ['Hyperinflation', 'Extreme cases, such as Weimar Germany in 1923 and Zimbabwe in the 2000s, destroyed savings and often followed large money-financed deficits.'],
    ],
    why: 'It affects savings, wages, mortgages and political stability, and is a central concern of monetary policy.',
    history: [[1923, 'German hyperinflation peaks.'], [1970, 'Stagflation in the 1970s challenges prevailing theories.'], [1979, 'Paul Volcker\'s Federal Reserve raises rates sharply to break U.S. inflation.'], [2022, 'Inflation surges across many economies after the pandemic and energy shocks.']],
    contributors: [['Milton Friedman', 'Monetarist; "inflation is always and everywhere a monetary phenomenon"', '1912–2006'], ['John Maynard Keynes', 'Macroeconomics', '1883–1946'], ['Paul Volcker', 'Fed chair who curbed 1970s inflation', '1927–2019']],
    facts: ['At the peak of German hyperinflation prices doubled roughly every few days.', 'Mild deflation can be harmful too as it encourages delaying purchases.'],
    related: [['supply-and-demand', 'Price pressure arises from supply and demand imbalances'], ['great-depression', 'The opposite problem, falling prices and collapsing demand'], ['cognitive-bias', 'Money illusion'], ['comparative-advantage', 'Imports affect domestic prices']],
    questions: (id) => [
      q.mcq(id, 1, 'Inflation is a sustained rise in…', ['The general price level', 'A single product\'s price', 'Interest rates only', 'Wages only'], 0, 'It is broad, not limited to one good.'),
      q.tf(id, 2, 'Unexpected inflation can benefit people with fixed-rate debts.', true, 'The real value of what they owe falls.', 2),
      q.mcq(id, 3, 'Which tool do central banks mainly use to manage inflation?', ['Interest rates', 'Tariff schedules only', 'Printing maps', 'Price-fixing every item'], 0, 'Higher rates cool spending.'),
    ],
  }),
  d({
    id: 'comparative-advantage', title: 'Comparative Advantage', category: 'economics', subcategory: 'Theory', wiki: 'Comparative advantage',
    intro: 'The principle that countries and people gain from trade by specialising in what they give up least to produce, even when one is better at everything.',
    eli5: 'Even if you are the best at both cooking and cleaning, it can still make sense for you to cook while someone else cleans, if you are much better at cooking. Then there is more cooking and cleaning done in total.',
    understanding: [
      ['Opportunity cost', 'Comparative advantage depends on opportunity cost: what you give up to produce something. The one with lower opportunity cost has the comparative advantage.'],
      ['Gains from trade', 'If each party specialises where its opportunity cost is lower and trades, total output rises and both can end up better off.'],
      ['Different from absolute advantage', 'A country may be more productive at everything (absolute advantage) yet still gain from trading.'],
    ],
    deepDive: [
      ['Ricardo\'s example', 'David Ricardo (1817) used England and Portugal producing cloth and wine to show both gain even though Portugal was more efficient at both.'],
      ['Real-world complications', 'Adjustment costs, uneven distribution of gains and strategic concerns mean trade creates winners and losers within countries, motivating policies such as retraining and social insurance.'],
    ],
    why: 'It is the foundation of the economic case for trade and for the division of labour within an economy.',
    history: [[1776, 'Adam Smith argues for absolute advantage in The Wealth of Nations.'], [1817, 'David Ricardo presents comparative advantage.'], [1941, 'Stolper and Samuelson analyse who gains within a country from trade.']],
    contributors: [['David Ricardo', 'Developed the theory', '1772–1823'], ['Adam Smith', 'Earlier trade theory', '1723–1790'], ['Paul Samuelson', 'Modern trade theory', '1915–2009']],
    facts: ['Samuelson reportedly called it a theory that is both true and non-trivial.', 'A top lawyer who types faster than her assistant may still hire the assistant to type.'],
    related: [['supply-and-demand', 'Prices guide specialisation'], ['silk-road', 'Historic long-distance trade'], ['industrial-revolution', 'Specialisation grew with industry'], ['inflation', 'Trade affects price levels']],
    questions: (id) => [
      q.mcq(id, 1, 'Who formalised comparative advantage?', ['David Ricardo', 'Karl Marx', 'Milton Friedman', 'John Locke'], 0, 'In his 1817 Principles.'),
      q.tf(id, 2, 'A country that is better at producing everything cannot benefit from trade.', false, 'It can still gain by specialising where its opportunity cost is lowest.', 2),
      q.mcq(id, 3, 'Comparative advantage is based on…', ['Lower opportunity cost', 'Bigger population', 'More gold', 'Higher tariffs'], 0, 'What you give up matters.'),
    ],
  }),
  d({
    id: 'great-depression', title: 'The Great Depression', category: 'economics', subcategory: 'Economic history', wiki: 'Great Depression',
    intro: 'The severe worldwide economic downturn of the 1930s, which reshaped economic policy and politics.',
    eli5: 'About a hundred years ago, banks failed, factories closed and millions of people lost their jobs around the world. It lasted for years, and it taught governments to act differently in hard times.',
    understanding: [
      ['The crash', 'The U.S. stock market crashed in October 1929, but the Depression had deeper roots: bank failures, falling demand, tight monetary policy tied to the gold standard and trade barriers.'],
      ['Scale', 'U.S. unemployment reached about 25% in 1933 and output fell by around a third. Many countries were hit hard.'],
      ['Responses', 'In the U.S., the New Deal brought bank regulation, deposit insurance, public works and social security. Leaving the gold standard helped countries recover sooner.'],
    ],
    deepDive: [
      ['Competing explanations', 'Keynesians stress collapsing aggregate demand; monetarists, such as Friedman and Schwartz, blame the Federal Reserve for allowing the money supply to shrink; others stress the gold standard\'s role in transmitting the crisis globally.'],
      ['Political consequences', 'Economic misery contributed to political extremism in several countries, including Germany.'],
    ],
    why: 'Modern institutions such as deposit insurance, unemployment benefits and active central-bank crisis response were created or strengthened as a result.',
    history: [[1929, 'Stock market crash in October.'], [1933, 'Roosevelt takes office and launches the New Deal; U.S. unemployment peaks.'], [1936, 'Keynes publishes The General Theory.'], [1939, 'War spending ends the Depression in the U.S.']],
    contributors: [['John Maynard Keynes', 'Theory of aggregate demand', '1883–1946'], ['Franklin D. Roosevelt', 'U.S. president, New Deal', '1882–1945'], ['Milton Friedman and Anna Schwartz', 'Monetary history of the U.S.', '1912–2006 / 1915–2012'], ['Ben Bernanke', 'Scholar of the Depression and later Fed chair', 'b. 1953']],
    facts: ['Bernanke told Friedman in 2002, regarding the Fed\'s 1930s failures, "we won\'t do it again."', 'The FDIC was created in 1933.'],
    related: [['inflation', 'The opposite risk, deflation'], ['supply-and-demand', 'Demand collapsed'], ['cognitive-bias', 'Panic and herd behaviour'], ['industrial-revolution', 'Industrial economies became vulnerable to large cycles']],
    questions: (id) => [
      q.mcq(id, 1, 'In which year did the U.S. stock market crash that began the Depression?', ['1929', '1919', '1939', '1949'], 0, 'October 1929.'),
      q.tf(id, 2, 'Economists agree on one single cause of the Great Depression.', false, 'Multiple factors and several competing explanations are discussed.', 2),
      q.mcq(id, 3, 'Which program created deposit insurance in the U.S.?', ['The New Deal reforms', 'The Marshall Plan', 'The Louisiana Purchase', 'The G.I. Bill'], 0, 'The FDIC was established in 1933.', 2),
    ],
  }),
]
