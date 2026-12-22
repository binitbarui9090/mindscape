import { defineConcept as d, q } from '../helpers'

export const mathematics = [
  d({
    id: 'calculus', title: 'Calculus', category: 'mathematics', subcategory: 'Calculus',
    intro: 'The mathematics of change and accumulation: how fast things change right now, and how small pieces add up to a whole.',
    eli5: 'Calculus has two big tricks. One tells you how fast something is changing at an exact moment, like your speed at a single instant. The other adds up lots of tiny pieces to find the total, like the area of a curvy shape.',
    understanding: [
      ['Derivatives', 'The derivative of a function measures its instantaneous rate of change, geometrically the slope of the tangent line. Velocity is the derivative of position; acceleration is the derivative of velocity.'],
      ['Integrals', 'The integral adds up infinitely many infinitesimal contributions. It gives areas, volumes, total distance travelled and accumulated quantities.'],
      ['The fundamental theorem', 'Differentiation and integration are inverse operations. This link lets us compute areas by finding antiderivatives rather than summing by hand.'],
    ],
    deepDive: [
      ['Limits', 'Modern calculus rests on limits, made rigorous in the 19th century by Cauchy and Weierstrass. Before that, infinitesimals were used with great success but without a firm logical foundation.'],
      ['Beyond one variable', 'Multivariable calculus, differential equations and the calculus of variations extend these ideas to describe fluids, fields, optimisation and the laws of physics.'],
    ],
    why: 'Calculus is the working language of physics, engineering, economics and machine learning, where training a model means following derivatives downhill.',
    history: [[-250, 'Archimedes uses the method of exhaustion to find areas and volumes.'], [1665, 'Newton develops his method of fluxions.'], [1675, 'Leibniz develops his differential and integral notation.'], [1821, 'Cauchy puts calculus on a more rigorous footing using limits.']],
    contributors: [['Isaac Newton', 'Fluxions and the laws of motion', '1643–1727'], ['Gottfried Wilhelm Leibniz', 'Notation still in use today', '1646–1716'], ['Augustin-Louis Cauchy', 'Rigorous limits', '1789–1857'], ['Archimedes', 'Early integration methods', 'c. 287–212 BC']],
    facts: ['Newton and Leibniz developed calculus independently, and a bitter priority dispute followed.', 'The integral sign ∫ is an elongated S, for the Latin summa.'],
    related: [['prime-numbers', 'Analytic number theory uses calculus to study primes'], ['neural-networks', 'Training uses gradients, which are derivatives'], ['general-relativity', 'Written in the language of differential geometry'], ['supply-and-demand', 'Marginal analysis in economics is derivative thinking']],
    questions: (id) => [
      q.mcq(id, 1, 'What does the derivative of position with respect to time give?', ['Acceleration', 'Velocity', 'Distance travelled', 'Mass'], 1, 'Velocity is the rate of change of position.'),
      q.tf(id, 2, 'Integration and differentiation are essentially inverse operations.', true, 'This is the fundamental theorem of calculus.'),
      q.mcq(id, 3, 'Which two thinkers independently developed calculus in the 17th century?', ['Newton and Leibniz', 'Euclid and Archimedes', 'Gauss and Euler', 'Pascal and Fermat'], 0, 'Both did so in the second half of the 1600s.'),
    ],
  }),
  d({
    id: 'prime-numbers', title: 'Prime Numbers', category: 'mathematics', subcategory: 'Number theory', wiki: 'Prime number',
    intro: 'Whole numbers greater than 1 that have no divisors except 1 and themselves; the atoms of arithmetic.',
    eli5: 'A prime number is a number that can only be shared out evenly in one way: all in one pile, or one each. 2, 3, 5, 7 and 11 are primes. Every other whole number is built by multiplying primes together.',
    understanding: [
      ['Fundamental theorem of arithmetic', 'Every integer greater than 1 factors into primes in exactly one way, apart from the order. That makes primes the multiplicative building blocks of the integers.'],
      ['Infinitely many', 'Euclid proved around 300 BC that there is no largest prime: assume a finite list, multiply them all and add 1, and the result must have a prime factor outside the list.'],
      ['Patterns and randomness', 'Primes thin out as numbers grow, roughly one in ln(n) numbers near n is prime, yet their exact positions look irregular.'],
    ],
    deepDive: [
      ['Riemann hypothesis', 'The Riemann hypothesis is an unproven statement about the zeros of the zeta function that would pin down how regularly primes are distributed. It is one of the Clay Millennium Prize problems.'],
      ['Open questions', 'Whether there are infinitely many twin primes (such as 11 and 13) and whether every even number above 2 is a sum of two primes (Goldbach\'s conjecture) are unsolved.'],
    ],
    why: 'The difficulty of factoring very large numbers into primes secures much of modern online communication through public-key cryptography such as RSA.',
    history: [[-300, 'Euclid proves that there are infinitely many primes in his Elements.'], [1859, 'Riemann links primes to the zeta function.'], [1896, 'The prime number theorem is proved independently by Hadamard and de la Vallée Poussin.'], [1977, 'RSA cryptosystem introduced.']],
    contributors: [['Euclid', 'Infinitude of primes', 'fl. c. 300 BC'], ['Bernhard Riemann', 'Zeta function and primes', '1826–1866'], ['Carl Friedrich Gauss', 'Prime-counting conjecture', '1777–1855'], ['Ron Rivest, Adi Shamir, Leonard Adleman', 'RSA cryptosystem', '1977']],
    facts: ['2 is the only even prime.', 'The largest known primes are Mersenne primes found by distributed computing projects, with tens of millions of digits.', 'Some cicada species have life cycles of 13 or 17 years, which are primes.'],
    related: [['calculus', 'Used to estimate how primes are distributed'], ['bayes-theorem', 'Probabilistic models of prime density'], ['internet', 'Cryptography based on primes secures web traffic']],
    questions: (id) => [
      q.tf(id, 1, '1 is a prime number.', false, 'By convention primes must have exactly two distinct divisors; 1 has only one.'),
      q.mcq(id, 2, 'Which is the only even prime number?', ['0', '2', '4', '6'], 1, 'Every other even number is divisible by 2.'),
      q.mcq(id, 3, 'Who proved that there are infinitely many primes?', ['Euclid', 'Euler', 'Fermat', 'Turing'], 0, 'The proof appears in Euclid\'s Elements.'),
      q.tf(id, 4, 'The Riemann hypothesis has been proved.', false, 'It remains one of the great unsolved problems.', 2),
    ],
  }),
  d({
    id: 'bayes-theorem', title: "Bayes' Theorem", category: 'mathematics', subcategory: 'Statistics', wiki: "Bayes' theorem",
    intro: 'A rule for updating how strongly you believe something when you see new evidence.',
    eli5: 'You start with a guess about how likely something is. When you learn something new, you adjust your guess. Bayes\' rule tells you exactly how much to adjust, based on how surprising the new clue would be if your guess were right or wrong.',
    understanding: [
      ['The formula', 'P(A|B) = P(B|A) × P(A) / P(B). The probability of a hypothesis given evidence depends on how likely the evidence is under the hypothesis, and on how plausible the hypothesis was beforehand (the prior).'],
      ['Base-rate neglect', 'People often ignore priors. If a disease affects 1 in 1,000 people and a test has a 5% false-positive rate, most positive results come from healthy people.'],
      ['Repeated updating', 'Today\'s posterior becomes tomorrow\'s prior, so beliefs can be refined step by step as evidence arrives.'],
    ],
    deepDive: [
      ['Bayesian vs frequentist', 'Bayesian statistics treats probability as degree of belief and gives distributions over unknown parameters. Frequentist statistics treats probability as long-run frequency. Both are used widely and each has strengths.'],
      ['Applications', 'Spam filters, medical diagnosis, search-and-rescue planning, A/B testing and many machine-learning methods use Bayesian inference.'],
    ],
    why: 'It is the clearest formal model of learning from evidence, and understanding it protects against common errors in reasoning about medical tests, forensic evidence and risk.',
    history: [[1763, 'Thomas Bayes\'s essay is published posthumously by Richard Price.'], [1774, 'Laplace independently develops and applies the rule.'], [1950, 'Bayesian methods revive in statistics.'], [1990, 'Computational methods (MCMC) make complex Bayesian models practical.']],
    contributors: [['Thomas Bayes', 'Original theorem', 'c. 1701–1761'], ['Richard Price', 'Edited and published Bayes\'s essay', '1723–1791'], ['Pierre-Simon Laplace', 'Developed and popularised the method', '1749–1827']],
    facts: ['Bayes\'s work was published only after his death.', 'Bayesian search methods helped locate a lost U.S. submarine in 1968 and the wreck of Air France Flight 447.'],
    related: [['cognitive-bias', 'Base-rate neglect is a classic bias'], ['neural-networks', 'Probabilistic machine learning'], ['artificial-intelligence', 'Bayesian methods are a pillar of AI'], ['prime-numbers', 'Probability helps model primes']],
    questions: (id) => [
      q.mcq(id, 1, 'In Bayes\' theorem, what is the "prior"?', ['The probability of a hypothesis before seeing new evidence', 'The final answer', 'The sample size', 'The evidence itself'], 0, 'It is your initial degree of belief, which evidence then updates.'),
      q.tf(id, 2, 'A positive result on an accurate test always means you very likely have the condition.', false, 'If the condition is rare, many positives are false positives.', 2),
      q.mcq(id, 3, 'Who published Bayes\'s essay after his death?', ['Richard Price', 'Isaac Newton', 'Karl Pearson', 'Ronald Fisher'], 0, 'Price edited it and sent it to the Royal Society in 1763.', 2),
    ],
  }),
  d({
    id: 'euclidean-geometry', title: 'Euclidean Geometry', category: 'mathematics', subcategory: 'Geometry', wiki: 'Euclidean geometry',
    intro: 'The geometry of flat space, built from a handful of simple postulates into a vast structure of proven results.',
    eli5: 'Euclid showed that if you start with a few obvious facts about points and lines, you can prove many surprising things, like why the angles of any triangle always add up to a straight line.',
    understanding: [
      ['Axioms and proof', 'Euclid\'s Elements (c. 300 BC) begins with definitions, common notions and five postulates, then proves hundreds of propositions from them step by step. It became the model for mathematical reasoning.'],
      ['Famous results', 'The angles in a triangle sum to 180°, and the Pythagorean theorem states a² + b² = c² for right triangles.'],
      ['The parallel postulate', 'The fifth postulate (given a line and a point outside it, exactly one parallel line passes through the point) seemed less obvious than the others, and mathematicians tried for centuries to derive it.'],
    ],
    deepDive: [
      ['Non-Euclidean geometry', 'In the 19th century Gauss, Bolyai and Lobachevsky showed consistent geometries where the parallel postulate fails, such as hyperbolic geometry. Spherical geometry, where lines are great circles, is another example.'],
      ['Physical space', 'Which geometry describes the real universe is an empirical question. General relativity uses curved geometry, though space is very nearly Euclidean at everyday scales.'],
    ],
    why: 'It trained generations in logical proof and underpins engineering, architecture, computer graphics and navigation.',
    history: [[-300, 'Euclid writes the Elements.'], [1637, 'Descartes links geometry and algebra with coordinates.'], [1829, 'Lobachevsky publishes hyperbolic geometry.'], [1854, 'Riemann introduces curved spaces of any dimension.']],
    contributors: [['Euclid', 'Author of the Elements', 'fl. c. 300 BC'], ['René Descartes', 'Coordinate geometry', '1596–1650'], ['Nikolai Lobachevsky', 'Hyperbolic geometry', '1792–1856']],
    facts: ['The Elements is among the most printed and studied books in history after the Bible.', 'On a sphere, the angles of a triangle add up to more than 180°.'],
    related: [['general-relativity', 'Uses curved non-Euclidean geometry'], ['spacetime', 'Geometry of events'], ['renaissance-perspective', 'Artists applied geometry to painting'], ['calculus', 'Analytic geometry paved the way for calculus']],
    questions: (id) => [
      q.mcq(id, 1, 'Which book systematised geometry c. 300 BC?', ['The Elements', 'The Republic', 'Principia', 'The Almagest'], 0, 'Euclid\'s Elements.'),
      q.tf(id, 2, 'On a flat plane, the angles of a triangle sum to 180°.', true, 'This is a theorem of Euclidean geometry.'),
      q.tf(id, 3, 'Non-Euclidean geometries are logically inconsistent.', false, 'They are consistent; relative consistency can be shown from Euclidean models.', 2),
    ],
  }),
]
