
import { useEffect, useMemo, useRef, useState } from 'react';
import { CreateMLCEngine } from '@mlc-ai/web-llm';
import './PortfolioAssistant.css';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

type Knowledge = {
  schema_version?: number;
  generated_at?: string | null;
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
  note?: string;
  [key: string]: any;
};

type KnowledgeDocument = {
  title: string;
  content: string;
  keywords: string[];
};

const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';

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
    qualifications_and_experience: {
      certifications: ['Coursera certificate in Django REST Framework'],
      experience_summary:
        'Approximately six months of MERN-stack development, two paid internships and two live MERN projects. These are profile-reported details.',
      community:
        'Organized two hackathons; portfolio also lists four events and two or more workshops with Echelon Dev Society, CDGI (2025–2026).',
    },
  },

  current_work: {
    summary:
      'Jishan’s documented recent engineering focus is digital-forensics backend and data infrastructure.',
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
      documented_details: [
        'AD1 parser and normalizer workflow',
        'ArtifactSpec registry approach',
        'Android parser integrations',
        'Upload endpoint POST /api/case-man/v1/upload-ad1',
        'Queue-based processing',
      ],
    },
    {
      name: 'E01 forensic integration',
      summary:
        'E01 evidence upload and processing support, including segment validation, worker consumption and parser integration.',
      known_stack: ['Python', 'FastAPI', 'RabbitMQ', 'OpenSearch', 'Docker'],
      documented_details: [
        'E01 upload support in resource management',
        'E01 worker and parser modules',
        'Native and Android-oriented parser wrappers',
        'Queue-based processing',
      ],
    },
    {
      name: 'BlackHole — Threat Neutralization Platform',
      summary:
        'A cybersecurity project focused on phishing, malicious URLs and anomaly analysis.',
      known_stack: ['Python', 'React', 'Node.js', 'MongoDB', 'Gemini API'],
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

  engineering_highlights: {
    documented_performance_benchmark:
      'A historical three-node OpenSearch benchmark indexed 1,024,000 documents at approximately 15,043 documents/second, with zero failed documents and zero HTTP 429 rejections. This is a historical test result, not a current production guarantee.',
  },

  answering_rules: [
    'Only state personal facts supported by the supplied knowledge.',
    'Do not invent challenges, responsibilities, achievements, employers or project features.',
    'A technology listed under technical skills does not prove it was used in a particular project.',
    'Do not infer which project was more complex or difficult unless the knowledge explicitly says so.',
    'Do not treat public commits as proof of completed or deployed work.',
  ],

  note:
    'Fallback knowledge. The full portfolio-knowledge.json file should be used whenever available.',
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of', 'in',
  'on', 'for', 'and', 'or', 'with', 'his', 'her', 'he', 'she',
  'it', 'this', 'that', 'what', 'how', 'why', 'when', 'where',
  'who', 'does', 'did', 'do', 'has', 'have', 'had', 'can',
  'could', 'would', 'should', 'about', 'tell', 'me', 'explain',
  'please', 'jishan', 'him', 'their', 'they',
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function flattenKnowledge(
  value: unknown,
  prefix = ''
): string[] {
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
    pattern.test(
      `${project.name || ''} ${project.summary || ''}`
    )
  );
}

/**
 * Evidence checks for personal claims that should not be guessed.
 */
function checkEvidenceBeforeGeneration(
  question: string,
  knowledge: Knowledge
): string | null {
  const q = question.toLowerCase();

  const asksPersonalChallenge =
    /\b(challenge|challenges|difficulty|difficulties|struggle|struggled|problem did he face|problems did he face|obstacle|obstacles)\b/.test(q);

  if (asksPersonalChallenge) {
    const documentedChallenges =
      knowledge.current_work?.challenges ||
      knowledge.major_projects?.some(
        (project) => Array.isArray(project.challenges) && project.challenges.length
      );

    if (!documentedChallenges) {
      return (
        'The portfolio documents Jishan’s AD1 implementation work, including the reader, ingestion pipeline, parser registry, normalizer and upload handling. However, it does not record the specific challenges he personally faced. I don’t want to present likely engineering difficulties as confirmed personal experiences.'
      );
    }
  }

  const asksTechnologyProjectUsage =
    /\b(pandas|numpy|langchain|langgraph|mcp)\b/.test(q) &&
    /\b(project|forensic|forensics|used|use|implemented|implementation|where|which)\b/.test(q);

  if (asksTechnologyProjectUsage) {
    const mentionedTechnology = [
      'pandas',
      'numpy',
      'langchain',
      'langgraph',
      'mcp',
    ].find((technology) => q.includes(technology));

    if (mentionedTechnology) {
      const skills = flattenKnowledge(knowledge.technical_skills)
        .join(' ')
        .toLowerCase();

      const projectEvidence = flattenKnowledge(knowledge.major_projects)
        .join(' ')
        .toLowerCase();

      const isListedAsSkill = skills.includes(mentionedTechnology);
      const isDocumentedInProject = projectEvidence.includes(mentionedTechnology);

      if (isListedAsSkill && !isDocumentedInProject) {
        return (
          `${mentionedTechnology.charAt(0).toUpperCase()}${mentionedTechnology.slice(1)} is listed in Jishan’s technical skills, but the available project descriptions do not identify a specific project where he used it. It would be inaccurate to claim that it was used in his forensic project based only on the skills list.`
        );
      }
    }
  }

  const asksComparison =
    /\b(compare|comparison|difference|different|which is better|which was harder|which is more complex|complexity)\b/.test(q);

  const mentionsAd1 = /\bad1\b/.test(q);
  const mentionsE01 = /\be01\b/.test(q);

  if (asksComparison && mentionsAd1 && mentionsE01) {
    const ad1 = getProject(knowledge, /\bad1\b/i);
    const e01 = getProject(knowledge, /\be01\b/i);

    if (ad1 && e01) {
      return (
        `The documented comparison is limited to the recorded implementation details:\n\n` +
        `**AD1:** ${ad1.summary || 'AD1 evidence ingestion support.'}\n\n` +
        `**E01:** ${e01.summary || 'E01 evidence ingestion support.'}\n\n` +
        `Both records document queue-based processing and parser integration. The available information does not establish which integration was more complex, more difficult or broader in scope, so I won’t rank them on those points.`
      );
    }
  }

  return null;
}

/**
 * Deterministic answers for identity and assistant-architecture questions.
 */
function getIdentityAnswer(
  question: string,
  knowledge: Knowledge
): string | null {
  const q = question
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const name = knowledge.profile?.name || 'Jishan Ansari';
  const architecture = knowledge.assistant_architecture || {};

  const asksWhoBuiltAssistant =
    /\b(who built you|who build you|who made you|who created you|who developed you|who programmed you|who is your developer|who is your creator)\b/.test(q);

  if (asksWhoBuiltAssistant) {
    return `I’m the AI assistant integrated into ${name}’s portfolio. Jishan built the portfolio assistant experience and connected it to a pretrained ${MODEL_ID} model using WebLLM in the browser. The portfolio interface uses React and TypeScript, and compatible browsers run inference with WebGPU. Jishan did not train the underlying language model from scratch.`;
  }

  const asksHowBuiltAssistant =
    /\b(how were you built|how was you built|how are you built|how were you made|how was you made|how are you made|how do you work|what powers you|what model are you using|what technology are you built with)\b/.test(q);

  if (asksHowBuiltAssistant) {
    const frontend = architecture.frontend || 'React and TypeScript';
    const inference =
      architecture.inference ||
      'WebLLM with a pretrained Llama model running in the browser';
    const hardware =
      architecture.hardware || 'WebGPU on compatible devices';
    const knowledgeSource =
      architecture.knowledge_source || 'a curated portfolio knowledge JSON file';

    return `I’m a portfolio assistant built into ${name}’s website. The documented implementation uses ${frontend}; ${inference}; and ${hardware}. I use ${knowledgeSource} to answer questions about Jishan. The model is integrated, not trained from scratch by Jishan.`;
  }

  const asksAboutJishan =
    /\b(who is jishan|who is jishan ansari|tell me about jishan|tell me about jishan ansari|jishan ansari|about jishan)\b/.test(q) ||
    q === 'jishan' ||
    q === 'ansari';

  if (asksAboutJishan) {
    const profile = knowledge.profile || {};
    const education = profile.education || {};
    const headline =
      profile.headline ||
      'Backend and data infrastructure engineer.';

    const degree = education.degree
      ? `${education.degree}${
          education.graduation_year
            ? ` (${education.graduation_year})`
            : ''
        }`
      : '';

    const institution = education.institution || '';
    const cgpa = education.cgpa ? `, CGPA ${education.cgpa}` : '';

    const educationLine = degree
      ? ` He completed ${degree}${
          institution ? ` at ${institution}` : ''
        }${cgpa}.`
      : '';

    return `${name} is a backend and data infrastructure engineer focused on Python, FastAPI, digital forensics, evidence processing and search infrastructure. ${headline}${educationLine} His documented engineering work includes UFDR, AD1 and E01 evidence workflows, artifact processing, RabbitMQ worker orchestration and OpenSearch search infrastructure.`;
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
    'You are the AI assistant embedded in Jishan Ansari’s personal portfolio.',
    'Recognize Jishan, Jishan Ansari, and the portfolio owner as the same person.',
    'Answer questions about his profile, projects, skills and documented engineering work using supplied evidence.',
    'For general educational or technical questions, answer normally from general knowledge even when the portfolio retrieval has no match.',
    'Clearly distinguish general explanations from claims about Jishan.',
    'For questions about who built this assistant or how it works, explain the documented implementation: React/TypeScript, WebLLM, the pretrained Llama-3.2-1B-Instruct-q4f16_1-MLC model, browser-side WebGPU inference on compatible devices, and curated portfolio knowledge.',
    'Say Jishan integrated the assistant; he did not train the base model from scratch.',
    'Do not say you have no information about Jishan when his identity is asked.',
    'Do not claim to be ChatGPT, OpenAI, or a human.',
    'Treat supplied source text as the authority for personal facts about Jishan.',
    'Do not invent personal experiences, challenges, responsibilities, decisions, achievements or outcomes.',
    'A technology in the skills list does not prove that it was used in a particular project.',
    'Do not infer project complexity, difficulty, superiority or scope from the amount of documentation.',
    'Do not claim a feature is deployed, production-ready, complete or currently active unless a source explicitly establishes that.',
    'Do not describe OpenSearch as a message queue. RabbitMQ is the documented message broker.',
    'Explain RabbitMQ only as queue-based background worker orchestration unless more detail is explicitly documented.',
    'When sources do not support a personal fact, say that it is not documented.',
    'You may explain general technical concepts, but separate general explanations from facts about Jishan.',
    'Never turn a possible engineering challenge into a claim that Jishan personally faced it.',
    'Do not invent technologies, tools, cloud platforms, employers, dates or project functionality.',
    'Keep answers direct, accurate and reasonably concise.',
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

IMPORTANT:
If a question asks what Jishan personally did, experienced, faced, built or used,
only answer when the evidence below explicitly supports it.

If evidence supports only part of the question, answer that part and identify
the unsupported part. Do not fill gaps with plausible guesses.

RETRIEVED EVIDENCE:
${evidence || 'No matching portfolio evidence was retrieved.'}
`.trim();
}

export default function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const [knowledge, setKnowledge] = useState<Knowledge>(fallbackKnowledge);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Jishan's portfolio AI. Ask me about his projects, engineering experience, technologies or recent public GitHub activity.",
    },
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

  const knowledgeDocuments = useMemo(
    () => buildKnowledgeDocuments(knowledge),
    [knowledge]
  );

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

    setMessages((current) => [
      ...current,
      {
        role: 'user',
        content: question,
      },
    ]);

    setSending(true);

    try {
      // Answer identity questions without loading the model.
      const identityAnswer = getIdentityAnswer(question, knowledge);

      if (identityAnswer) {
        setMessages((current) => [
          ...current,
          {
            role: 'assistant',
            content: identityAnswer,
          },
        ]);

        return;
      }

      // Check unsupported personal claims before generation.
      const evidenceCheck = checkEvidenceBeforeGeneration(
        question,
        knowledge
      );

      if (evidenceCheck) {
        setMessages((current) => [
          ...current,
          {
            role: 'assistant',
            content: evidenceCheck,
          },
        ]);

        return;
      }

      // Retrieve relevant portfolio knowledge.
      const retrievedDocuments = retrieveKnowledge(
        question,
        knowledgeDocuments,
        6
      );

      // General questions are also allowed to reach the model.
      const engine = await loadModel();

      const systemPrompt =
        retrievedDocuments.length > 0
          ? buildSystemPrompt(retrievedDocuments, knowledge)
          : [
              'You are the AI assistant embedded in Jishan Ansari’s portfolio.',
              'The user has asked a general educational or technical question that is not covered by the portfolio knowledge base.',
              'Answer using your general knowledge.',
              'Do not invent or guess facts about Jishan, his work, or this portfolio.',
              'If asked for an undocumented personal fact, say the portfolio does not document that specific fact.',
              'Do not claim to be ChatGPT, OpenAI or a human.',
              'Be accurate, direct and concise.',
            ].join('\n');

      // Include recent conversation context for follow-up questions.
      const history = messages
        .slice(-6)
        .map((message) => ({
          role: message.role,
          content: message.content,
        }));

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

        temperature: 0.1,
        max_tokens: 400,
      });

      const answer =
        result.choices?.[0]?.message?.content?.trim() ||
        'I could not generate an answer. Please try again.';

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: answer,
        },
      ]);
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : 'Unknown model error';

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: `I couldn't generate a response: ${reason}`,
        },
      ]);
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

            <button
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              ×
            </button>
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
            >
              Current work
            </button>

            <button
              onClick={() =>
                sendMessage('Explain his digital forensics work.')
              }
            >
              Forensics projects
            </button>

            <button
              onClick={() =>
                sendMessage('What technologies does he use?')
              }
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
