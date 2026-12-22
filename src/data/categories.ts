import type { Category, CategoryId } from './types'

export const CATEGORIES: Category[] = [
  { id: 'physics', name: 'Physics', tagline: 'The rules the universe plays by', hue: 212, glyph: 'Ψ', subcategories: ['Quantum mechanics', 'Relativity', 'Mechanics', 'Thermodynamics', 'Electromagnetism', 'Particle physics'] },
  { id: 'astronomy', name: 'Astronomy', tagline: 'Stars, worlds and the deep dark between', hue: 262, glyph: '✦', subcategories: ['Planets', 'Stars', 'Galaxies', 'Black holes', 'Cosmology', 'Space exploration'] },
  { id: 'mathematics', name: 'Mathematics', tagline: 'Patterns that are true everywhere', hue: 174, glyph: '∑', subcategories: ['Algebra', 'Geometry', 'Calculus', 'Statistics', 'Number theory'] },
  { id: 'biology', name: 'Biology', tagline: 'Life, from molecule to biosphere', hue: 142, glyph: '⌬', subcategories: ['Evolution', 'Genetics', 'Neuroscience', 'Cells', 'Ecosystems', 'Human biology'] },
  { id: 'psychology', name: 'Psychology', tagline: 'How minds work — and misfire', hue: 330, glyph: 'Ω', subcategories: ['Cognitive', 'Perception', 'Memory', 'Depth psychology', 'Behavioural science', 'Consciousness'] },
  { id: 'philosophy', name: 'Philosophy', tagline: 'The oldest questions, still open', hue: 38, glyph: 'Φ', subcategories: ['Existentialism', 'Stoicism', 'Buddhism', 'Ethics', 'Ancient philosophy'] },
  { id: 'history', name: 'History', tagline: 'How we got here', hue: 18, glyph: '⌛', subcategories: ['Ancient civilizations', 'Medieval', 'Early modern', 'Modern', 'Key figures'] },
  { id: 'technology', name: 'Technology', tagline: 'Tools that changed what is possible', hue: 195, glyph: '⌘', subcategories: ['Artificial intelligence', 'Computing', 'Robotics', 'Programming', 'Engineering', 'Emerging tech'] },
  { id: 'geography', name: 'Geography', tagline: 'The living surface of a planet', hue: 98, glyph: '◍', subcategories: ['Continents', 'Ecosystems', 'Earth science', 'Natural phenomena'] },
  { id: 'economics', name: 'Economics', tagline: 'Incentives, scarcity and exchange', hue: 52, glyph: '¤', subcategories: ['Markets', 'Systems', 'Finance', 'Economic history', 'Theory'] },
  { id: 'art', name: 'Art', tagline: 'Ways of seeing', hue: 350, glyph: '◐', subcategories: ['Movements', 'Artists', 'Architecture', 'Aesthetics'] },
  { id: 'literature', name: 'Literature', tagline: 'Stories that outlive their authors', hue: 285, glyph: '❦', subcategories: ['Authors', 'Movements', 'Epics', 'Storytelling'] },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>

export const catColor = (id: CategoryId, l = 68, s = 70) => `hsl(${CATEGORY_BY_ID[id].hue} ${s}% ${l}%)`
