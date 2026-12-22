import { defineConcept as d, q } from '../helpers'

export const art = [
  d({
    id: 'impressionism', title: 'Impressionism', category: 'art', subcategory: 'Movements', wiki: 'Impressionism',
    intro: 'A 19th-century French movement that painted fleeting effects of light and everyday modern life with quick, visible brushstrokes.',
    eli5: 'Impressionist painters did not try to make every detail perfect. They painted how a scene looks for a moment, like sunlight shimmering on water, using small dabs of colour.',
    understanding: [
      ['Light and moment', 'Artists such as Monet, Renoir and Pissarro painted outdoors (en plein air) to capture changing light, often finishing a canvas in a single session.'],
      ['Technique', 'Short, broken brushstrokes and unblended colours let the viewer\'s eye mix them. Shadows are often coloured rather than grey or black.'],
      ['Subjects', 'Everyday modern scenes, such as boulevards, railways, cafés and leisure on the river, replaced historical and religious themes.'],
    ],
    deepDive: [
      ['Technology', 'Tubes of paint (invented in 1841) and new synthetic pigments made painting outdoors practical.'],
      ['Reception', 'The movement\'s name came from a critic\'s mocking review of Monet\'s Impression, Sunrise at the first independent exhibition in 1874. The artists adopted the label.'],
    ],
    why: 'It broke the academy\'s monopoly, changed what counted as art and paved the way for modern art.',
    history: [[1863, 'Salon des Refusés shows work rejected by the official Salon, including Manet\'s Luncheon on the Grass.'], [1872, 'Monet paints Impression, Sunrise.'], [1874, 'First Impressionist exhibition in Paris.'], [1886, 'Eighth and final group exhibition.']],
    contributors: [['Claude Monet', 'Leading figure', '1840–1926'], ['Berthe Morisot', 'Founding exhibitor', '1841–1895'], ['Pierre-Auguste Renoir', 'Figure painter', '1841–1919'], ['Camille Pissarro', 'Mentor to others', '1830–1903']],
    facts: ['Berthe Morisot exhibited in seven of the eight Impressionist exhibitions.', 'Japanese woodblock prints influenced many Impressionists\' compositions.'],
    related: [['post-impressionism', 'The next generation reacting to it'], ['colour-perception', 'Studied optical colour mixing'], ['van-gogh', 'Influenced by Impressionist colour'], ['romanticism', 'An earlier emphasis on emotion and nature']],
    questions: (id) => [
      q.mcq(id, 1, 'Which painting gave Impressionism its name?', ['Impression, Sunrise', 'Starry Night', 'Mona Lisa', 'Guernica'], 0, 'By Claude Monet.'),
      q.tf(id, 2, 'Impressionists commonly painted outdoors to capture light.', true, 'This is the plein-air approach.'),
      q.mcq(id, 3, 'In which city was the first Impressionist exhibition held in 1874?', ['Paris', 'London', 'Rome', 'Vienna'], 0, 'In the studio of photographer Nadar.', 2),
    ],
  }),
  d({
    id: 'post-impressionism', title: 'Post-Impressionism', category: 'art', subcategory: 'Movements', wiki: 'Post-Impressionism',
    intro: 'The varied 1880s–1900s art that built on Impressionism but turned toward emotion, structure and symbolic colour.',
    eli5: 'After the Impressionists, some painters wanted to show feelings and shapes more strongly. They used bold colours and strong outlines to show what things felt like, not just how they looked.',
    understanding: [
      ['Not one style', 'The term, coined by critic Roger Fry in 1910, covers artists with different aims: Cézanne\'s structure, Seurat\'s scientific dots, Gauguin\'s symbolism and van Gogh\'s emotion.'],
      ['Colour with meaning', 'Colour became expressive rather than purely descriptive, and forms could be simplified or distorted for effect.'],
      ['Legacy', 'It led directly to Fauvism, Expressionism and Cubism.'],
    ],
    deepDive: [
      ['Pointillism', 'Seurat and Signac applied optical theories by placing small dots of pure colour side by side, relying on viewers\' eyes to mix them. They drew on Chevreul\'s colour contrast and other colour theorists.'],
      ['Cézanne', 'Cézanne\'s analysis of objects into geometric volumes and multiple viewpoints was a key precursor of Cubism, and Picasso called him "the father of us all".'],
    ],
    why: 'It is the bridge from 19th-century realism to the modern art of the 20th century.',
    history: [[1886, 'Seurat exhibits A Sunday Afternoon on the Island of La Grande Jatte.'], [1888, 'Gauguin and van Gogh work together in Arles.'], [1889, 'Van Gogh paints The Starry Night.'], [1910, 'Roger Fry organises the exhibition Manet and the Post-Impressionists.']],
    contributors: [['Paul Cézanne', 'Structure and form', '1839–1906'], ['Georges Seurat', 'Pointillism', '1859–1891'], ['Paul Gauguin', 'Symbolism and flat colour', '1848–1903'], ['Vincent van Gogh', 'Expressive colour and brushwork', '1853–1890']],
    facts: ['Gauguin left France for Tahiti in 1891.', 'Seurat died at 31.'],
    related: [['impressionism', 'The movement it responded to'], ['van-gogh', 'The most famous Post-Impressionist'], ['colour-perception', 'Colour theory underpinned Seurat\'s technique'], ['romanticism', 'Emotional expression continued']],
    questions: (id) => [
      q.mcq(id, 1, 'Who coined the term "Post-Impressionism"?', ['Roger Fry', 'Claude Monet', 'Vincent van Gogh', 'Pablo Picasso'], 0, 'Critic Roger Fry, 1910.', 2),
      q.mcq(id, 2, 'Which artist is associated with Pointillism?', ['Georges Seurat', 'Paul Cézanne', 'Edvard Munch', 'Henri Matisse'], 0, 'He painted with small dots of colour.'),
      q.tf(id, 3, 'Post-Impressionism was a single, unified style.', false, 'It covers varied approaches.'),
    ],
  }),
  d({
    id: 'van-gogh', title: 'Vincent van Gogh', category: 'art', subcategory: 'Artists', wiki: 'Vincent van Gogh',
    intro: 'The Dutch painter whose intense colour and swirling brushwork made him one of the most recognisable artists in history, though he sold almost nothing in his lifetime.',
    eli5: 'Vincent van Gogh painted skies that swirl and flowers that glow. He used bright colours to show how things felt to him. He was poor during his life, but now his paintings are loved all over the world.',
    understanding: [
      ['A short, intense career', 'He painted for only about a decade and produced around 2,100 artworks, including about 860 oil paintings, most in the last two years of his life.'],
      ['Style', 'In Paris he met Impressionists and Pointillists; in Arles he developed his own bold palette and thick impasto. The Starry Night (1889) was painted from memory and imagination during his stay at the asylum in Saint-Rémy.'],
      ['The letters', 'More than 800 of his letters survive, most to his brother Theo, giving unusual insight into his thinking about art, colour and life.'],
    ],
    deepDive: [
      ['Colour choices', 'Van Gogh read colour theory by Chevreul and Delacroix and used complementary pairs such as blue–orange and red–green for vibrancy. Some pigments he used, like geranium lake, have faded, so some works are less vivid than when painted.'],
      ['Myth and reality', 'His mental illness is well attested, but popular myths about "madness fuelling genius" oversimplify. He worked methodically and deliberately.'],
    ],
    why: 'His work shows how emotion and perception can be turned into form, and his life story shapes how we think about art and mental health.',
    history: [[1853, 'Born in Zundert, Netherlands.'], [1886, 'Moves to Paris and meets the Impressionists.'], [1888, 'Moves to Arles; paints Sunflowers and The Yellow House.'], [1889, 'Paints The Starry Night.'], [1890, 'Dies in Auvers-sur-Oise.']],
    contributors: [['Theo van Gogh', 'Brother, art dealer and lifelong supporter', '1857–1891'], ['Johanna van Gogh-Bonger', 'Theo\'s widow who promoted Vincent\'s work', '1862–1925'], ['Paul Gauguin', 'Fellow painter in Arles', '1848–1903']],
    facts: ['Only a few of his paintings sold in his lifetime.', 'The Van Gogh Museum in Amsterdam holds the world\'s largest collection of his works.'],
    related: [['post-impressionism', 'The movement he belongs to'], ['impressionism', 'His early influence'], ['colour-perception', 'Colour contrast and perception'], ['unconscious-mind', 'Often discussed in terms of psychology']],
    questions: (id) => [
      q.mcq(id, 1, 'Which painting did Van Gogh create in 1889 at Saint-Rémy?', ['The Starry Night', 'The Scream', 'Water Lilies', 'Guernica'], 0, 'He painted it from memory during his stay at the asylum.'),
      q.tf(id, 2, 'Van Gogh became rich from his paintings during his lifetime.', false, 'Very few works sold.'),
      q.mcq(id, 3, 'To whom did Van Gogh write most of his surviving letters?', ['His brother Theo', 'Paul Gauguin', 'Claude Monet', 'His mother'], 0, 'The correspondence gives remarkable insight.', 2),
    ],
  }),
  d({
    id: 'renaissance-perspective', title: 'Linear Perspective', category: 'art', subcategory: 'Aesthetics', wiki: 'Perspective (graphical)',
    intro: 'The Renaissance technique that uses geometry to create convincing depth on a flat surface.',
    eli5: 'Think of railway tracks that seem to meet in the distance. Artists learned a rule for drawing that, so flat pictures could look like windows into deep space.',
    understanding: [
      ['Vanishing point', 'In linear perspective, parallel lines receding from the viewer converge at a vanishing point on the horizon line. Objects shrink in proportion to their distance.'],
      ['Brunelleschi and Alberti', 'Filippo Brunelleschi demonstrated the method around 1415–1420. Leon Battista Alberti wrote the first treatise, On Painting (1435).'],
      ['A window on the world', 'Alberti described the picture plane as an open window through which the viewer sees the scene.'],
    ],
    deepDive: [
      ['Maths and art', 'The method rests on projective geometry, which later became a branch of mathematics through the work of Desargues in the 17th century.'],
      ['Alternatives', 'Other cultures developed different spatial systems, such as parallel perspective in East Asian scroll painting, and modern artists like the Cubists deliberately broke linear perspective.'],
    ],
    why: 'It shaped how Western art, photography, film and computer graphics represent 3D space.',
    history: [[1415, 'Brunelleschi\'s perspective demonstrations in Florence (c. 1415–20).'], [1435, 'Alberti\'s On Painting.'], [1480, 'Leonardo uses perspective in The Adoration of the Magi and later The Last Supper (1495–98).'], [1525, 'Dürer publishes a treatise with perspective-drawing machines.']],
    contributors: [['Filippo Brunelleschi', 'Demonstrated linear perspective', '1377–1446'], ['Leon Battista Alberti', 'Wrote the first treatise', '1404–1472'], ['Piero della Francesca', 'Mathematical treatment', 'c. 1415–1492'], ['Leonardo da Vinci', 'Master of perspective and atmosphere', '1452–1519']],
    facts: ['Masaccio\'s Holy Trinity (c. 1427) is among the first paintings to use the method rigorously.', 'Video games and 3D graphics use mathematical perspective projection.'],
    related: [['euclidean-geometry', 'The mathematical basis'], ['colour-perception', 'Also relies on how vision constructs depth'], ['impressionism', 'Later artists moved beyond strict linear perspective'], ['printing-press', 'Treatises were spread through print']],
    questions: (id) => [
      q.mcq(id, 1, 'Where do parallel lines converge in linear perspective?', ['At a vanishing point', 'At the sun', 'At the frame', 'Nowhere'], 0, 'On the horizon line.'),
      q.mcq(id, 2, 'Who wrote the first treatise On Painting (1435)?', ['Leon Battista Alberti', 'Raphael', 'Michelangelo', 'Giotto'], 0, 'Alberti codified the rules.', 2),
      q.tf(id, 3, 'Linear perspective rests on geometry.', true, 'It uses projection onto a picture plane.'),
    ],
  }),
]
