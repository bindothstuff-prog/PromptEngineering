import TrueFalse from '../../components/assessments/TrueFalse/TrueFalse.jsx'
import FillTheBlank from '../../components/assessments/FillTheBlank/FillTheBlank.jsx'
import MatchPairs from '../../components/assessments/MatchPairs/MatchPairs.jsx'
import OrderSteps from '../../components/assessments/OrderSteps/OrderSteps.jsx'
import SpotTheHallucination from '../../components/assessments/SpotTheHallucination/SpotTheHallucination.jsx'
import CaseStudy from '../../components/assessments/CaseStudy/CaseStudy.jsx'
import PromptBuilder from '../../components/assessments/PromptBuilder/PromptBuilder.jsx'
import PromptSimulator from '../../components/assessments/PromptSimulator/PromptSimulator.jsx'
import PromptDiff from '../../components/assessments/PromptDiff/PromptDiff.jsx'

const log = (label) => (r) => console.log(label, r)

/**
 * LessonTwo — a tour of every interactive widget type, embedded inline.
 * Inline mode = autonomous, immediate feedback, no aggregate scoring.
 */
function LessonTwo() {
  return (
    <article>
      <h1>The Prompt Engineer's Toolkit</h1>
      <p>
        Lesson one covered the anatomy of a prompt. This lesson is hands-on: a
        tour of the techniques that separate good prompts from lucky ones, with
        an interactive exercise for each idea. Try them all — nothing here is
        graded, so experiment freely.
      </p>

      <h2>Roles change everything</h2>
      <p>
        The fastest way to shift an answer's tone and depth is to tell the model
        who to be. Same question, different role, very different output.
      </p>
      <TrueFalse
        mode="inline"
        data={{
          statement:
            'Telling a model "You are a patient kindergarten teacher" will tend to simplify its explanations.',
          answer: true,
          explanation:
            'Role priming nudges vocabulary, tone, and assumed audience all at once.',
          feedback: {
            correct: 'Right — the role sets the register of the whole reply.',
            incorrect: 'It does — a teaching role pushes toward simpler language.',
          },
        }}
        onAnswer={log('l2 truefalse')}
      />

      <h2>Zero-shot vs. few-shot</h2>
      <p>
        When you give the model worked examples, you anchor its sense of what a
        good answer looks like. The vocabulary for this is worth memorising.
      </p>
      <FillTheBlank
        mode="inline"
        data={{
          segments: [
            'Showing the model examples is ',
            { id: 'b1', answers: ['few-shot', 'few shot'], width: 10 },
            ' prompting; showing none is ',
            { id: 'b2', answers: ['zero-shot', 'zero shot'], width: 10 },
            ' prompting.',
          ],
          feedback: {
            correct: 'Exactly right.',
            incorrect: 'Few-shot = with examples, zero-shot = without.',
          },
        }}
        onAnswer={log('l2 fill')}
      />

      <h2>Know the components</h2>
      <p>Match each building block to the job it does in a prompt.</p>
      <MatchPairs
        mode="inline"
        data={{
          question: 'Connect each component to its purpose.',
          terms: [
            { id: 'role', label: 'Role' },
            { id: 'task', label: 'Task' },
            { id: 'format', label: 'Format' },
          ],
          definitions: [
            { id: 'd-format', label: 'Shape of the output' },
            { id: 'd-role', label: 'Persona to adopt' },
            { id: 'd-task', label: 'What to actually do' },
          ],
          solution: { role: 'd-role', task: 'd-task', format: 'd-format' },
          feedback: {
            correct: 'All matched.',
            incorrect: 'Re-check the pairings and try again.',
          },
        }}
        onAnswer={log('l2 match')}
      />

      <h2>Prompting is iterative</h2>
      <p>
        You rarely nail a prompt on the first try. The workflow is a loop — put
        these steps in order.
      </p>
      <OrderSteps
        mode="inline"
        data={{
          question: 'Order the prompt-iteration steps.',
          items: [
            { id: 's-test', label: 'Test it on the model' },
            { id: 's-goal', label: 'Clarify the goal' },
            { id: 's-refine', label: 'Refine from the result' },
            { id: 's-draft', label: 'Draft the prompt' },
          ],
          solution: ['s-goal', 's-draft', 's-test', 's-refine'],
          feedback: {
            correct: 'That is the loop.',
            incorrect: 'Goal → draft → test → refine.',
          },
        }}
        onAnswer={log('l2 order')}
      />

      <h2>Watch for hallucinations</h2>
      <p>
        Models state false things with total confidence. Critical reading is
        part of the job. Click the fabricated claims below.
      </p>
      <SpotTheHallucination
        mode="inline"
        data={{
          intro: 'A model wrote this about the Eiffel Tower:',
          segments: [
            { text: 'The Eiffel Tower is in Paris. ' },
            {
              id: 's1',
              text: 'It was completed in 1889.',
              hallucination: false,
            },
            { text: ' ' },
            {
              id: 's2',
              text: 'It was originally built in Rome and moved to France.',
              hallucination: true,
            },
            { text: ' It is made of iron. ' },
            {
              id: 's3',
              text: 'It is repainted roughly every seven years.',
              hallucination: false,
            },
          ],
          feedback: {
            correct: 'Good eye — the "built in Rome" claim is the fabrication.',
            incorrect: 'The false claim is that it was built in Rome.',
          },
        }}
        onAnswer={log('l2 spot')}
      />

      <h2>Fix a weak prompt</h2>
      <p>Here is a vague prompt. Rewrite it to be specific and complete.</p>
      <CaseStudy
        mode="inline"
        data={{
          instruction: 'Improve this prompt.',
          badPrompt: 'Tell me about Python.',
          minWords: 10,
          passMark: 2,
          criteria: [
            {
              id: 'role',
              label: 'Adds a role or audience',
              keywords: ['you are', 'as a', 'beginner', 'for ', 'audience'],
            },
            {
              id: 'scope',
              label: 'Narrows the topic/scope',
              keywords: ['specifically', 'focus', 'only', 'list', 'compare', 'example'],
            },
            {
              id: 'format',
              label: 'Requests a format',
              keywords: ['format', 'bullet', 'steps', 'table', 'words', 'paragraph'],
            },
          ],
          feedback: {
            correct: 'Much stronger — specific and well-scoped.',
            incorrect: 'Add a role/audience, narrow the topic, and request a format.',
          },
        }}
        onAnswer={log('l2 case')}
      />

      <h2>Read the diff</h2>
      <p>
        Improving a prompt is a set of specific moves, not vibes. Compare these
        two versions and identify exactly which improvements were applied.
      </p>
      <PromptDiff
        mode="inline"
        data={{
          before: 'Write a post about our app.',
          after:
            'You are a social media manager. Write a 3-sentence LinkedIn post announcing our budgeting app to young professionals. Use an upbeat tone and end with a call to action.',
          improvements: [
            {
              id: 'role',
              label: 'Added a role ("social media manager")',
              applied: true,
              why: 'The role primes the model with relevant voice and expertise.',
            },
            {
              id: 'audience',
              label: 'Named a target audience ("young professionals")',
              applied: true,
              why: 'Audience shapes vocabulary, examples, and framing.',
            },
            {
              id: 'format',
              label: 'Specified length and platform (3 sentences, LinkedIn)',
              applied: true,
              why: 'Concrete format constraints make the output usable as-is.',
            },
            {
              id: 'examples',
              label: 'Provided a worked example (few-shot)',
              applied: false,
            },
            {
              id: 'language',
              label: 'Asked for the output in another language',
              applied: false,
            },
          ],
          feedback: {
            correct:
              'Exactly — role, audience, and format were added; no example or translation was involved.',
            incorrect:
              'Three real moves were made: role, audience, and format. The example and translation options are distractors.',
          },
        }}
        onAnswer={log('l2 diff')}
      />

      <h2>Build a prompt from parts</h2>
      <p>Click blocks to assemble a complete, well-structured prompt.</p>
      <PromptBuilder
        mode="inline"
        data={{
          question: 'Assemble a prompt with all four components.',
          categories: [
            {
              key: 'role',
              label: 'Role',
              blocks: [{ id: 'r1', text: 'You are a nutrition coach.' }],
            },
            {
              key: 'context',
              label: 'Context',
              blocks: [
                { id: 'c1', text: 'The user is vegetarian and trains daily.' },
              ],
            },
            {
              key: 'task',
              label: 'Task',
              blocks: [{ id: 't1', text: 'Suggest a high-protein meal plan.' }],
            },
            {
              key: 'format',
              label: 'Format',
              blocks: [{ id: 'f1', text: 'Present it as a 3-meal table.' }],
            },
          ],
          feedback: {
            correct: 'Complete prompt — all four parts included.',
            incorrect: 'Include a block from every category.',
          },
        }}
        onAnswer={log('l2 builder')}
      />

      <h2>Try it live</h2>
      <p>
        This sandbox runs on a tiny rule set, not a real model — but it shows how
        specificity changes the output. Ask it for an itinerary as a list.
      </p>
      <PromptSimulator
        mode="inline"
        data={{
          intro: "I'm a demo assistant. Ask me to plan a trip.",
          goalKeywords: ['itinerary', 'list'],
          goalMode: 'all',
          goalHint: 'Ask for an "itinerary" as a "list".',
          rules: [
            {
              keywords: ['itinerary', 'list'],
              response:
                'Day 1: Old Town.\nDay 2: Museums.\nDay 3: Coast.',
            },
            {
              keywords: ['itinerary'],
              response: 'Happy to help — what format should the itinerary take?',
            },
          ],
          fallback: 'Try asking for an itinerary as a list.',
          feedback: {
            correct: 'See how naming the format produced a clean structure?',
          },
        }}
        onAnswer={log('l2 sim')}
      />

      <p style={{ marginTop: '2rem' }}>
        That is the whole toolkit. Ready to be scored on it? The test pulls one
        of each into a sequential quiz.
      </p>
    </article>
  )
}

export default LessonTwo
