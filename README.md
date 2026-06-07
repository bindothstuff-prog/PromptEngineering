# PromptCraft — An Interactive Prompt Engineering Portal

PromptCraft is a small learning portal for teaching **prompt engineering** and
**AI literacy**. Instead of being a wall of text, every lesson is a React
component where interactive exercises are woven directly into the prose. You
read a paragraph, try a widget right there, get instant feedback, and move on.
When you want to be graded, the same exercises run as a sequential, scored test.

The whole thing is built around one idea: **a single library of assessment
widgets that works in two modes.**

- **Inline mode** — widgets embedded in an article. Autonomous, immediate
  feedback, no scoring. Great for "try this as you read."
- **Test mode** — the same widgets run in a quiz with a progress bar,
  aggregated (and partial) scoring, and a results screen.

A widget never knows which mode it's in beyond a single `mode` prop, and it
never knows anything about the test runner. That decoupling is what keeps the
architecture reusable.

---

## Technologies used

- **React 19** with the **React Compiler** enabled (automatic memoization, so
  the code stays clean of manual `useMemo`/`useCallback` noise).
- **Vite** as the build tool and dev server.
- **react-router-dom v7** for client-side routing between the home page,
  articles, tests, and the progress page.
- **React Context API + custom hooks** for state — both test-mode scoring and
  cross-session progress. No Redux, no Zustand, as required.
- **CSS Modules** for styling, with a shared `controls.module.css` that other
  widgets pull in via `composes` to stay DRY. A single set of design tokens in
  `index.css` drives a full light/dark theme.
- **localStorage** for persisting test results across sessions.
- **Plain JavaScript (ES6+)** throughout — no TypeScript.
- **ESLint** (with React Compiler lint rules) for code quality.

---

## What I built and how it's arranged

The project separates four concerns: **pages** (routes), **state** (context),
**widgets** (the reusable assessment library), and **content** (lessons). Each
lives in its own folder, and two small registries tie everything together.

```
src/
├─ main.jsx                      # entry; mounts ProgressProvider + Router
├─ App.jsx                       # route table; TestProvider scoped to /test
├─ index.css                     # design tokens (light + dark) + base styles
│
├─ routes/                       # one component per URL
│  ├─ HomePage.jsx               # lesson index + "best score" badges
│  ├─ ArticlePage.jsx            # renders a lesson article (inline mode)
│  ├─ TestPage.jsx               # the sequential quiz runner (test mode)
│  └─ HistoryPage.jsx            # your progress / past results
│
├─ layout/
│  └─ Layout.jsx                 # nav shell + <Outlet/>, wraps every page
│
├─ context/                      # all global state
│  ├─ testStore.js               # reducer + useTestState hook (test mode)
│  ├─ TestContext.jsx            # TestProvider component
│  ├─ progressStore.js           # localStorage helpers + useProgress hook
│  └─ ProgressContext.jsx        # ProgressProvider (mounted app-wide)
│
├─ hooks/                        # ergonomic re-exports of the hooks above
│
├─ components/assessments/       # THE WIDGET LIBRARY
│  ├─ registry.js                # maps a type string → widget component
│  ├─ shared/
│  │  ├─ AssessmentShell.jsx      # the common frame every widget renders in
│  │  ├─ assessment.module.css
│  │  ├─ controls.module.css      # shared button/hint/result styles (composed)
│  │  └─ promptHeuristics.js      # keyword/criteria scoring helpers
│  ├─ MultipleChoice/            #   ── basic assessments ──
│  ├─ MatchPairs/
│  ├─ FillTheBlank/
│  ├─ TrueFalse/
│  ├─ OrderSteps/
│  ├─ CaseStudy/                 #   ── advanced, AI-specific ──
│  ├─ PromptSimulator/
│  ├─ SpotTheHallucination/
│  ├─ PromptBuilder/
│  └─ PromptDiff/                #   ── custom widget ──
│
└─ content/                      # the "articles"
   ├─ registry.js                # lessonId → { title, component, testQuestions }
   └─ lessons/
      ├─ LessonOne.jsx + lessonOne.test.js
      └─ LessonTwo.jsx + lessonTwo.test.js
```

### The widget library (10 components)

Every widget accepts the **same four props**, which is the heart of the
reusable design:

| Prop       | Purpose                                                            |
| ---------- | ------------------------------------------------------------------ |
| `data`     | The question, options, correct answers, and per-result feedback.   |
| `mode`     | `"inline"` or `"test"`.                                            |
| `onAnswer` | Callback reporting `{ correct, score, maxScore, ... }` to parent.  |
| `feedback` | Optional override shown after answering.                           |

They all render through a shared `AssessmentShell` (prompt + body + feedback
slot + mode-aware styling), and they all report **partial scores**, so a
"3 out of 4" result aggregates correctly in a test.

**Basic assessments (formative checks)**

- **MultipleChoice** — single or multiple correct answers; partial credit on
  multi-select.
- **MatchPairs** — connect terms to definitions by click-to-select (no
  drag-and-drop dependency); partial scoring.
- **FillTheBlank** — text inputs embedded in a sentence; case-insensitive,
  multiple accepted answers, scored per blank.
- **TrueFalse** — binary buttons that reveal a follow-up explanation.
- **OrderSteps** — reorder a list with up/down controls; scored on correct
  positions.

**Advanced, AI-specific assessments (application checks)**

- **CaseStudy** — shows a weak prompt; the user rewrites it, and JavaScript
  keyword/structure heuristics score the improvement.
- **PromptSimulator** — a chat UI; the user's prompt is matched against a
  hardcoded keyword dictionary that returns a canned "AI" response. Optional
  goal keywords make it scorable.
- **SpotTheHallucination** — a text block of clickable spans; the user
  highlights fabricated claims, scored on precision/recall.
- **PromptBuilder** — assemble a prompt by clicking Role / Context / Task /
  Format blocks; scored on coverage.
- **PromptDiff** *(custom widget)* — shows a before/after prompt side by side
  and asks which specific improvements were applied, mixing real changes with
  distractors. Scored on precision/recall, and each correct answer reveals
  *why* that change helps.

### How state is arranged

- **Test mode** uses a `useReducer`-based context (`testStore.js`). It tracks
  the question set, current index, per-question answers, and status. The
  `useTestState` hook layers derived selectors on top — progress percentage,
  aggregate score, `isFirst`/`isLast`, etc. — so pages stay declarative. This
  provider is **scoped to the `/test` route only**, since inline mode doesn't
  need it.
- **Progress** uses a separate context (`progressStore.js`) backed by
  localStorage, mounted **app-wide** so both the home page and the results
  screen can read it. All storage access is wrapped in try/catch, so private
  mode or disabled storage just yields an empty history instead of crashing.

### The two registries (why the architecture is reusable)

- `components/assessments/registry.js` maps a `type` string to a widget. The
  test runner looks a widget up by type and renders it — so adding a question
  of any type is just data.
- `content/registry.js` maps a `lessonId` to its article component **and** its
  test question set. Add an entry and the home page, routing, and test runner
  all pick it up automatically.

Adding a new widget is: build the folder, register it, use it. Adding a new
lesson is: write the article + question file, add one registry entry.

---

## Run it locally

You'll need **Node.js 18+** and npm.

```bash
# 1. install dependencies
npm install

# 2. start the dev server (hot reload)
npm run dev
```

Vite will print a local URL — open **http://localhost:5173** in your browser.

Other useful scripts:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

---

## How to use it (a quick tour)

When the app opens you land on the **Home** page, which lists the available
lessons. The top nav has **Home**, **Lesson 1**, **Lesson 2**, and **Progress**.

**1. Read an article (inline mode).** Click a lesson title, e.g.
*"The Prompt Engineer's Toolkit."* You'll see normal article text with
interactive widgets dropped between paragraphs. Try them as you read:

- Pick an answer and click **Check answer** — the widget locks in, colors your
  choices green/red, and shows an explanation. There's no score here; it's just
  to help you learn.
- In **PromptBuilder**, click the Role/Context/Task/Format blocks to assemble a
  prompt and watch it build up in the workspace.
- In **PromptSimulator**, type a prompt and press Enter — you'll get a canned
  reply that changes based on the keywords you used.
- In **SpotTheHallucination**, click the sentences you think are fabricated,
  then submit.

**2. Take the test (test mode).** From a lesson (or the home page) click
**Take the test.** Now the same kinds of widgets run as a graded quiz:

- A **progress bar** shows how far along you are.
- Each question must be answered before **Next** unlocks.
- The last question's button reads **Finish**.
- You then see a **results screen** with your percentage, points earned vs.
  possible, and how many questions you got fully correct. You can **Retake** or
  jump to your history.

**3. Check your progress.** Click **Progress** in the nav (or "View history"
from a result). You'll see a best-score card per lesson and a timestamped log
of every attempt. Scores persist across page reloads and browser sessions
because they're saved to localStorage. There's a **Clear history** button
(with a confirmation) if you want to reset.

**What you should expect to happen:** answering always gives immediate visual
feedback (color + explanation); inline widgets never affect your score; test
widgets always do; and your test results are still there after you refresh.

---

## How this maps to the assessment criteria

- **Functionality — components work in both modes.** Every one of the 10
  widgets renders from the same component in inline and test mode, switched by
  a single `mode` prop. The test runner proves this by rendering them through a
  registry with no per-type special-casing.
- **Variety — at least 5 component types.** There are **10**: five basic
  (MultipleChoice, MatchPairs, FillTheBlank, TrueFalse, OrderSteps) and five
  advanced/AI-specific (CaseStudy, PromptSimulator, SpotTheHallucination,
  PromptBuilder, PromptDiff).
- **UX — pleasant to use, clear feedback.** Consistent card styling via a
  shared shell, full light/dark theming, color-coded correct/partial/incorrect
  states, per-answer explanations, a progress bar, and answer-gated navigation
  so you can't accidentally skip ahead.
- **Content — useful articles, seamless interactivity.** Two lessons (anatomy
  of a prompt; the prompt engineer's toolkit) teach real concepts, with widgets
  embedded directly between paragraphs rather than bolted on at the end.
- **Creativity — interesting custom components.** Beyond the basics, the
  AI-specific widgets are purpose-built for this domain — a keyword-driven
  prompt simulator, hallucination spotting, a block-based prompt builder, and
  **PromptDiff**, which teaches *why* a prompt edit helps by having you identify
  the specific improvements applied.
- **Code — reusable architecture.** One prop contract, one shared shell, two
  registries (widgets and lessons), shared scoring helpers, and clean
  separation between pages, state, widgets, and content. Adding a widget or a
  lesson is a small, well-defined change.
