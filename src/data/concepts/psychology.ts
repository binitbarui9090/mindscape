import { defineConcept as d, q } from '../helpers'

export const psychology = [
  d({
    id: 'memory', title: 'Human Memory', category: 'psychology', subcategory: 'Memory', wiki: 'Memory',
    intro: 'The set of processes by which the brain encodes, stores and retrieves information, and why it feels reliable even when it is not.',
    eli5: 'Your memory is not a video camera. Each time you remember something, your brain rebuilds it a little, so memories can change, fade, or even include things that did not happen.',
    understanding: [
      ['Stages', 'Information is encoded, consolidated into more stable storage, and later retrieved. Failures can occur at each stage.'],
      ['Types', 'Short-term or working memory holds a handful of items for seconds. Long-term memory includes episodic memory (events), semantic memory (facts) and procedural memory (skills).'],
      ['Forgetting', 'Hermann Ebbinghaus measured a forgetting curve in the 1880s: without review, much new material is lost quickly, then more slowly.'],
    ],
    deepDive: [
      ['Reconstruction', 'Elizabeth Loftus showed that the wording of a question can change what witnesses report remembering. Memories are rebuilt at retrieval and are open to suggestion.'],
      ['What helps', 'Spaced repetition and retrieval practice (testing yourself) produce stronger long-term retention than re-reading. Sleep helps consolidation.'],
    ],
    why: 'Understanding memory helps people study effectively, makes legal systems treat eyewitness testimony with care, and guides care for conditions such as dementia.',
    history: [[1885, 'Ebbinghaus publishes his studies of memory and the forgetting curve.'], [1932, 'Frederic Bartlett shows memories are reconstructed in "The War of the Ghosts" studies.'], [1953, 'Patient H.M. loses the ability to form new memories after surgery, revealing the hippocampus\'s role.'], [1974, 'Loftus and Palmer demonstrate misleading-question effects.']],
    contributors: [['Hermann Ebbinghaus', 'Forgetting curve', '1850–1909'], ['Brenda Milner', 'Studied patient H.M.', '1918–2024'], ['Elizabeth Loftus', 'False-memory research', 'b. 1944'], ['Frederic Bartlett', 'Reconstructive memory', '1886–1969']],
    facts: ['Working memory is often cited as around 4 chunks, a revision of the older "7 ± 2" estimate.', 'Ebbinghaus used nonsense syllables like "ZOF" to avoid the effect of prior knowledge.'],
    related: [['neuron', 'Synaptic changes underlie memory'], ['cognitive-bias', 'Memory errors feed other biases'], ['unconscious-mind', 'Implicit memory acts without awareness'], ['printing-press', 'External storage reduced what people had to memorise']],
    questions: (id) => [
      q.mcq(id, 1, 'Who studied the forgetting curve using nonsense syllables?', ['Hermann Ebbinghaus', 'Sigmund Freud', 'B. F. Skinner', 'Carl Jung'], 0, 'Ebbinghaus pioneered the experimental study of memory.'),
      q.tf(id, 2, 'Memory works like a perfect recording of past events.', false, 'Memory is reconstructive and susceptible to distortion.'),
      q.mcq(id, 3, 'Which study technique is best supported by research?', ['Re-reading notes repeatedly', 'Retrieval practice with spacing', 'Highlighting only', 'Cramming overnight'], 1, 'Testing yourself over spaced intervals improves long-term retention.', 2),
    ],
  }),
  d({
    id: 'cognitive-bias', title: 'Cognitive Biases', category: 'psychology', subcategory: 'Cognitive', wiki: 'Cognitive bias',
    intro: 'Systematic patterns in judgment that deviate from strict logic or probability, often because the mind relies on mental shortcuts.',
    eli5: 'Your brain likes quick guesses to save energy. Most of the time they help, but sometimes they trick you, like thinking something is more common just because you can easily remember an example.',
    understanding: [
      ['Heuristics', 'Daniel Kahneman and Amos Tversky showed that people use heuristics such as availability (judging frequency by how easily examples come to mind) and anchoring (being swayed by an initial number).'],
      ['Two systems', 'Kahneman popularised the distinction between fast, intuitive "System 1" and slow, deliberate "System 2" thinking as a useful metaphor.'],
      ['Confirmation bias', 'People tend to seek and favour information that supports what they already believe.'],
    ],
    deepDive: [
      ['A replication note', 'Not every famous effect has held up. Some priming and ego-depletion results failed to replicate, which is why this field emphasises preregistration and large replication studies.'],
      ['Rationality debate', 'Gerd Gigerenzer argues that heuristics are often adaptive and "ecologically rational," not mere errors. The debate shows biases depend on context.'],
    ],
    why: 'Knowing common biases helps people design better decisions in medicine, finance, law and policy, and recognise them in themselves.',
    history: [[1972, 'Tversky and Kahneman begin their research on judgment under uncertainty.'], [1974, 'Science publishes "Judgment under Uncertainty: Heuristics and Biases."'], [2002, 'Kahneman receives the Nobel Memorial Prize in Economic Sciences.'], [2011, 'Thinking, Fast and Slow is published.']],
    contributors: [['Daniel Kahneman', 'Heuristics and biases', '1934–2024'], ['Amos Tversky', 'Heuristics and biases', '1937–1996'], ['Gerd Gigerenzer', 'Ecological rationality', 'b. 1947']],
    facts: ['Tversky died in 1996, so he could not share the Nobel Prize that recognised their joint work.', 'Anchoring effects have been found even when the anchor number is obviously random.'],
    related: [['bayes-theorem', 'A formal standard against which biases are compared'], ['memory', 'Memory distortions contribute to many biases'], ['inflation', 'Money illusion is a bias about nominal values'], ['great-depression', 'Herd behaviour and panic']],
    questions: (id) => [
      q.mcq(id, 1, 'Judging how common something is by how easily examples come to mind is the…', ['Availability heuristic', 'Anchoring effect', 'Halo effect', 'Sunk cost fallacy'], 0, 'Vivid examples make events seem more frequent.'),
      q.tf(id, 2, 'Confirmation bias is the tendency to favour information that supports existing beliefs.', true, 'It is among the most studied biases.'),
      q.mcq(id, 3, 'Who shared the 2002 Nobel Prize in Economics for this research programme?', ['Daniel Kahneman', 'Sigmund Freud', 'Paul Samuelson', 'B. F. Skinner'], 0, 'Kahneman received it for work done with Tversky.', 2),
    ],
  }),
  d({
    id: 'unconscious-mind', title: 'The Unconscious Mind', category: 'psychology', subcategory: 'Depth psychology', wiki: 'Unconscious mind',
    intro: 'The mental processes that shape thought and behaviour outside conscious awareness, from Freud\'s repressed desires to modern cognitive science.',
    eli5: 'Lots of what your mind does happens without you noticing, like recognising a friend\'s face or knowing how to ride a bike. Some thinkers believed hidden feelings steer us too.',
    understanding: [
      ['Freud', 'Sigmund Freud proposed that repressed wishes and memories influence behaviour, revealed in dreams, slips and symptoms. His method, psychoanalysis, shaped 20th-century culture, though many specific claims are now considered untestable or unsupported.'],
      ['Jung', 'Carl Jung split from Freud and proposed a "collective unconscious" containing shared archetypes. His ideas influenced literature and personality typing, but are not empirically established science.'],
      ['The cognitive unconscious', 'Modern research shows that much processing is automatic and implicit: perception, language parsing, habits and implicit memory work without awareness.'],
    ],
    deepDive: [
      ['Science vs. theory', 'Karl Popper criticised psychoanalysis as unfalsifiable. Empirical psychology kept the insight that conscious introspection is limited, but replaced Freud\'s framework with experimentally testable models.'],
      ['Implicit bias research', 'Reaction-time measures of implicit attitudes are widely used, but how well they predict behaviour at the individual level is debated.'],
    ],
    why: 'It is why self-knowledge is hard, why habits are powerful, and why psychology and the arts of the 20th century were so strongly shaped by the idea of hidden depths.',
    history: [[1899, 'Freud publishes The Interpretation of Dreams (dated 1900 on the title page).'], [1913, 'Jung and Freud part ways.'], [1977, 'Nisbett and Wilson show people often cannot accurately report the causes of their behaviour.'], [1998, 'The Implicit Association Test is introduced.']],
    contributors: [['Sigmund Freud', 'Founded psychoanalysis', '1856–1939'], ['Carl Jung', 'Analytical psychology', '1875–1961'], ['Karl Popper', 'Critique of falsifiability', '1902–1994']],
    facts: ['The word "unconscious" was used by philosophers and physicians before Freud popularised it.', 'Jung\'s ideas of introversion and extraversion entered everyday vocabulary.'],
    related: [['memory', 'Implicit memory operates outside awareness'], ['cognitive-bias', 'Many biases are automatic'], ['existentialism', 'Both explore self-deception'], ['stream-of-consciousness', 'A literary technique influenced by such ideas']],
    questions: (id) => [
      q.mcq(id, 1, 'Who proposed the "collective unconscious"?', ['Carl Jung', 'Sigmund Freud', 'William James', 'Ivan Pavlov'], 0, 'Jung used it to describe shared archetypal patterns.'),
      q.tf(id, 2, 'Modern cognitive science rejects the idea that much mental processing is unconscious.', false, 'It confirms that much processing is automatic and implicit, though not in Freud\'s specific form.', 2),
      q.mcq(id, 3, 'What was Karl Popper\'s main criticism of psychoanalysis?', ['It was unfalsifiable', 'It was too mathematical', 'It was too new', 'It ignored dreams'], 0, 'He argued it could explain any outcome, so no evidence could refute it.', 3),
    ],
  }),
  d({
    id: 'colour-perception', title: 'Colour Perception', category: 'psychology', subcategory: 'Perception', wiki: 'Color vision',
    intro: 'How the eye and brain turn wavelengths of light into the experience of colour, and why that experience is partly constructed.',
    eli5: 'Colours are not really "out there" in the world. Light comes in different wavelengths, your eyes have special sensors for them, and your brain builds the feeling of red or blue.',
    understanding: [
      ['Three cone types', 'Humans with typical colour vision have three types of cone cells most sensitive to short (blue), medium (green) and long (red-ish) wavelengths. The brain compares their responses.'],
      ['Opponent processing', 'Later stages compare cone signals as red-versus-green and blue-versus-yellow, which explains afterimages and why we do not see "reddish green".'],
      ['Context matters', 'The same surface can look different in different surroundings. Simultaneous contrast makes colours appear to shift next to their complements.'],
    ],
    deepDive: [
      ['Colour constancy', 'The brain discounts the colour of the illumination so a banana looks yellow in sunlight and in indoor light. The 2015 "dress" image divided viewers because its lighting was ambiguous.'],
      ['Variation', 'About 8% of men and 0.5% of women of Northern European descent have some form of red–green colour vision deficiency. Some women are tetrachromats with a fourth cone type, though practical effects are debated.'],
    ],
    why: 'Colour perception informs design, accessibility, painting, safety signalling and our understanding of how the brain builds experience.',
    history: [[1666, 'Newton splits white light with a prism.'], [1802, 'Thomas Young proposes three kinds of receptors.'], [1839, 'Michel Eugène Chevreul describes simultaneous contrast.'], [1878, 'Ewald Hering proposes opponent-process theory.']],
    contributors: [['Thomas Young', 'Trichromatic theory', '1773–1829'], ['Ewald Hering', 'Opponent-process theory', '1834–1918'], ['Michel Eugène Chevreul', 'Simultaneous contrast', '1786–1889'], ['Hermann von Helmholtz', 'Developed trichromacy', '1821–1894']],
    facts: ['Chevreul\'s work on colour contrast influenced Impressionist and post-Impressionist painters.', 'Mantis shrimp have up to 12–16 types of photoreceptor, though they do not necessarily discriminate colour better than humans.'],
    related: [['van-gogh', 'Used contrasting colours deliberately'], ['post-impressionism', 'Artists explored colour theory'], ['impressionism', 'Painted effects of light and colour'], ['neuron', 'Cone and retinal cells are neurons']],
    questions: (id) => [
      q.mcq(id, 1, 'How many types of cone cells do people with typical colour vision have?', ['1', '2', '3', '5'], 2, 'Three cone types, sensitive to different wavelength ranges.'),
      q.tf(id, 2, 'The same colour always looks identical regardless of surroundings.', false, 'Context effects such as simultaneous contrast change how colours look.'),
      q.mcq(id, 3, 'Opponent-process theory was proposed by…', ['Ewald Hering', 'Isaac Newton', 'Albert Einstein', 'Vincent van Gogh'], 0, 'Hering proposed opposing red–green and blue–yellow channels.', 2),
    ],
  }),
]
