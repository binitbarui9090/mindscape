import { defineConcept as d, q } from '../helpers'

export const philosophy = [
  d({
    id: 'stoicism', title: 'Stoicism', category: 'philosophy', subcategory: 'Stoicism', wiki: 'Stoicism',
    intro: 'An ancient philosophy of resilience: focus on what is within your control, accept the rest, and live by virtue.',
    eli5: 'Some things are up to you, like what you do and how you think. Other things are not, like the weather or what other people do. Stoics say to put your energy only into the first kind and stay calm about the rest.',
    understanding: [
      ['The dichotomy of control', 'Epictetus taught that some things are up to us (our judgments, intentions, actions) and others are not (body, reputation, outcomes). Peace comes from caring wisely about the first and accepting the second.'],
      ['Virtue as the good', 'For Stoics, virtue (wisdom, justice, courage and moderation) is the only true good. External things such as wealth or health are "preferred indifferents."'],
      ['Practices', 'Stoic exercises include the evening review of the day, imagining possible setbacks in advance (premeditatio malorum) and viewing events from a cosmic perspective.'],
    ],
    deepDive: [
      ['Not emotionless', 'Stoicism aims to remove destructive passions, not feeling altogether. The Stoic ideal allows "good feelings" such as joy and goodwill grounded in reason.'],
      ['Influence', 'Stoic ideas influenced Roman law, early Christian thought and modern cognitive behavioural therapy, and both Albert Ellis and Aaron Beck, founders of cognitive therapies, acknowledged the debt.'],
    ],
    why: 'It offers a practical, tested-by-history approach to stress, adversity and meaningful action that people still use today.',
    history: [[-300, 'Zeno of Citium founds the Stoa in Athens.'], [65, 'Seneca dies after being ordered to take his own life by Nero.'], [108, 'Epictetus teaches in Nicopolis; his lectures are recorded by Arrian (c. 108).'], [170, 'Marcus Aurelius writes the Meditations during campaigns (c. 170–180).']],
    contributors: [['Zeno of Citium', 'Founder', 'c. 334–262 BC'], ['Epictetus', 'Former slave and teacher', 'c. 50–135'], ['Seneca', 'Statesman and essayist', 'c. 4 BC–65 AD'], ['Marcus Aurelius', 'Roman emperor and author of the Meditations', '121–180']],
    facts: ['The name comes from the Stoa Poikile, the "painted porch" in Athens where Zeno taught.', 'Marcus Aurelius wrote the Meditations as private notes, and probably did not intend them for publication.'],
    related: [['existentialism', 'Both reflect on freedom and responsibility'], ['utilitarianism', 'Another school of ethics'], ['cognitive-bias', 'Modern therapy applies Stoic ideas about judgments']],
    questions: (id) => [
      q.mcq(id, 1, 'Which Stoic wrote the Meditations?', ['Marcus Aurelius', 'Epictetus', 'Zeno', 'Plato'], 0, 'The Roman emperor wrote it as personal notes.'),
      q.tf(id, 2, 'Stoicism teaches that you should feel nothing at all.', false, 'It aims to remove destructive emotions while valuing wisdom and goodwill.', 2),
      q.mcq(id, 3, 'The Stoic dichotomy of control separates things that are…', ['Up to us and not up to us', 'Good and evil', 'Old and new', 'Rich and poor'], 0, 'Epictetus began his Handbook with this division.'),
    ],
  }),
  d({
    id: 'existentialism', title: 'Existentialism', category: 'philosophy', subcategory: 'Existentialism', wiki: 'Existentialism',
    intro: 'A philosophical movement that starts from individual existence, freedom and responsibility, and asks how to live without pre-given meaning.',
    eli5: 'No one hands you a rulebook for your life that says what it means. Existentialists say that means you are free, and also responsible, to decide what your life will be about.',
    understanding: [
      ['Existence precedes essence', 'Jean-Paul Sartre claimed that humans have no fixed nature assigned in advance. We exist first and define ourselves through our choices.'],
      ['Freedom and anxiety', 'Radical freedom brings anxiety and responsibility. Kierkegaard called anxiety "the dizziness of freedom".'],
      ['Authenticity', 'To live authentically means to own your choices rather than hide behind roles, crowds or excuses ("bad faith" in Sartre\'s terms).'],
    ],
    deepDive: [
      ['The absurd', 'Albert Camus, who rejected the existentialist label, described the absurd as the clash between our hunger for meaning and a silent universe. In The Myth of Sisyphus he concludes we must imagine Sisyphus happy.'],
      ['Diverse thinkers', 'The movement includes religious thinkers (Kierkegaard), atheists (Sartre), and philosophers of being (Heidegger). Simone de Beauvoir applied existential ideas to ethics and to the situation of women in The Second Sex.'],
    ],
    why: 'It frames questions about meaning, choice and authenticity, and it shaped modern literature, film and therapy.',
    history: [[1843, 'Kierkegaard publishes Either/Or and Fear and Trembling.'], [1883, 'Nietzsche publishes Thus Spoke Zarathustra (1883–85).'], [1927, 'Heidegger publishes Being and Time.'], [1943, 'Sartre publishes Being and Nothingness.'], [1949, 'de Beauvoir publishes The Second Sex.']],
    contributors: [['Søren Kierkegaard', 'Often called the first existentialist', '1813–1855'], ['Friedrich Nietzsche', 'Critic of inherited values', '1844–1900'], ['Jean-Paul Sartre', 'Existence precedes essence', '1905–1980'], ['Simone de Beauvoir', 'Existential ethics and feminism', '1908–1986'], ['Albert Camus', 'Philosophy of the absurd', '1913–1960']],
    facts: ['Sartre declined the 1964 Nobel Prize in Literature.', 'Camus insisted he was not an existentialist.'],
    related: [['stoicism', 'A contrasting answer to how to face a hard world'], ['unconscious-mind', 'Both question transparent self-knowledge'], ['romanticism', 'Shared emphasis on individual experience'], ['odyssey', 'Ancient stories of identity and choice']],
    questions: (id) => [
      q.mcq(id, 1, 'Who wrote Being and Nothingness?', ['Jean-Paul Sartre', 'Albert Camus', 'Plato', 'Immanuel Kant'], 0, 'Sartre published it in 1943.'),
      q.mcq(id, 2, '"Existence precedes essence" means…', ['We define ourselves through our choices', 'Objects exist before humans', 'God defines human nature', 'Essence is eternal'], 0, 'Humans have no predetermined nature.', 2),
      q.tf(id, 3, 'Albert Camus embraced the label "existentialist".', false, 'He rejected it, though he is often grouped with the movement.', 2),
    ],
  }),
  d({
    id: 'allegory-of-the-cave', title: "Plato's Allegory of the Cave", category: 'philosophy', subcategory: 'Ancient philosophy', wiki: 'Allegory of the cave',
    intro: 'A thought experiment from Plato\'s Republic about prisoners who mistake shadows for reality, and the pain of seeing the truth.',
    eli5: 'Imagine people who have only ever seen shadows on a wall and think the shadows are everything. If one escapes and sees the real world, he would struggle to explain it to the others.',
    understanding: [
      ['The story', 'Prisoners chained in a cave see only shadows cast by objects carried before a fire. One is freed, climbs out, is dazzled by the sun and gradually understands that the shadows were copies.'],
      ['The meaning', 'Plato uses the image to illustrate education as turning the soul toward truth, and to contrast the changing visible world with the realm of unchanging Forms, the highest being the Form of the Good.'],
      ['Return to the cave', 'The freed prisoner who returns is mocked and resisted, which Plato links to the fate of Socrates and the duty of philosophers to rule.'],
    ],
    deepDive: [
      ['Theory of Forms', 'Plato held that abstract Forms such as Beauty or Justice are more real than their imperfect physical examples. Aristotle later criticised this and placed forms inside things themselves.'],
      ['Modern echoes', 'The allegory is invoked in discussions of media, ideology, simulation arguments and the film The Matrix, though these are modern parallels, not Plato\'s claims.'],
    ],
    why: 'It remains one of the most influential images for thinking about knowledge, illusion, education and the courage to question what is taken for granted.',
    history: [[-399, 'Socrates is tried and executed in Athens.'], [-380, 'Plato writes the Republic (c. 375 BC).'], [-335, 'Aristotle founds the Lyceum after studying at Plato\'s Academy.']],
    contributors: [['Plato', 'Author of the Republic', 'c. 428–348 BC'], ['Socrates', 'Plato\'s teacher and the story\'s model hero', '470–399 BC'], ['Aristotle', 'Plato\'s student and critic', '384–322 BC']],
    facts: ['It appears in Book VII of the Republic as a dialogue between Socrates and Glaucon.', 'Plato\'s Academy in Athens operated for about 900 years in various forms.'],
    related: [['stoicism', 'Another ancient school concerned with reason and virtue'], ['utilitarianism', 'A very different later approach to ethics'], ['colour-perception', 'Perception shaping our picture of reality'], ['euclidean-geometry', 'Plato admired mathematics as a path to eternal truths']],
    questions: (id) => [
      q.mcq(id, 1, 'In which work does the allegory of the cave appear?', ['The Republic', 'The Iliad', 'Meditations', 'Critique of Pure Reason'], 0, 'It is in Book VII of the Republic.'),
      q.mcq(id, 2, 'What do the shadows represent?', ['Appearances mistaken for reality', 'Dreams of the dead', 'Ancient gods', 'The rule of law'], 0, 'The prisoners take imperfect appearances for the whole truth.'),
      q.tf(id, 3, 'Plato\'s teacher Socrates is the main speaker in the dialogue.', true, 'Socrates narrates it to Glaucon.'),
    ],
  }),
  d({
    id: 'utilitarianism', title: 'Utilitarianism', category: 'philosophy', subcategory: 'Ethics', wiki: 'Utilitarianism',
    intro: 'An ethical theory that judges actions by their consequences: the right act produces the greatest well-being for the greatest number.',
    eli5: 'Utilitarians say that the best thing to do is whatever makes the most people the most happy, and the fewest people sad.',
    understanding: [
      ['Core idea', 'Jeremy Bentham proposed that pleasure and pain are the basis of morality and that each person\'s happiness counts equally. John Stuart Mill refined this by distinguishing higher and lower pleasures.'],
      ['Act vs. rule', 'Act utilitarians judge each act by its consequences; rule utilitarians judge which general rules would produce the best results if followed.'],
      ['Strengths', 'It is impartial, practical for policy decisions and responsive to evidence about what actually improves lives.'],
    ],
    deepDive: [
      ['Objections', 'Critics argue it can justify harming individuals for aggregate benefit, ignores rights and justice, and requires hard-to-measure comparisons of well-being. Kant\'s deontology and virtue ethics offer rival frameworks.'],
      ['Modern forms', 'Peter Singer\'s preference utilitarianism and the effective altruism movement apply the approach to global poverty and animal welfare.'],
    ],
    why: 'It is the theory behind cost-benefit analysis, many public-health decisions and much debate on policy trade-offs.',
    history: [[1789, 'Bentham publishes An Introduction to the Principles of Morals and Legislation.'], [1861, 'Mill publishes Utilitarianism.'], [1975, 'Peter Singer publishes Animal Liberation.']],
    contributors: [['Jeremy Bentham', 'Founder of modern utilitarianism', '1748–1832'], ['John Stuart Mill', 'Refined the theory', '1806–1873'], ['Peter Singer', 'Contemporary advocate', 'b. 1946']],
    facts: ['Bentham\'s preserved body, the "auto-icon", is displayed at University College London.', 'Mill wrote that it is "better to be Socrates dissatisfied than a fool satisfied."'],
    related: [['supply-and-demand', 'Welfare economics draws on utilitarian ideas'], ['stoicism', 'Virtue-focused alternative'], ['french-revolution', 'Enlightenment reform in an era of changing ideas']],
    questions: (id) => [
      q.mcq(id, 1, 'Who wrote An Introduction to the Principles of Morals and Legislation (1789)?', ['Jeremy Bentham', 'John Locke', 'Immanuel Kant', 'Thomas Hobbes'], 0, 'Bentham founded modern utilitarianism.'),
      q.tf(id, 2, 'Utilitarianism judges actions mainly by their consequences.', true, 'It is a consequentialist theory.'),
      q.mcq(id, 3, 'Which philosopher distinguished "higher" and "lower" pleasures?', ['John Stuart Mill', 'Friedrich Nietzsche', 'Epictetus', 'Plato'], 0, 'Mill argued intellectual pleasures are of higher quality.', 2),
    ],
  }),
]
