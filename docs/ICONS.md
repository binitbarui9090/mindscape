# Icon inventory

MINDSCAPE uses two icon families, both drawn in-house (no third-party icon packs, no licence obligations).

## 1. Interface icons (24 px, line style, `src/components/Icon.tsx`)
Used for navigation and buttons, in the manner of SF Symbols: thin, rounded, inherit text colour.

| Name | Used for |
|---|---|
| home | Home tab |
| compass | Explore tab, Rabbit hole |
| graph | Universe tab, "In the universe" |
| bolt | Challenges tab, "Take the challenge" |
| user | Profile tab |
| search | Search fields |
| bookmark | Save concept |
| shuffle | Scatter again |
| dice | Surprise me |
| plus / minus | Universe zoom |
| x | Close dialogs and panels |
| arrow | Calls to action, hero search submit |
| download | Card PNG download |
| share | Native share |
| check | Correct answer, completed |
| book | Reading / sources |
| pen | Journal |
| clock | Timeline |
| scale | Compare |
| trophy | Achievement level |
| lock | Locked card |
| flame | Streak |
| eye | Visual questions |
| sun / moon | Light / dark mode toggle |

## 2. Glass illustration icons (3D look, `src/components/sketch/`)
Smooth translucent glass with a specular highlight and rim light, tinted by domain inside one blue-to-violet family.

| Domain | Icons |
|---|---|
| Physics | atom, magnet, prism |
| Astronomy | ringed planet, telescope, rocket |
| Mathematics | compass (drawing tool), dice, pi |
| Biology | leaf, DNA helix, cell |
| Psychology | brain, eye, key |
| Philosophy | owl, column, hourglass |
| History | amphora, scroll, castle |
| Technology | chip, gear, robot |
| Geography | globe, mountain, compass rose |
| Economics | coins, balance scales, bar chart |
| Art | palette, brush, easel |
| Literature | open book, quill, ink pot |
| Decorative | sparkle, paper plane (reading marker), burst (brand mark) |

Each concept is assigned the most fitting icon (`SPECIFIC` map in `sketches.ts`) or a stable pick from its domain.
To add one: add `{ i, w }` to `SKETCHES` (`i` = inner details, `w` = filled body shape, 100×100 viewBox) and list it under its domain.

## 3. Not icons, but visual assets
Favicon / app mark (`public/favicon.svg`), Knowledge Card artwork (procedural, `renderCard.ts`).

## Landing-page photo cut-outs

Eight user-supplied images (background removed with a flood-fill script, cropped, stored as WebP with alpha in `public/assets/hero/`): chair, gem, cursor, speech bubble, folder, clover, coffee cup and journal. They float around the landing search and shift with the cursor. Journal, coffee, clover and folder are links (Journal, daily concept, Surprise me, Profile). The rest are decorative and hidden from screen readers.
