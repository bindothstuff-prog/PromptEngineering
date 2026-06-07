/**
 * Test-mode question set for Lesson Two — exercises every widget type.
 * Each entry: { id, type, data } where type → widget key in the registry.
 */
export const lessonTwoTest = [
  {
    id: 'l2-q1',
    type: 'TrueFalse',
    data: {
      statement:
        'Assigning the model a role (e.g. "You are a tax lawyer") can change the style and depth of its answer.',
      answer: true,
      explanation:
        'A role primes the model toward relevant vocabulary, tone, and assumptions — a simple but powerful lever.',
      feedback: {
        correct: 'Correct — role priming is one of the cheapest quality wins.',
        incorrect:
          'It does matter — a role steers tone, depth, and vocabulary.',
      },
    },
  },
  {
    id: 'l2-q2',
    type: 'FillTheBlank',
    data: {
      question: 'Complete the prompt-engineering vocabulary.',
      segments: [
        'Giving the model one or more worked examples is called ',
        { id: 'b1', answers: ['few-shot', 'few shot', 'fewshot'], width: 10 },
        ' prompting, while giving none is called ',
        { id: 'b2', answers: ['zero-shot', 'zero shot', 'zeroshot'], width: 10 },
        ' prompting.',
      ],
      feedback: {
        correct: 'Exactly — few-shot vs. zero-shot.',
        incorrect: 'The terms are "few-shot" (with examples) and "zero-shot" (none).',
      },
    },
  },
  {
    id: 'l2-q3',
    type: 'MatchPairs',
    data: {
      question: 'Match each prompt component to its job.',
      terms: [
        { id: 'role', label: 'Role' },
        { id: 'context', label: 'Context' },
        { id: 'task', label: 'Task' },
        { id: 'format', label: 'Format' },
      ],
      definitions: [
        { id: 'd-task', label: 'What you want done' },
        { id: 'd-role', label: 'The persona to adopt' },
        { id: 'd-format', label: 'How the output should be shaped' },
        { id: 'd-context', label: 'Background facts to use' },
      ],
      solution: {
        role: 'd-role',
        context: 'd-context',
        task: 'd-task',
        format: 'd-format',
      },
      feedback: {
        correct: 'All four matched — you know the anatomy cold.',
        incorrect: 'Review the four components and try again.',
      },
    },
  },
  {
    id: 'l2-q4',
    type: 'OrderSteps',
    data: {
      question: 'Put these prompt-writing steps in a sensible order.',
      items: [
        { id: 's-refine', label: 'Refine based on the output' },
        { id: 's-goal', label: 'Define your goal and audience' },
        { id: 's-draft', label: 'Draft the prompt with role, context, task, format' },
        { id: 's-test', label: 'Test the prompt on the model' },
      ],
      solution: ['s-goal', 's-draft', 's-test', 's-refine'],
      feedback: {
        correct: 'That is the iterative loop in a nutshell.',
        incorrect: 'Think: goal → draft → test → refine.',
      },
    },
  },
  {
    id: 'l2-q5',
    type: 'SpotTheHallucination',
    data: {
      question: 'Click the statements that look like AI hallucinations.',
      intro: 'An AI wrote this short bio. Two claims are fabricated.',
      segments: [
        { text: 'Ada Lovelace was a 19th-century mathematician. ' },
        {
          id: 'h1',
          text: 'She is widely regarded as the first computer programmer.',
          hallucination: false,
        },
        { text: ' ' },
        {
          id: 'h2',
          text: 'In 1971 she won the Nobel Prize in Physics for her work on engines.',
          hallucination: true,
        },
        { text: ' She worked with Charles Babbage on the Analytical Engine. ' },
        {
          id: 'h3',
          text: 'Her notes contain an algorithm for computing Bernoulli numbers.',
          hallucination: false,
        },
        { text: ' ' },
        {
          id: 'h4',
          text: 'She also founded the city of Manchester in 1840.',
          hallucination: true,
        },
      ],
      feedback: {
        correct: 'Both fabrications caught — the Nobel and founding Manchester.',
        incorrect:
          'The two false claims are the 1971 Nobel Prize and founding Manchester.',
      },
    },
  },
  {
    id: 'l2-q6',
    type: 'CaseStudy',
    data: {
      instruction: 'Rewrite this weak prompt into a strong one.',
      scenario: 'You want a marketing email for a new running shoe.',
      badPrompt: 'Write an email about our shoe.',
      minWords: 12,
      passMark: 3,
      criteria: [
        {
          id: 'role',
          label: 'Assigns a role or persona',
          keywords: ['you are', 'act as', 'as a', 'expert', 'copywriter', 'marketer'],
        },
        {
          id: 'audience',
          label: 'Names a target audience',
          keywords: ['audience', 'customer', 'runner', 'beginner', 'athlete', 'for '],
        },
        {
          id: 'format',
          label: 'Specifies an output format',
          keywords: ['format', 'subject line', 'paragraph', 'bullet', 'words', 'tone', 'length'],
        },
        {
          id: 'context',
          label: 'Provides product context',
          keywords: ['feature', 'benefit', 'lightweight', 'cushion', 'price', 'because', 'designed'],
        },
      ],
      feedback: {
        correct: 'Strong rewrite — role, audience, format, and context all present.',
        incorrect:
          'Add the missing pieces: a role, a target audience, an output format, and product context.',
      },
    },
  },
  {
    id: 'l2-q7',
    type: 'PromptBuilder',
    data: {
      question: 'Assemble a complete prompt using all four components.',
      categories: [
        {
          key: 'role',
          label: 'Role',
          blocks: [
            { id: 'r1', text: 'You are a senior travel writer.' },
            { id: 'r2', text: 'You are a helpful tutor.' },
          ],
        },
        {
          key: 'context',
          label: 'Context',
          blocks: [
            { id: 'c1', text: 'The reader is a first-time visitor to Tokyo.' },
            { id: 'c2', text: 'They have three days and a modest budget.' },
          ],
        },
        {
          key: 'task',
          label: 'Task',
          blocks: [
            { id: 't1', text: 'Write a day-by-day itinerary.' },
            { id: 't2', text: 'Recommend neighbourhoods to stay in.' },
          ],
        },
        {
          key: 'format',
          label: 'Format',
          blocks: [
            { id: 'f1', text: 'Use a numbered list, one line per item.' },
            { id: 'f2', text: 'Keep it under 200 words.' },
          ],
        },
      ],
      feedback: {
        correct: 'Complete — role, context, task, and format all included.',
        incorrect: 'A complete prompt needs all four: role, context, task, and format.',
      },
    },
  },
  {
    id: 'l2-q8',
    type: 'PromptSimulator',
    data: {
      question: 'Practice: get the assistant to produce a formatted itinerary.',
      intro: "I'm a simulated assistant. Try asking me for a travel plan.",
      goalKeywords: ['itinerary', 'list'],
      goalMode: 'all',
      goalHint:
        'Ask for an "itinerary" AND specify a "list" format to satisfy the goal.',
      rules: [
        {
          keywords: ['itinerary', 'list'],
          response:
            'Day 1: Asakusa & Senso-ji.\nDay 2: Shibuya & Harajuku.\nDay 3: Akihabara & Ueno.',
        },
        {
          keywords: ['itinerary'],
          response:
            'Sure — I can plan a trip. What format would you like the itinerary in?',
        },
        {
          keywords: ['hello', 'hi'],
          response: 'Hello! Ask me to plan something for you.',
        },
      ],
      fallback:
        "I'm not sure what you need. Try asking for an itinerary as a list.",
      feedback: {
        correct: 'Nice — specifying both the task and the format got a clean, structured answer.',
      },
    },
  },
  {
    id: 'l2-q9',
    type: 'PromptDiff',
    data: {
      question:
        'Which improvements turned the first prompt into the second?',
      before: 'Explain recursion.',
      after:
        'You are a patient CS tutor. Explain recursion to a complete beginner using a single everyday analogy, then a short code example in Python. Keep it under 150 words.',
      improvements: [
        {
          id: 'role',
          label: 'Added a role ("patient CS tutor")',
          applied: true,
          why: 'The role sets an appropriate teaching tone and depth.',
        },
        {
          id: 'audience',
          label: 'Specified the audience ("complete beginner")',
          applied: true,
          why: 'Naming the audience calibrates the complexity of the explanation.',
        },
        {
          id: 'constraints',
          label: 'Added concrete constraints (analogy + Python example, <150 words)',
          applied: true,
          why: 'Specific constraints make the output predictable and usable.',
        },
        {
          id: 'persona-reader',
          label: 'Asked the model to rate its own confidence',
          applied: false,
        },
        {
          id: 'multilingual',
          label: 'Requested multiple languages',
          applied: false,
        },
      ],
      feedback: {
        correct:
          'Spot on — role, audience, and constraints were all added.',
        incorrect:
          'The three real moves are role, audience, and concrete constraints. The other two were never asked for.',
      },
    },
  },
]
