/**
 * Test-mode question set for Lesson One.
 * Each entry: { id, type, data }
 *   type → widget key resolved by TestPage's registry.
 *   data → the widget's `data` prop (same shape used inline).
 */
export const lessonOneTest = [
  {
    id: 'l1-q1',
    type: 'MultipleChoice',
    data: {
      id: 'l1-q1',
      question:
        'Which element of a prompt tells the model WHO it should act as?',
      options: [
        { id: 'a', label: 'Task' },
        { id: 'b', label: 'Role' },
        { id: 'c', label: 'Format' },
        { id: 'd', label: 'Context' },
      ],
      correct: 'b',
      feedback: {
        correct:
          'Right. The Role (e.g. "You are a senior copywriter") primes the model with a persona and relevant expertise.',
        incorrect:
          'Not quite. The Role is the part that assigns a persona — like "You are a senior copywriter."',
      },
    },
  },
  {
    id: 'l1-q2',
    type: 'MultipleChoice',
    data: {
      id: 'l1-q2',
      question:
        'Select ALL the things that make a prompt more reliable.',
      options: [
        { id: 'a', label: 'Giving concrete context and constraints' },
        { id: 'b', label: 'Specifying the desired output format' },
        { id: 'c', label: 'Keeping it as vague as possible' },
        { id: 'd', label: 'Providing an example of a good answer' },
      ],
      correct: ['a', 'b', 'd'],
      multiple: true,
      feedback: {
        correct:
          'Exactly. Context, an explicit output format, and examples all reduce ambiguity and improve consistency.',
        incorrect:
          'Vagueness hurts reliability. The strong levers are context/constraints, an explicit format, and examples.',
      },
    },
  },
  {
    id: 'l1-q3',
    type: 'MultipleChoice',
    data: {
      id: 'l1-q3',
      question:
        'A prompt says: "Write something about dogs." What is its biggest weakness?',
      options: [
        { id: 'a', label: 'It is too long' },
        { id: 'b', label: 'It lacks a defined task, audience, and format' },
        { id: 'c', label: 'It uses the word "write"' },
        { id: 'd', label: 'Nothing — it is a great prompt' },
      ],
      correct: 'b',
      feedback: {
        correct:
          'Correct. "Something about dogs" gives the model no task boundary, no audience, and no format to aim for.',
        incorrect:
          'The issue is under-specification: no clear task, audience, or output format.',
      },
    },
  },
  {
    id: 'l1-q4',
    type: 'TrueFalse',
    data: {
      statement:
        'A good prompt should specify the desired output format (e.g. a numbered list or a table).',
      answer: true,
      explanation:
        'Naming the format removes a whole class of ambiguity and makes the result far easier to use as-is.',
      feedback: {
        correct: 'Right — format is one of the four core building blocks.',
        incorrect:
          'It should — specifying the format is a key reliability lever.',
      },
    },
  },
  {
    id: 'l1-q5',
    type: 'FillTheBlank',
    data: {
      question: 'Name the four building blocks of a strong prompt.',
      segments: [
        'A strong prompt sets a ',
        { id: 'b1', answers: ['role', 'persona'], width: 7 },
        ', supplies ',
        { id: 'b2', answers: ['context', 'background'], width: 8 },
        ', states the ',
        { id: 'b3', answers: ['task', 'goal'], width: 6 },
        ', and defines the ',
        { id: 'b4', answers: ['format', 'output format'], width: 8 },
        '.',
      ],
      feedback: {
        correct: 'Exactly — role, context, task, and format.',
        incorrect:
          'The four blocks are role, context, task, and format.',
      },
    },
  },
]
