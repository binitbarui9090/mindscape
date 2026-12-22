import { defineConcept as d, q } from '../helpers'

export const biology = [
  d({
    id: 'evolution', title: 'Evolution by Natural Selection', category: 'biology', subcategory: 'Evolution', wiki: 'Evolution',
    intro: 'The process by which populations change over generations because heritable traits that help survival and reproduction become more common.',
    eli5: 'Animals and plants are all a bit different from their parents. The ones whose differences help them live and have babies pass those helpful differences on, so over a very long time, living things change.',
    understanding: [
      ['Variation, inheritance, selection', 'Individuals in a population vary, some of that variation is heritable, and more offspring are produced than can survive. Traits that improve survival and reproduction spread.'],
      ['Evidence', 'Fossils, comparative anatomy, DNA similarity, observed changes such as antibiotic resistance and geographic distribution all support descent with modification from common ancestors.'],
      ['Not goal-directed', 'Evolution has no foresight. Selection acts on whatever variation exists now; it does not "try" to produce complexity or progress.'],
    ],
    deepDive: [
      ['The modern synthesis', 'In the 20th century Darwin\'s theory was combined with Mendelian genetics, giving a mathematical account of how allele frequencies change through selection, mutation, drift and gene flow.'],
      ['Other forces', 'Genetic drift (chance changes in small populations), gene flow and horizontal gene transfer also shape evolution, and non-adaptive changes are common.'],
    ],
    why: 'Evolution unifies biology, explains drug and pesticide resistance, guides vaccine design, and shows the relatedness of all life on Earth.',
    history: [[1809, 'Lamarck proposes an early theory of species change.'], [1859, 'Darwin publishes On the Origin of Species.'], [1866, 'Mendel publishes his work on inheritance in peas.'], [1953, 'Watson and Crick describe the structure of DNA.'], [1968, 'Motoo Kimura proposes the neutral theory, emphasising drift in molecular evolution.']],
    contributors: [['Charles Darwin', 'Natural selection', '1809–1882'], ['Alfred Russel Wallace', 'Co-discovered natural selection', '1823–1913'], ['Gregor Mendel', 'Laws of inheritance', '1822–1884'], ['Ronald Fisher', 'Modern synthesis', '1890–1962']],
    facts: ['Darwin and Wallace presented their ideas jointly to the Linnean Society in 1858.', 'Humans and chimpanzees share about 98–99% of their DNA sequence in aligned regions.'],
    related: [['dna', 'The molecule that carries heritable variation'], ['neuron', 'Nervous systems are products of evolution'], ['cognitive-bias', 'Many biases may be evolved shortcuts'], ['photosynthesis', 'An ancient evolved process that reshaped the planet']],
    questions: (id) => [
      q.mcq(id, 1, 'Who published On the Origin of Species in 1859?', ['Charles Darwin', 'Gregor Mendel', 'Louis Pasteur', 'Carl Linnaeus'], 0, 'Darwin\'s book laid out natural selection.'),
      q.tf(id, 2, 'Evolution is a process with a goal of producing ever more complex organisms.', false, 'Selection is not goal-directed; it favours whatever works in the current environment.', 2),
      q.mcq(id, 3, 'Which is an example of evolution observed today?', ['Bacteria becoming antibiotic resistant', 'A giraffe stretching its neck and passing it on', 'Mountains rising', 'A volcano erupting'], 0, 'Resistance spreads because resistant bacteria survive treatment and reproduce.'),
    ],
  }),
  d({
    id: 'dna', title: 'DNA', category: 'biology', subcategory: 'Genetics', wiki: 'DNA',
    intro: 'The molecule that stores the genetic instructions for building and running living things.',
    eli5: 'DNA is like a very long recipe book inside almost every cell of your body. It has instructions for building you, written with just four letters.',
    understanding: [
      ['Structure', 'DNA is a double helix of two strands, each a chain of nucleotides with the bases A, T, G and C. A pairs with T and G pairs with C, so each strand can serve as a template to rebuild the other.'],
      ['Genes to proteins', 'A gene is a stretch of DNA that is transcribed into RNA, and many are translated into proteins. Proteins do most of the work in cells.'],
      ['Copying', 'Before a cell divides, its DNA is replicated. Occasional copying errors are mutations, the raw material for evolution.'],
    ],
    deepDive: [
      ['Regulation', 'Only a small part of the human genome, about 1–2%, codes for proteins. Much of the rest includes regulatory regions that control when and where genes switch on.'],
      ['Epigenetics', 'Chemical marks on DNA and its packaging proteins can alter gene activity without changing the sequence, and some of these marks respond to environment.'],
    ],
    why: 'Knowledge of DNA enables genetic testing, forensics, ancestry research, gene therapy and tools such as CRISPR that edit genomes.',
    history: [[1869, 'Friedrich Miescher isolates "nuclein" from cells.'], [1944, 'Avery, MacLeod and McCarty show DNA carries hereditary information.'], [1953, 'Watson and Crick propose the double-helix structure, building on X-ray data from Rosalind Franklin and Maurice Wilkins.'], [2003, 'The Human Genome Project completes its first reference sequence.']],
    contributors: [['Rosalind Franklin', 'X-ray diffraction images of DNA', '1920–1958'], ['James Watson', 'Co-proposed the double helix', 'b. 1928'], ['Francis Crick', 'Co-proposed the double helix', '1916–2004'], ['Maurice Wilkins', 'X-ray diffraction work', '1916–2004']],
    facts: ['If unwound, the DNA in one human cell would be about two metres long.', 'Humans share a majority of their genes with fruit flies and even yeast, in similar forms.'],
    related: [['evolution', 'Mutation and inheritance drive evolutionary change'], ['neuron', 'Genes shape how brains develop'], ['photosynthesis', 'Genes encode the machinery of photosynthesis'], ['bayes-theorem', 'Used in forensic DNA evidence']],
    questions: (id) => [
      q.mcq(id, 1, 'Which base pairs with adenine (A) in DNA?', ['Thymine (T)', 'Guanine (G)', 'Cytosine (C)', 'Uracil (U)'], 0, 'A pairs with T; G pairs with C. Uracil replaces thymine in RNA.'),
      q.tf(id, 2, 'Most of the human genome codes directly for proteins.', false, 'Only about 1–2% does.', 2),
      q.mcq(id, 3, 'The DNA double helix was proposed in…', ['1859', '1903', '1953', '1997'], 2, 'Watson and Crick, 1953.'),
    ],
  }),
  d({
    id: 'neuron', title: 'The Neuron', category: 'biology', subcategory: 'Neuroscience', wiki: 'Neuron',
    intro: 'The specialised cell that carries information through the nervous system by electrical and chemical signals.',
    eli5: 'Neurons are tiny messenger cells in your brain and body. They pass little electric sparks to each other, and billions of them working together let you think, move and remember.',
    understanding: [
      ['Anatomy', 'A typical neuron has dendrites that receive input, a cell body, and an axon that carries output. The axon ends at synapses where it meets other cells.'],
      ['Action potential', 'When a neuron\'s membrane voltage crosses a threshold, a brief all-or-none electrical spike travels down the axon.'],
      ['Synapses', 'At most synapses the signal crosses a tiny gap as chemical neurotransmitters. Receiving cells add up excitatory and inhibitory inputs to decide whether to fire.'],
    ],
    deepDive: [
      ['Plasticity', 'Synapses strengthen or weaken with use, a process thought to underlie learning and memory. "Cells that fire together wire together" is a popular summary of Hebbian plasticity, though real mechanisms are richer.'],
      ['Scale', 'The human brain has roughly 86 billion neurons and a comparable number of non-neuronal cells, connected by trillions of synapses.'],
    ],
    why: 'Understanding neurons underpins neurology, psychiatry, drug development and brain-inspired artificial intelligence.',
    history: [[1873, 'Camillo Golgi develops a staining method that reveals whole neurons.'], [1888, 'Santiago Ramón y Cajal argues the nervous system is made of separate cells.'], [1952, 'Hodgkin and Huxley model the action potential.'], [1971, 'Place cells are discovered in the hippocampus.']],
    contributors: [['Santiago Ramón y Cajal', 'Neuron doctrine', '1852–1934'], ['Camillo Golgi', 'Staining method', '1843–1926'], ['Alan Hodgkin and Andrew Huxley', 'Action-potential model', '1914–1998 / 1917–2012']],
    facts: ['Cajal and Golgi shared the 1906 Nobel Prize in Physiology or Medicine but disagreed about whether neurons are separate cells.', 'Signals in the fastest myelinated axons travel at over 100 metres per second.'],
    related: [['neural-networks', 'Artificial neurons are loosely inspired by biological ones'], ['memory', 'Synaptic changes help store memories'], ['evolution', 'Nervous systems evolved over hundreds of millions of years'], ['colour-perception', 'Specialised neurons in the retina detect colour']],
    questions: (id) => [
      q.mcq(id, 1, 'Which part of a neuron carries signals away from the cell body?', ['Axon', 'Dendrite', 'Nucleus', 'Ribosome'], 0, 'Dendrites receive input; axons send output.'),
      q.tf(id, 2, 'An action potential is stronger when the stimulus is stronger.', false, 'It is all-or-none; stimulus strength is encoded by firing rate.', 3),
      q.mcq(id, 3, 'Roughly how many neurons are in the human brain?', ['86 million', '860 million', '86 billion', '86 trillion'], 2, 'Estimates are about 86 billion.', 2),
    ],
  }),
  d({
    id: 'photosynthesis', title: 'Photosynthesis', category: 'biology', subcategory: 'Cells', wiki: 'Photosynthesis',
    intro: 'How plants, algae and some bacteria use sunlight to turn water and carbon dioxide into sugar and oxygen.',
    eli5: 'Plants eat sunlight. They take in air and water, use light to turn them into food, and breathe out the oxygen that we need.',
    understanding: [
      ['The overall reaction', 'In simple terms, 6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂. Light energy is stored as chemical energy in sugars.'],
      ['Two stages', 'In the light-dependent reactions, chlorophyll captures light, water is split and ATP and NADPH are made. In the Calvin cycle, those energy carriers fix CO₂ into sugars.'],
      ['Where it happens', 'In plants and algae, photosynthesis takes place in chloroplasts, organelles that are thought to descend from ancient cyanobacteria.'],
    ],
    deepDive: [
      ['Endosymbiosis', 'Chloroplasts have their own DNA and divide like bacteria. Lynn Margulis championed the theory that they originated as free-living cyanobacteria engulfed by early eukaryotic cells.'],
      ['Great Oxidation Event', 'Around 2.4 billion years ago, oxygen produced by cyanobacteria began to accumulate in the atmosphere, transforming the planet\'s chemistry and driving mass extinctions of oxygen-intolerant life.'],
    ],
    why: 'Photosynthesis supplies the oxygen we breathe and the energy at the base of nearly all food chains, and it shapes the carbon cycle and climate.',
    history: [[1771, 'Joseph Priestley shows plants can restore air "injured" by a burning candle.'], [1779, 'Jan Ingenhousz shows that light is needed.'], [1845, 'Julius von Mayer proposes plants convert light energy to chemical energy.'], [1950, 'Melvin Calvin and colleagues map the carbon-fixation cycle.']],
    contributors: [['Jan Ingenhousz', 'Demonstrated role of light', '1730–1799'], ['Melvin Calvin', 'Calvin cycle', '1911–1997'], ['Lynn Margulis', 'Endosymbiotic theory', '1938–2011']],
    facts: ['Much of Earth\'s oxygen is produced by marine phytoplankton, not only by forests.', 'Chlorophyll absorbs red and blue light most strongly and reflects green, which is why leaves look green.'],
    related: [['evolution', 'Photosynthesis evolved early in life\'s history'], ['water-cycle', 'Plants move water from soil to air'], ['amazon-rainforest', 'A massive photosynthetic ecosystem'], ['exoplanets', 'Oxygen is studied as a possible biosignature']],
    questions: (id) => [
      q.mcq(id, 1, 'Which gas do plants release as a product of photosynthesis?', ['Oxygen', 'Nitrogen', 'Methane', 'Hydrogen'], 0, 'Oxygen comes from splitting water.'),
      q.mcq(id, 2, 'Where does photosynthesis occur in plant cells?', ['Chloroplasts', 'Mitochondria', 'Nucleus', 'Ribosomes'], 0, 'Chloroplasts contain chlorophyll.'),
      q.tf(id, 3, 'Chlorophyll appears green because it absorbs green light most.', false, 'It reflects green light and absorbs red and blue more strongly.', 2),
    ],
  }),
]
