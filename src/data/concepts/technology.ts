import { defineConcept as d, q } from '../helpers'

export const technology = [
  d({
    id: 'artificial-intelligence', title: 'Artificial Intelligence', category: 'technology', subcategory: 'Artificial intelligence', wiki: 'Artificial intelligence',
    intro: 'The field of building systems that perform tasks normally associated with human intelligence, such as perception, language, planning and learning.',
    eli5: 'AI is when computers are taught to do things that usually need a human brain, like recognising pictures, understanding speech or playing games. Often, they learn by looking at lots of examples.',
    understanding: [
      ['Narrow, not general', 'Today\'s systems excel at specific tasks. Artificial general intelligence, a system with human-level flexibility across tasks, remains a research goal and its feasibility and timeline are debated.'],
      ['Machine learning', 'Most modern AI learns patterns from data rather than following hand-written rules. Large language models, image classifiers and recommender systems are all examples.'],
      ['Limits', 'AI systems can be confidently wrong, reflect biases in their training data and be hard to interpret.'],
    ],
    deepDive: [
      ['Paradigms', 'Early AI was dominated by symbolic reasoning and expert systems. The 2010s brought a deep-learning boom enabled by large datasets, GPUs and better algorithms. Hybrid and neuro-symbolic approaches are active research areas.'],
      ['Alignment and governance', 'Researchers study how to make AI systems reliable, safe and aligned with human intentions, while policymakers debate regulation, transparency and accountability.'],
    ],
    why: 'AI is already embedded in search, medicine, translation and science, and it raises important questions about work, truth and fairness.',
    history: [[1950, 'Alan Turing proposes the imitation game (Turing test).'], [1956, 'The Dartmouth workshop names the field "artificial intelligence".'], [1997, 'Deep Blue defeats world chess champion Garry Kasparov.'], [2012, 'AlexNet wins ImageNet, igniting the deep-learning boom.'], [2017, 'The Transformer architecture is introduced.']],
    contributors: [['Alan Turing', 'Foundations of computing and the Turing test', '1912–1954'], ['John McCarthy', 'Coined "artificial intelligence"', '1927–2011'], ['Geoffrey Hinton', 'Pioneer of deep learning', 'b. 1947'], ['Yoshua Bengio and Yann LeCun', 'Deep-learning pioneers', 'b. 1964 / b. 1960']],
    facts: ['Hinton, Bengio and LeCun shared the 2018 ACM Turing Award for their work on deep learning; the award is named in honour of Alan Turing.', 'In 1966 Joseph Weizenbaum\'s ELIZA chatbot made some users feel understood despite using simple pattern matching.'],
    related: [['neural-networks', 'The dominant technique'], ['bayes-theorem', 'Probabilistic reasoning in AI'], ['transistor', 'Hardware foundation'], ['unconscious-mind', 'Compare machine and human cognition']],
    questions: (id) => [
      q.mcq(id, 1, 'Who proposed the imitation game in 1950?', ['Alan Turing', 'Claude Shannon', 'Ada Lovelace', 'John von Neumann'], 0, 'It later became known as the Turing test.'),
      q.tf(id, 2, 'Artificial general intelligence has already been achieved.', false, 'Current systems are narrow; whether and when AGI is achievable is debated.', 2),
      q.mcq(id, 3, 'Which 1997 event showed machines could beat top humans at chess?', ['Deep Blue beat Kasparov', 'AlphaGo beat Lee Sedol', 'Watson won Jeopardy', 'ELIZA passed the Turing test'], 0, 'IBM\'s Deep Blue defeated Garry Kasparov.', 2),
    ],
  }),
  d({
    id: 'neural-networks', title: 'Neural Networks', category: 'technology', subcategory: 'Artificial intelligence', wiki: 'Neural network (machine learning)',
    intro: 'Layered mathematical models, loosely inspired by the brain, that learn to map inputs to outputs by adjusting millions of numerical weights.',
    eli5: 'A neural network is like a big team of simple calculators passing numbers to each other. At first they guess badly, but each time they are told how wrong they were, they tweak their settings and get better.',
    understanding: [
      ['Layers of units', 'Each artificial neuron takes weighted inputs, sums them and applies a non-linear function. Stacking layers lets the network represent very complex functions.'],
      ['Learning', 'Training measures error with a loss function and uses backpropagation, which applies the chain rule of calculus, to compute how each weight should change. Gradient descent then updates the weights.'],
      ['Architectures', 'Convolutional networks suit images; recurrent networks and especially Transformers suit sequences such as text.'],
    ],
    deepDive: [
      ['Why deep?', 'Depth lets networks build hierarchical features: edges, then shapes, then objects. The universal approximation theorem says even one wide hidden layer can approximate many functions, but deep nets are often far more efficient.'],
      ['Generalisation', 'Networks can overfit by memorising training data. Regularisation, data augmentation and validation sets help. Why very large networks still generalise well is an active research question.'],
    ],
    why: 'They power modern speech recognition, translation, image analysis and generative models.',
    history: [[1958, 'Frank Rosenblatt builds the perceptron.'], [1986, 'Rumelhart, Hinton and Williams popularise backpropagation.'], [2012, 'AlexNet shows deep convolutional nets can dominate image recognition.'], [2017, 'The Transformer architecture ("Attention Is All You Need").']],
    contributors: [['Frank Rosenblatt', 'Perceptron', '1928–1971'], ['Geoffrey Hinton', 'Backpropagation and deep learning', 'b. 1947'], ['Yann LeCun', 'Convolutional networks', 'b. 1960']],
    facts: ['The 2024 Nobel Prize in Physics was awarded to John Hopfield and Geoffrey Hinton for foundational work enabling machine learning with artificial neural networks.', 'Training a large model can involve billions of weights.'],
    related: [['calculus', 'Backpropagation uses derivatives'], ['neuron', 'Biological inspiration'], ['artificial-intelligence', 'Their main application area'], ['bayes-theorem', 'A probabilistic view of learning']],
    questions: (id) => [
      q.mcq(id, 1, 'Which algorithm computes how to adjust weights in a neural network?', ['Backpropagation', 'Binary search', 'Quick sort', 'PageRank'], 0, 'Backpropagation applies the chain rule.'),
      q.tf(id, 2, 'Artificial neurons are exact copies of biological neurons.', false, 'They are loosely inspired but much simpler.'),
      q.mcq(id, 3, 'Which mathematical field underlies gradient descent?', ['Calculus', 'Topology', 'Set theory', 'Number theory'], 0, 'Gradients are derivatives.', 2),
    ],
  }),
  d({
    id: 'transistor', title: 'The Transistor', category: 'technology', subcategory: 'Computing', wiki: 'Transistor',
    intro: 'A tiny semiconductor switch and amplifier, the building block of every modern computer.',
    eli5: 'A transistor is a tiny electric switch with no moving parts. Put billions of them together on a chip and you get a computer or a phone.',
    understanding: [
      ['Switch and amplifier', 'A small voltage or current at one terminal controls a larger current between two others, so a transistor can act as an on/off switch for digital logic or as an amplifier.'],
      ['Semiconductors', 'Silicon can be doped with impurities to conduct in controlled ways. This quantum-mechanical property is what makes transistors possible.'],
      ['Scaling', 'Gordon Moore observed in 1965 that the number of components per chip was doubling regularly. The pace has slowed, but modern chips hold tens of billions of transistors.'],
    ],
    deepDive: [
      ['MOSFET', 'The metal–oxide–semiconductor field-effect transistor, now dominant, was invented at Bell Labs in 1959 by Mohamed Atalla and Dawon Kahng. It is the most manufactured device in history.'],
      ['Limits', 'As features reach a few nanometres, quantum tunnelling, heat and manufacturing costs limit scaling, driving 3D structures and new materials.'],
    ],
    why: 'Transistors enabled radios, computers, the internet, smartphones and AI hardware; they are arguably the foundation of the information age.',
    history: [[1947, 'Bardeen, Brattain and Shockley demonstrate the first transistor at Bell Labs.'], [1958, 'Jack Kilby builds the first integrated circuit.'], [1971, 'Intel releases the 4004 microprocessor with about 2,300 transistors.'], [2022, 'Chips with over 100 billion transistors appear.']],
    contributors: [['John Bardeen', 'Co-inventor', '1908–1991'], ['Walter Brattain', 'Co-inventor', '1902–1987'], ['William Shockley', 'Co-inventor', '1910–1989'], ['Jack Kilby', 'Integrated circuit', '1923–2005'], ['Gordon Moore', 'Moore\'s law', '1929–2023']],
    facts: ['The three Bell Labs inventors shared the 1956 Nobel Prize in Physics.', 'Intel\'s first microprocessor had about 2,300 transistors; today\'s largest chips have more than a hundred billion.'],
    related: [['quantum-mechanics', 'Semiconductor physics is quantum'], ['electromagnetism', 'Electric fields control the device'], ['internet', 'Built on transistor-based hardware'], ['artificial-intelligence', 'Depends on cheap computation']],
    questions: (id) => [
      q.mcq(id, 1, 'Where was the first transistor demonstrated in 1947?', ['Bell Labs', 'IBM', 'MIT', 'NASA'], 0, 'At Bell Telephone Laboratories.'),
      q.mcq(id, 2, 'What material is most commonly used for modern transistors?', ['Silicon', 'Copper', 'Gold', 'Carbon fibre'], 0, 'Doped silicon.'),
      q.tf(id, 3, 'A transistor can work as a switch with no moving parts.', true, 'This is why it replaced vacuum tubes and relays.'),
    ],
  }),
  d({
    id: 'internet', title: 'The Internet', category: 'technology', subcategory: 'Computing', wiki: 'Internet',
    intro: 'A global network of networks that connects billions of devices using shared protocols.',
    eli5: 'The internet is a giant web of computers all agreeing on the same rules for sending messages, so any of them can talk to any other.',
    understanding: [
      ['Packets', 'Data is split into small packets that travel independently across routers and are reassembled at the destination. This design makes the network flexible and resilient.'],
      ['Protocols', 'TCP/IP, introduced in the 1970s, provide a common language. DNS maps names to addresses and HTTP carries web pages.'],
      ['The web is not the internet', 'The World Wide Web, invented by Tim Berners-Lee in 1989–91 at CERN, is one service running over the internet, alongside email, streaming and many others.'],
    ],
    deepDive: [
      ['End-to-end design', 'The internet\'s core is intentionally simple, leaving intelligence at the edges. That openness enabled unplanned innovation, but also challenges for security and privacy.'],
      ['Governance', 'No one owns it. Standards come from bodies such as the IETF and W3C, and infrastructure is run by thousands of independent networks.'],
    ],
    why: 'It transformed communication, commerce, science and culture, and brings issues of access, misinformation and privacy.',
    history: [[1969, 'ARPANET sends its first message between UCLA and Stanford Research Institute.'], [1983, 'ARPANET adopts TCP/IP.'], [1991, 'The World Wide Web is made publicly available.'], [1998, 'Google is founded.']],
    contributors: [['Vint Cerf and Bob Kahn', 'Designed TCP/IP', 'b. 1943 / b. 1938'], ['Tim Berners-Lee', 'Invented the World Wide Web', 'b. 1955'], ['Paul Baran and Donald Davies', 'Packet switching', '1926–2011 / 1924–2000']],
    facts: ['The first ARPANET message was meant to be "LOGIN" but the system crashed after "LO".', 'The first website is still online as a historical copy at CERN.'],
    related: [['transistor', 'Hardware foundation'], ['printing-press', 'An earlier information revolution'], ['artificial-intelligence', 'Trained on internet-scale data'], ['prime-numbers', 'Encryption uses large primes']],
    questions: (id) => [
      q.mcq(id, 1, 'Who invented the World Wide Web?', ['Tim Berners-Lee', 'Vint Cerf', 'Bill Gates', 'Steve Jobs'], 0, 'At CERN, c. 1989.'),
      q.tf(id, 2, 'The web and the internet are the same thing.', false, 'The web is one application running on the internet.'),
      q.mcq(id, 3, 'What are the small chunks that data is split into when sent?', ['Packets', 'Bytes only', 'Cookies', 'Pixels'], 0, 'Packet switching.'),
    ],
  }),
]
