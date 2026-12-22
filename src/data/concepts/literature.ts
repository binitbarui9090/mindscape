import { defineConcept as d, q } from '../helpers'

export const literature = [
  d({
    id: 'shakespeare', title: 'William Shakespeare', category: 'literature', subcategory: 'Authors', wiki: 'William Shakespeare',
    intro: 'The English playwright and poet whose plays and sonnets are among the most performed and quoted works in the world.',
    eli5: 'Shakespeare lived about 400 years ago and wrote plays about kings, lovers, ghosts and fairies. His stories and phrases are still used today.',
    understanding: [
      ['Works', 'He is credited with about 37 plays and 154 sonnets, including Hamlet, Macbeth, Romeo and Juliet, A Midsummer Night\'s Dream and Othello.'],
      ['Theatre', 'He was an actor and shareholder in the Lord Chamberlain\'s Men (later the King\'s Men), which performed at the Globe Theatre from 1599.'],
      ['Language', 'He is credited with first recorded uses of many words and phrases, though some counts are exaggerated since he drew on common speech.'],
    ],
    deepDive: [
      ['The First Folio', 'Half his plays might have been lost if not for the First Folio (1623), compiled by his colleagues Heminges and Condell seven years after his death.'],
      ['Authorship', 'Scholars overwhelmingly attribute the works to the man from Stratford-upon-Avon; alternative theories lack documentary support.'],
    ],
    why: 'His exploration of ambition, jealousy, love and power, in extraordinary language, has influenced theatre, film and the English language itself.',
    history: [[1564, 'Born in Stratford-upon-Avon.'], [1599, 'The Globe Theatre opens.'], [1603, 'King James I becomes patron of Shakespeare\'s company, now the King\'s Men.'], [1616, 'Dies at Stratford.'], [1623, 'First Folio published.']],
    contributors: [['John Heminges and Henry Condell', 'Editors of the First Folio', 'd. 1630 / d. 1627'], ['Richard Burbage', 'Leading actor of his company', 'c. 1568–1619'], ['Christopher Marlowe', 'Contemporary playwright', '1564–1593']],
    facts: ['The surviving record of his life is thin: baptism, marriage, property and legal documents, and his will.', 'Hamlet is among the longest plays he wrote.'],
    related: [['printing-press', 'Print preserved his plays'], ['romanticism', 'Later Romantic writers revered him'], ['odyssey', 'Classical sources inspired Renaissance drama'], ['stream-of-consciousness', 'His soliloquies anticipate interior monologue']],
    questions: (id) => [
      q.mcq(id, 1, 'Which theatre was associated with Shakespeare\'s company from 1599?', ['The Globe', 'The Old Vic', 'The Colosseum', 'Drury Lane'], 0, 'Built on the south bank of the Thames.'),
      q.mcq(id, 2, 'In which year was the First Folio published?', ['1623', '1564', '1700', '1599'], 0, 'Seven years after his death.', 2),
      q.tf(id, 3, 'Shakespeare wrote exactly 154 sonnets.', true, 'The 1609 Quarto published 154.', 2),
    ],
  }),
  d({
    id: 'odyssey', title: 'The Odyssey', category: 'literature', subcategory: 'Epics', wiki: 'Odyssey',
    intro: 'Homer\'s epic poem about Odysseus\'s ten-year journey home after the Trojan War, and a foundation of Western storytelling.',
    eli5: 'After a big war, a clever king named Odysseus tries to sail home, but monsters, storms and gods get in his way. It takes him ten years, and his family waits for him.',
    understanding: [
      ['The story', 'Odysseus faces the Cyclops Polyphemus, the Sirens, Scylla and Charybdis and the enchantress Circe before returning to Ithaca, where his wife Penelope has been besieged by suitors.'],
      ['Structure', 'The poem is in 24 books and begins in medias res, with flashbacks, a technique still common in storytelling.'],
      ['Themes', 'Cunning (metis), hospitality (xenia), homecoming and identity are central.'],
    ],
    deepDive: [
      ['Oral tradition', 'Milman Parry and Albert Lord argued that the Homeric poems come from a tradition of oral composition, using formulaic phrases like "rosy-fingered dawn" as building blocks.'],
      ['Homeric question', 'Who "Homer" was, and whether one person composed both Iliad and Odyssey, is debated. The poems probably reached written form around the 8th–7th century BC.'],
    ],
    why: 'It is the archetype of the journey narrative and has been reworked from Virgil to Joyce\'s Ulysses and the Coen brothers\' film O Brother, Where Art Thou?.',
    history: [[-750, 'The poems are composed (c. 8th century BC).'], [-30, 'Virgil\'s Aeneid reworks Homeric themes (c. 29–19 BC).'], [1922, 'Joyce publishes Ulysses, modelled on the Odyssey.'], [2017, 'Emily Wilson publishes the first translation by a woman into English.']],
    contributors: [['Homer', 'Traditional author', 'c. 8th century BC'], ['Milman Parry', 'Oral-formulaic theory', '1902–1935'], ['Emily Wilson', 'Translator', 'b. 1971'], ['Virgil', 'Roman epic poet influenced by Homer', '70–19 BC']],
    facts: ['The word "odyssey" now means any long, adventurous journey.', 'Odysseus\'s dog Argos recognises him after twenty years.'],
    related: [['shakespeare', 'Renaissance drama drew on classical sources'], ['stream-of-consciousness', 'Joyce\'s Ulysses uses both'], ['existentialism', 'Identity and the search for home'], ['silk-road', 'Journeys and trade across the known world']],
    questions: (id) => [
      q.mcq(id, 1, 'What is Odysseus\'s home island?', ['Ithaca', 'Crete', 'Sparta', 'Troy'], 0, 'He is king of Ithaca.'),
      q.mcq(id, 2, 'Who waited for Odysseus at home?', ['Penelope', 'Helen', 'Calypso', 'Athena'], 0, 'His wife.'),
      q.tf(id, 3, 'The Odyssey is thought to emerge from an oral tradition.', true, 'Formulaic language points to oral composition.', 2),
    ],
  }),
  d({
    id: 'romanticism', title: 'Romanticism', category: 'literature', subcategory: 'Movements', wiki: 'Romanticism',
    intro: 'A late 18th- to mid-19th-century movement in the arts that prized emotion, imagination, nature and the individual.',
    eli5: 'Romantic writers and artists thought feelings and wild nature were as important as logic. They loved mountains, storms, dreams and big emotions.',
    understanding: [
      ['A reaction', 'Romanticism responded to Enlightenment rationalism and the Industrial Revolution, valuing intuition, folk traditions and the sublime in nature.'],
      ['Writers', 'Wordsworth and Coleridge\'s Lyrical Ballads (1798), Byron, Shelley, Keats, Mary Shelley\'s Frankenstein (1818) and, in Germany, Goethe.'],
      ['Beyond literature', 'It shaped painting (Turner, Friedrich, Delacroix) and music (Beethoven, Schubert).'],
    ],
    deepDive: [
      ['The sublime', 'Edmund Burke and Kant described the sublime as awe mixed with terror at vast or powerful nature, a key Romantic experience.'],
      ['Lasting effects', 'Ideas about genius, authenticity and nationalism have Romantic roots, as do environmental attitudes toward wilderness.'],
    ],
    why: 'It created the modern idea of the artist as individual expressing inner experience, and influences how we talk about nature and creativity.',
    history: [[1774, 'Goethe publishes The Sorrows of Young Werther.'], [1798, 'Lyrical Ballads by Wordsworth and Coleridge.'], [1818, 'Mary Shelley publishes Frankenstein.'], [1820, 'Keats publishes his great odes.']],
    contributors: [['William Wordsworth', 'Poet', '1770–1850'], ['Mary Shelley', 'Author of Frankenstein', '1797–1851'], ['J. M. W. Turner', 'Painter of light and storms', '1775–1851'], ['Johann Wolfgang von Goethe', 'Poet and dramatist', '1749–1832']],
    facts: ['Frankenstein began as a ghost-story contest during a rainy summer holiday in 1816 near Lake Geneva.', 'Keats died at 25.'],
    related: [['french-revolution', 'Born in an age of revolution'], ['industrial-revolution', 'A response to industry'], ['post-impressionism', 'Later art continued the focus on feeling'], ['existentialism', 'Shared emphasis on individual experience']],
    questions: (id) => [
      q.mcq(id, 1, 'Who wrote Frankenstein?', ['Mary Shelley', 'Jane Austen', 'Lord Byron', 'Charles Dickens'], 0, 'Published in 1818.'),
      q.tf(id, 2, 'Romanticism valued emotion and nature over strict rationalism.', true, 'It was partly a reaction to the Enlightenment.'),
      q.mcq(id, 3, 'Which 1798 work is often cited as launching English Romanticism?', ['Lyrical Ballads', 'Paradise Lost', 'Hamlet', 'Pride and Prejudice'], 0, 'By Wordsworth and Coleridge.', 2),
    ],
  }),
  d({
    id: 'stream-of-consciousness', title: 'Stream of Consciousness', category: 'literature', subcategory: 'Storytelling', wiki: 'Stream of consciousness (narrative mode)',
    intro: 'A narrative technique that presents a character\'s thoughts and impressions as they flow, without conventional order.',
    eli5: 'Instead of telling a story in neat steps, the writer lets you listen to a character\'s thoughts exactly as they pop up, jumping around the way real minds do.',
    understanding: [
      ['Origin of the phrase', 'William James used "stream of consciousness" in his 1890 Principles of Psychology to describe the flowing nature of thought. Critics later applied it to fiction.'],
      ['Techniques', 'Interior monologue, free association, loose syntax and shifts between past and present imitate the mind\'s movement.'],
      ['Key works', 'Joyce\'s Ulysses (1922), Woolf\'s Mrs Dalloway (1925) and To the Lighthouse (1927), and Faulkner\'s The Sound and the Fury (1929).'],
    ],
    deepDive: [
      ['Modernism', 'The technique fits modernists\' interest in subjective experience, shaped by psychology, philosophy (Bergson\'s durée) and psychoanalysis.'],
      ['Earlier roots', 'Laurence Sterne\'s Tristram Shandy (1759) and Dujardin\'s Les lauriers sont coupés (1887) are often cited as precursors.'],
    ],
    why: 'It changed what fiction could do, by treating inner life, not just events, as subject matter.',
    history: [[1890, 'James publishes Principles of Psychology.'], [1913, 'Proust begins In Search of Lost Time.'], [1922, 'Ulysses published in Paris.'], [1925, 'Mrs Dalloway published.']],
    contributors: [['Virginia Woolf', 'Modernist novelist', '1882–1941'], ['James Joyce', 'Author of Ulysses', '1882–1941'], ['William Faulkner', 'Southern American novelist', '1897–1962'], ['William James', 'Psychologist and philosopher', '1842–1910']],
    facts: ['Molly Bloom\'s monologue at the end of Ulysses is made of a few very long sentences.', 'Woolf and Joyce were born in the same year.'],
    related: [['unconscious-mind', 'Psychoanalytic and psychological context'], ['memory', 'Memory is a recurring subject'], ['odyssey', 'Ulysses reworks the Odyssey'], ['shakespeare', 'Soliloquies are an earlier form of interior speech']],
    questions: (id) => [
      q.mcq(id, 1, 'Who coined the phrase "stream of consciousness" in psychology?', ['William James', 'Sigmund Freud', 'Virginia Woolf', 'Carl Jung'], 0, 'In The Principles of Psychology (1890).', 2),
      q.mcq(id, 2, 'Which novel is a famous example by James Joyce?', ['Ulysses', 'Emma', 'Middlemarch', 'Dracula'], 0, 'Published in 1922.'),
      q.tf(id, 3, 'The technique imitates the flow of thoughts rather than neat plot order.', true, 'It tries to mirror mental processes.'),
    ],
  }),
]
