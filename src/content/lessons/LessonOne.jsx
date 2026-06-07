import MultipleChoice from '../../components/assessments/MultipleChoice/MultipleChoice.jsx'

/**
 * LessonOne — an "article" written as a React component.
 * Standard HTML prose interspersed with interactive widgets in INLINE mode.
 * Inline widgets are autonomous: immediate feedback, no aggregate scoring.
 */
function LessonOne() {
  return (
    <article>
      <h1>Anatomy of a Good Prompt</h1>

      <p>
        A prompt is the instruction you give an AI model. The difference between
        a vague request and a precise one is the difference between a generic,
        forgettable answer and exactly the result you wanted. Most great prompts
        share the same four building blocks.
      </p>

      <h2>The four building blocks</h2>
      <p>
        Think of a strong prompt as having a <strong>Role</strong>, some{' '}
        <strong>Context</strong>, a clear <strong>Task</strong>, and a desired{' '}
        <strong>Format</strong>. The <em>Role</em> tells the model who to be
        (<code>You are a senior travel writer</code>). The <em>Context</em> gives
        it the facts it needs. The <em>Task</em> states what to actually do. The{' '}
        <em>Format</em> describes what the output should look like.
      </p>

      {/* INLINE WIDGET — single answer, autonomous, immediate feedback */}
      <MultipleChoice
        mode="inline"
        data={{
          id: 'l1-inline-1',
          question:
            'Which building block assigns the model a persona to write from?',
          options: [
            { id: 'a', label: 'Context' },
            { id: 'b', label: 'Role' },
            { id: 'c', label: 'Format' },
          ],
          correct: 'b',
          feedback: {
            correct:
              'Yes — the Role is the persona, like "You are a senior travel writer."',
            incorrect:
              'Close, but the persona is set by the Role block specifically.',
          },
        }}
        onAnswer={(r) => console.log('inline q1 →', r)}
      />

      <h2>Why specificity wins</h2>
      <p>
        Vague prompts force the model to guess. Every guess is a chance to drift
        away from what you actually needed. When you add concrete context,
        constraints, and an explicit output format, you remove ambiguity — and
        the answers get dramatically more consistent.
      </p>

      <p>
        Examples help too. Showing the model one good answer (a technique called{' '}
        <em>few-shot prompting</em>) anchors its sense of what "good" looks like.
      </p>

      {/* INLINE WIDGET — multiple answers, partial scoring demonstrated */}
      <MultipleChoice
        mode="inline"
        data={{
          id: 'l1-inline-2',
          question: 'Select every technique that improves reliability.',
          options: [
            { id: 'a', label: 'Adding constraints and context' },
            { id: 'b', label: 'Giving an example answer (few-shot)' },
            { id: 'c', label: 'Staying intentionally vague' },
            { id: 'd', label: 'Specifying the output format' },
          ],
          correct: ['a', 'b', 'd'],
          multiple: true,
          feedback: {
            correct:
              'Exactly right — context, examples, and an explicit format all sharpen results.',
            incorrect:
              'Vagueness is the odd one out. The other three all reduce ambiguity.',
          },
        }}
        onAnswer={(r) => console.log('inline q2 →', r)}
      />

      <h2>Putting it together</h2>
      <p>
        Compare <code>Write something about dogs</code> with{' '}
        <code>
          You are a veterinarian. Write a 100-word guide for new puppy owners on
          house-training, using a friendly, numbered-list format.
        </code>{' '}
        The second one names a role, gives context, states a precise task, and
        defines the format. That is the whole game.
      </p>

      <p>
        Ready to check what stuck? Take the short test for this lesson — same
        kinds of questions, but scored together with a progress bar and a final
        result.
      </p>
    </article>
  )
}

export default LessonOne
