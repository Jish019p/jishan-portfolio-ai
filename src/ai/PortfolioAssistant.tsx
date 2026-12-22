
import { useEffect, useMemo, useRef, useState } from 'react';
import './PortfolioAssistant.css';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type Knowledge = {
  profile?: Record<string, any>;
  current_work?: Record<string, any>;
  major_projects?: Array<Record<string, any>>;
  technical_skills?: Record<string, any>;
  engineering_highlights?: Record<string, any>;
  repositories?: Array<Record<string, any>>;
  recent_activity?: Array<Record<string, any>>;
  assistant_architecture?: Record<string, any>;
  answering_rules?: string[];
  data_scope?: string;
  interpretation_rule?: string;
  [key: string]: any;
};

type KnowledgeDocument = {
  title: string;
  content: string;
  keywords: string[];
};

const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';

const INITIAL_MESSAGE: Message = {
  role: 'assistant',
  content:
    "Hi! I'm Jishan's portfolio AI. Ask me about his projects, engineering experience, technologies or recent public GitHub activity.",
};

const fallbackKnowledge: Knowledge = {
  profile: {
    name: 'Jishan Ansari',
    github: 'https://github.com/Jish019p',
    location: 'Indore, Madhya Pradesh, India',
    headline:
      'Backend and data infrastructure engineer focused on Python, FastAPI, digital forensics, evidence processing, search infrastructure and AI workflows.',
    education: {
      degree:
        'Bachelor of Technology in Computer Science and Information Technology',
      graduation_year: 2026,
      institution: 'Chameli Devi Group of Institutions (CDGI), Indore',
      cgpa: '7.9',
    },
  },

  current_work: {
    summary:
      "Jishan's documented recent engineering focus is digital-forensics backend and data infrastructure.",
    areas: [
      {
        name: 'Forensic evidence ingestion',
        details:
          'Backend workflows for UFDR, AD1 and E01 evidence, including upload handling, worker queues, parsing and indexing.',
      },
      {
        name: 'AD1 integration',
        details:
          'AD1 reader and ingestion pipeline, parser registry, normalization into unified artifact records, and upload handling for .ad1/.ad2 segments.',
      },
      {
        name: 'E01 integration',
        details:
          'E01 upload support, segment validation, E01 worker and parser integration, including Android-oriented parser wrappers.',
      },
      {
        name: 'DAS / data access services',
        details:
          'Data-access query, service and route modules for retrieving forensic data.',
      },
      {
        name: 'Search infrastructure',
        details:
          'OpenSearch indexing, mappings, artifact queries, aggregation and ingestion performance tuning.',
      },
    ],
    status_caveat:
      'These are documented engineering focus areas, not a live task tracker.',
  },

  major_projects: [
    {
      name: 'OSINT Management / Digital Investigation Platform',
      summary:
        'A backend platform for investigation workflows, case management, evidence processing, searchable intelligence and structured artifact access.',
      known_stack: [
        'Python',
        'FastAPI',
        'SQLAlchemy (async)',
        'PostgreSQL',
        'OpenSearch',
        'RabbitMQ',
        'Redis',
        'Docker',
        'React',
        'TypeScript',
        'Tailwind CSS',
      ],
      capabilities_documented: [
        'Case-management and resource-management APIs',
        'UFDR, AD1 and E01 evidence ingestion workflows',
        'Artifact parsing and normalization',
        'Search and aggregation over forensic artifacts',
        'Background worker orchestration using RabbitMQ',
        'Data-access services and query APIs',
      ],
    },
    {
      name: 'AD1 forensic integration',
      summary:
        'AD1 evidence ingestion support, including an AD1 reader, worker pipeline, parser registry, normalizer and upload-service integration for AD1/AD2 segments.',
      known_stack: ['Python', 'FastAPI', 'RabbitMQ', 'OpenSearch', 'Docker'],
    },
    {
      name: 'E01 forensic integration',
      summary:
        'E01 evidence upload and processing support, including segment validation, worker consumption and parser integration.',
      known_stack: ['Python', 'FastAPI', 'RabbitMQ', 'OpenSearch', 'Docker'],
    },
  ],

  technical_skills: {
    languages: ['Python', 'JavaScript', 'TypeScript', 'SQL'],
    backend: [
      'FastAPI',
      'Django',
      'Django REST Framework',
      'Node.js',
      'Express.js',
      'SQLAlchemy',
      'Pydantic',
    ],
    frontend: ['React', 'HTML', 'CSS', 'Tailwind CSS', 'Vite'],
    databases_and_search: [
      'PostgreSQL',
      'MongoDB',
      'OpenSearch',
      'Redis',
      'Neo4j',
    ],
    infrastructure_and_messaging: [
      'Docker',
      'RabbitMQ',
      'Nginx',
      'Git',
      'GitHub Actions',
    ],
    data_and_ai: [
      'NumPy',
      'Pandas',
      'LangChain',
      'LangGraph',
      'MCP',
      'LLM integration',
    ],
    digital_forensics: [
      'UFDR',
      'AD1',
      'E01',
      'Cellebrite UFED',
      'Cellebrite Reader',
      'FTK Imager',
      'Autopsy',
      'Magnet AXIOM',
      'Oxygen',
      'ALEAPP',
    ],
  },

  answering_rules: [
    'Only state personal facts supported by the supplied knowledge.',
    'Do not invent challenges, responsibilities, achievements or project features.',
    'A technology listed under technical skills does not prove that it was used in a particular project.',
    'Do not treat public commits as proof of completed or deployed work.',
  ],
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of',
  'in', 'on', 'for', 'and', 'or', 'with', 'his', 'her',
  'he', 'she', 'it', 'this', 'that', 'what', 'how', 'why',
  'when', 'where', 'who', 'does', 'did', 'do', 'has', 'have',
  'had', 'can', 'could', 'would', 'should', 'about', 'tell',
  'me', 'explain', 'please', 'jishan', 'him', 'they',
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function flattenKnowledge(value: unknown, prefix = ''): string[] {
  if (value === null || value === undefined) return [];

  if (typeof value === 'string' || typeof value === 'number') {
    return [`${prefix}: ${String(value)}`];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      flattenKnowledge(item, `${prefix} ${index + 1}`)
    );
  }

  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, item]) =>
        flattenKnowledge(item, prefix ? `${prefix} ${key}` : key)
    );
  }

  return [];
}

function buildKnowledgeDocuments(
  knowledge: Knowledge
): KnowledgeDocument[] {
  const documents: KnowledgeDocument[] = [];

  const addDocument = (title: string, content: unknown) => {
    const text = flattenKnowledge(content, title).join('\n').trim();

    if (!text) return;

    documents.push({
      title,
      content: text,
      keywords: tokenize(`${title} ${text}`),
    });
  };

  addDocument('Profile and education', knowledge.profile);
  addDocument('Documented current engineering work', knowledge.current_work);
  addDocument('Technical skills', knowledge.technical_skills);
  addDocument('Engineering highlights', knowledge.engineering_highlights);
  addDocument('Assistant architecture', knowledge.assistant_architecture);
  addDocument('Portfolio answering rules', knowledge.answering_rules);
  addDocument('Portfolio data scope', knowledge.data_scope);
  addDocument('Portfolio interpretation rules', knowledge.interpretation_rule);

  (knowledge.major_projects || []).forEach((project, index) => {
    addDocument(
      `Project ${index + 1}: ${project.name || 'Unnamed project'}`,
      project
    );
  });

  addDocument('Public GitHub repositories', knowledge.repositories);
  addDocument('Recent public GitHub activity', knowledge.recent_activity);

  return documents;
}

function retrieveKnowledge(
  question: string,
  documents: KnowledgeDocument[],
  limit = 6
): KnowledgeDocument[] {
  const queryTokens = tokenize(question);

  if (!queryTokens.length) return [];

  const exactTerms = [
    'ad1',
    'ad2',
    'e01',
    'ufdr',
    'rabbitmq',
    'opensearch',
    'pandas',
    'fastapi',
    'osint',
    'das',
    'webgpu',
    'webllm',
  ];

  const scored = documents.map((document) => {
    let score = 0;
    const titleTokens = tokenize(document.title);
    const contentTokens = new Set(document.keywords);

    for (const token of queryTokens) {
      if (contentTokens.has(token)) score += 1;
      if (titleTokens.includes(token)) score += 3;
    }

    const lowerQuestion = question.toLowerCase();
    const lowerContent = document.content.toLowerCase();

    for (const term of exactTerms) {
      if (
        lowerQuestion.includes(term) &&
        lowerContent.includes(term)
      ) {
        score += 4;
      }
    }

    return { document, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.document);
}

function getProject(
  knowledge: Knowledge,
  pattern: RegExp
): Record<string, any> | undefined {
  return knowledge.major_projects?.find((project) =>
    pattern.test(`${project.name || ''} ${project.summary || ''}`)
  );
}

/* -------------------------------------------------------
   DETERMINISTIC ANSWERS
   These questions should not depend on LLM retrieval.
------------------------------------------------------- */

function answerTechnologies(knowledge: Knowledge): string {
  const skills = knowledge.technical_skills || {};

  const categories: Array<[string, unknown]> = [
    ['Programming languages', skills.languages],
    ['Backend', skills.backend],
    ['Frontend', skills.frontend],
    ['Databases and search', skills.databases_and_search],
    ['Infrastructure and messaging', skills.infrastructure_and_messaging],
    ['Data and AI', skills.data_and_ai],
    ['Digital forensics', skills.digital_forensics],
  ];

  const sections = categories
    .filter(([, values]) => Array.isArray(values) && values.length > 0)
    .map(([label, values]) => {
      return `**${label}:** ${(values as string[]).join(', ')}`;
    });

  const projects = (knowledge.major_projects || [])
    .filter((project) => Array.isArray(project.known_stack))
    .map(
      (project) =>
        `**${project.name}:** ${project.known_stack.join(', ')}`
    );

  return [
    'Jishan’s documented technical skills include:',
    '',
    ...sections,
    '',
    '**Technologies documented in project stacks:**',
    ...projects,
    '',
    'Note: The skills list records technologies he knows. It does not mean every listed technology was used in every project.',
  ].join('\n');
}

function answerCurrentWork(knowledge: Knowledge): string {
  const work = knowledge.current_work;

  if (!work) {
    return 'The current-work details are not available in the loaded portfolio knowledge.';
  }

  const areas = Array.isArray(work.areas)
    ? work.areas
        .map(
          (area: Record<string, any>) =>
            `- **${area.name}:** ${area.details}`
        )
        .join('\n')
    : '';

  return [
    work.summary || 'Jishan’s documented engineering focus includes:',
    '',
    areas,
    '',
    work.status_caveat ||
      'These are documented work areas, not a live task tracker.',
  ].join('\n');
}

function answerForensics(knowledge: Knowledge): string {
  const projects = knowledge.major_projects || [];

  const osint = getProject(knowledge, /osint|digital investigation/i);
  const ad1 = getProject(knowledge, /\bad1\b/i);
  const e01 = getProject(knowledge, /\be01\b/i);

  const lines: string[] = [
    'Jishan’s documented digital-forensics work focuses on backend evidence ingestion, processing, parsing and searchable artifact access.',
    '',
  ];

  if (osint) {
    lines.push(
      `**${osint.name}**`,
      osint.summary || '',
      '',
      'Documented capabilities:',
      ...(osint.capabilities_documented || []).map(
        (item: string) => `- ${item}`
      ),
      ''
    );
  }

  if (ad1) {
    lines.push(
      `**${ad1.name}**`,
      ad1.summary || '',
      ...(ad1.documented_details || []).map(
        (item: string) => `- ${item}`
      ),
      ''
    );
  }

  if (e01) {
    lines.push(
      `**${e01.name}**`,
      e01.summary || '',
      ...(e01.documented_details || []).map(
        (item: string) => `- ${item}`
      ),
      ''
    );
  }

  if (!osint && !ad1 && !e01 && projects.length === 0) {
    return 'The loaded portfolio knowledge does not contain detailed digital-forensics project records.';
  }

  lines.push(
    'The documented work describes engineering implementation. It does not establish additional claims about investigations, law-enforcement outcomes or production deployment.'
  );

  return lines.filter(Boolean).join('\n');
}


function getDeterministicAnswer(
  question: string,
  knowledge: Knowledge
): string | null {
  const q = question.toLowerCase();

  // Project-specific technology questions must come first.
  const asksProjectTechnologies =
    /\b(technolog(?:y|ies)|tech stack|stack|tools|frameworks|libraries)\b/.test(q) &&
    /\b(osint|blackhole|ad1|e01|forensic|forensics|digital investigation)\b/.test(q);

  if (asksProjectTechnologies) {
    const project = getProject(
      knowledge,
      /\bosint\b|digital investigation/i
    );

    const blackhole = getProject(knowledge, /blackhole/i);
    const ad1 = getProject(knowledge, /\bad1\b/i);
    const e01 = getProject(knowledge, /\be01\b/i);

    const selected = [
      { pattern: /\bblackhole\b/i, project: blackhole },
      { pattern: /\bad1\b/i, project: ad1 },
      { pattern: /\be01\b/i, project: e01 },
      { pattern: /\bosint\b|digital investigation/i, project },
    ].find((item) => item.pattern.test(q))?.project;

    if (selected?.known_stack) {
      return [
        `**${selected.name} — documented technology stack**`,
        '',
        selected.known_stack.join(', '),
        '',
        'This list comes from the project-specific stack recorded in the portfolio knowledge.',
      ].join('\n');
    }

    return 'I could not identify the specific project. Please mention OSINT, BlackHole, AD1 or E01.';
  }

  // General technology question.
  const asksTechnologies =
    /\b(technolog(?:y|ies)|tech stack|stack|tools|frameworks|libraries|programming languages)\b/.test(q);

  if (asksTechnologies) {
    return answerTechnologies(knowledge);
  }

  // Current work.
  const asksCurrentWork =
    /\b(current work|currently working|working on now|what is he working on|recent engineering focus)\b/.test(q);

  if (asksCurrentWork) {
    return answerCurrentWork(knowledge);
  }

  // Digital forensics.
  const asksForensics =
    /\b(digital forensics|forensic work|forensics work|forensic projects|forensics projects|evidence ingestion)\b/.test(q);

  if (asksForensics) {
    return answerForensics(knowledge);
  }

  return null;
}


function checkEvidenceBeforeGeneration(
  question: string,
  knowledge: Knowledge
): string | null {
  const q = question.toLowerCase();

  const asksPersonalChallenge =
    /\b(challenge|challenges|difficulty|difficulties|struggle|struggled|obstacle|obstacles)\b/.test(q);

  if (asksPersonalChallenge) {
    const documentedChallenges =
      knowledge.current_work?.challenges ||
      knowledge.major_projects?.some(
        (project) =>
          Array.isArray(project.challenges) && project.challenges.length
      );

    if (!documentedChallenges) {
      return (
        'The portfolio documents Jishan’s engineering implementation work, but it does not record the specific challenges he personally faced. I won’t present likely engineering difficulties as confirmed personal experiences.'
      );
    }
  }

  const asksTechnologyProjectUsage =
    /\b(pandas|numpy|langchain|langgraph|mcp)\b/.test(q) &&
    /\b(project|forensic|forensics|used|use|implemented|implementation|where|which)\b/.test(q);

  if (asksTechnologyProjectUsage) {
    const technology = [
      'pandas',
      'numpy',
      'langchain',
      'langgraph',
      'mcp',
    ].find((item) => q.includes(item));

    if (technology) {
      const projectEvidence = flattenKnowledge(
        knowledge.major_projects
      )
        .join(' ')
        .toLowerCase();

      const isDocumentedInProject =
        projectEvidence.includes(technology);

      const skillEvidence = flattenKnowledge(
        knowledge.technical_skills
      )
        .join(' ')
        .toLowerCase();

      if (
        skillEvidence.includes(technology) &&
        !isDocumentedInProject
      ) {
        return (
          `${technology} is listed in Jishan’s technical skills, but the available project descriptions do not identify a specific project where he used it.`
        );
      }
    }
  }

  const asksArchitecture =
    /\b(how were you built|how did you get built|how are you built|your architecture|your technology|how do you work|how were you created|how were you developed)\b/.test(q);

  if (asksArchitecture && !knowledge.assistant_architecture) {
    return (
      'The assistant’s implementation details are not present in the currently loaded portfolio knowledge. I can’t reliably describe its internal architecture from the available information.'
    );
  }

  const asksComparison =
    /\b(compare|comparison|difference|different|which is better|which was harder|which is more complex|complexity)\b/.test(q);

  if (
    asksComparison &&
    /\bad1\b/.test(q) &&
    /\be01\b/.test(q)
  ) {
    const ad1 = getProject(knowledge, /\bad1\b/i);
    const e01 = getProject(knowledge, /\be01\b/i);

    if (ad1 && e01) {
      return [
        '**AD1:**',
        ad1.summary || 'AD1 evidence ingestion support.',
        '',
        '**E01:**',
        e01.summary || 'E01 evidence ingestion support.',
        '',
        'The available information does not establish which integration was more complex or difficult, so I won’t rank them.',
      ].join('\n');
    }
  }

  return null;
}

function buildSystemPrompt(
  retrievedDocuments: KnowledgeDocument[],
  knowledge: Knowledge
): string {
  const evidence = retrievedDocuments
    .map(
      (document, index) =>
        `SOURCE ${index + 1}: ${document.title}\n${document.content}`
    )
    .join('\n\n');

  const globalRules = [
    'You are the portfolio assistant for Jishan Ansari.',
    'Use the supplied portfolio evidence as the authority for personal facts.',
    'Do not invent personal experiences, challenges, responsibilities or achievements.',
    'A technology in the skills list does not prove it was used in a particular project.',
    'Do not infer project complexity, difficulty or superiority.',
    'Do not claim something is deployed, production-ready or currently active unless the evidence says so.',
    'OpenSearch is a search and analytics engine, not a message queue.',
    'RabbitMQ is the documented message broker for background worker orchestration.',
    'Do not describe E01 as Android 1.',
    'Do not invent law-enforcement outcomes or investigation results.',
    'If a personal fact is unsupported, say it is not documented.',
    'Separate general technical explanations from facts about Jishan.',
    'Answer the current question, not an earlier question in the conversation.',
    'Keep answers concise and evidence-based.',
  ];

  const rules = [
    ...(knowledge.answering_rules || []),
    knowledge.interpretation_rule || '',
    knowledge.data_scope || '',
  ].filter(Boolean);

  return `
${globalRules.map((rule) => `- ${rule}`).join('\n')}

ADDITIONAL PORTFOLIO RULES:
${rules.map((rule) => `- ${rule}`).join('\n')}

RETRIEVED EVIDENCE:
${evidence || 'No matching portfolio evidence was retrieved.'}

Only use the retrieved evidence for personal claims.
If the evidence does not answer the question, say so.
`.trim();
}

function isFollowUpQuestion(question: string): boolean {
  return /\b(it|this|that|these|those|they|them|their|there|which one|what about|and then|why so|how so|tell me more|elaborate)\b/i.test(
    question
  );
}

export default function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const [knowledge, setKnowledge] = useState<Knowledge>(fallbackKnowledge);

  const [messages, setMessages] = useState<Message[]>([
    INITIAL_MESSAGE,
  ]);

  const [input, setInput] = useState('');

  const [modelStatus, setModelStatus] = useState<
    'idle' | 'loading' | 'ready' | 'unsupported' | 'error'
  >('idle');

  const [progress, setProgress] = useState('');
  const [sending, setSending] = useState(false);

  const engineRef = useRef<any>(null);
  const enginePromiseRef = useRef<Promise<any> | null>(null);
  const requestLockRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>([INITIAL_MESSAGE]);

  const knowledgeDocuments = useMemo(
    () => buildKnowledgeDocuments(knowledge),
    [knowledge]
  );

  function appendMessage(message: Message) {
    messagesRef.current = [...messagesRef.current, message];
    setMessages(messagesRef.current);
  }

  function clearConversation() {
    messagesRef.current = [INITIAL_MESSAGE];
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  }

  useEffect(() => {
    let cancelled = false;

    fetch(`${import.meta.env.BASE_URL}portfolio-knowledge.json`, {
      cache: 'no-store',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Knowledge file not found');
        }

        return response.json();
      })
      .then((data: Knowledge) => {
        if (!cancelled) {
          setKnowledge(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setKnowledge(fallbackKnowledge);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, sending]);

  async function loadModel() {
    if (engineRef.current) {
      return engineRef.current;
    }

    if (enginePromiseRef.current) {
      return enginePromiseRef.current;
    }

    if (!('gpu' in navigator)) {
      setModelStatus('unsupported');

      throw new Error(
        'This browser does not support WebGPU. Please use an up-to-date Chrome or Edge browser on a compatible device.'
      );
    }

    setModelStatus('loading');
    setProgress(
      'Preparing the AI model. The first download may be around 1 GB.'
    );
    const { CreateMLCEngine } = await import('@mlc-ai/web-llm');
    const initialization = (async () => {
      try {
        const engine = await CreateMLCEngine(MODEL_ID, {
          initProgressCallback: (report: {
            text?: string;
            progress?: number;
          }) => {
            setProgress(
              report.text ||
                `Loading model ${Math.round(
                  (report.progress || 0) * 100
                )}%`
            );
          },
        });

        engineRef.current = engine;
        setModelStatus('ready');
        setProgress('AI model ready in your browser.');

        return engine;
      } catch (error) {
        engineRef.current = null;
        setModelStatus('error');

        setProgress(
          error instanceof Error
            ? error.message
            : 'Could not load the local model.'
        );

        throw error;
      } finally {
        enginePromiseRef.current = null;
      }
    })();

    enginePromiseRef.current = initialization;

    return initialization;
  }

  async function sendMessage(text = input) {
    const question = text.trim();

    if (!question || requestLockRef.current) {
      return;
    }

    requestLockRef.current = true;
    setInput('');
    appendMessage({ role: 'user', content: question });
    setSending(true);

    try {
      // 1. Direct answers for known portfolio questions.
      const deterministicAnswer = getDeterministicAnswer(
        question,
        knowledge
      );

      if (deterministicAnswer) {
        appendMessage({
          role: 'assistant',
          content: deterministicAnswer,
        });
        return;
      }

      // 2. Check for unsupported personal claims.
      const evidenceCheck = checkEvidenceBeforeGeneration(
        question,
        knowledge
      );

      if (evidenceCheck) {
        appendMessage({
          role: 'assistant',
          content: evidenceCheck,
        });
        return;
      }

      // 3. Use previous context only for actual follow-up questions.
      const previousMessages = messagesRef.current.slice(0, -1);
      const previousUserQuestion = [...previousMessages]
        .reverse()
        .find((message) => message.role === 'user')?.content;

      const followUp = isFollowUpQuestion(question);

      const retrievalQuery =
        followUp && previousUserQuestion
          ? `${previousUserQuestion} ${question}`
          : question;

      const retrievedDocuments = retrieveKnowledge(
        retrievalQuery,
        knowledgeDocuments,
        6
      );

      if (retrievedDocuments.length === 0) {
        appendMessage({
          role: 'assistant',
          content:
            'I could not find relevant information about that in Jishan’s portfolio. If you are asking about a general technical concept, try asking it directly as a general question.',
        });
        return;
      }

      const engine = await loadModel();

      const systemPrompt = buildSystemPrompt(
        retrievedDocuments,
        knowledge
      );

      // Do not send unrelated previous answers to the model.
      const history = followUp
        ? previousMessages.slice(-2).map((message) => ({
            role: message.role,
            content: message.content,
          }))
        : [];

      const result = await engine.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          ...history,
          {
            role: 'user',
            content: question,
          },
        ],
        temperature: 0.2,
        max_tokens: 400,
      });

      const answer =
        result.choices?.[0]?.message?.content?.trim() ||
        'I could not generate an answer. Please try again.';

      appendMessage({
        role: 'assistant',
        content: answer,
      });
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : 'Unknown model error';

      appendMessage({
        role: 'assistant',
        content: `I couldn't generate a response: ${reason}`,
      });
    } finally {
      requestLockRef.current = false;
      setSending(false);
    }
  }

  return (
    <>
      <button
        className="portfolio-ai-launcher"
        onClick={() => setOpen((value) => !value)}
        aria-label="Open AI portfolio assistant"
      >
        <span className="portfolio-ai-launcher-dot" />
        Ask my AI
      </button>

      {open && (
        <section
          className="portfolio-ai-panel"
          aria-label="AI portfolio assistant"
        >
          <header className="portfolio-ai-header">
            <div>
              <strong>Jishan's AI Assistant</strong>
              <small>Runs locally in your browser · No account needed</small>
            </div>

            <div>
              <button
                onClick={clearConversation}
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                ↻
              </button>

              <button
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
              >
                ×
              </button>
            </div>
          </header>

          <div className="portfolio-ai-status">
            <span className={modelStatus === 'ready' ? 'is-ready' : ''} />

            {modelStatus === 'ready'
              ? 'AI ready'
              : modelStatus === 'loading'
                ? 'Loading AI model'
                : modelStatus === 'unsupported'
                  ? 'WebGPU unavailable'
                  : modelStatus === 'error'
                    ? 'Model error'
                    : 'AI model loads when you send your first question'}
          </div>

          {progress && modelStatus !== 'ready' && (
            <p className="portfolio-ai-progress">{progress}</p>
          )}

          <div className="portfolio-ai-messages">
            {messages.map((message, index) => (
              <div
                className={`portfolio-ai-message ${message.role}`}
                key={`${message.role}-${index}`}
              >
                {message.content}
              </div>
            ))}

            {sending && (
              <div className="portfolio-ai-message assistant">
                Thinking…
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="portfolio-ai-suggestions">
            <button
              onClick={() =>
                sendMessage('What is Jishan currently working on?')
              }
              disabled={sending}
            >
              Current work
            </button>

            <button
              onClick={() =>
                sendMessage('Explain his digital forensics work.')
              }
              disabled={sending}
            >
              Forensics projects
            </button>

            <button
              onClick={() =>
                sendMessage('What technologies does he use?')
              }
              disabled={sending}
            >
              Tech stack
            </button>
          </div>

          <form
            className="portfolio-ai-form"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage();
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about Jishan's work…"
              aria-label="Ask the portfolio assistant"
            />

            <button
              type="submit"
              disabled={!input.trim() || sending}
            >
              Send
            </button>
          </form>

          <p className="portfolio-ai-footnote">
            First visit downloads the model to this browser.
            WebGPU-compatible browser required.
          </p>
        </section>
      )}
    </>
  );
}
