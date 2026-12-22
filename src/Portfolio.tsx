
import { useEffect, useMemo, useRef, useState } from 'react';
import "./ai/PortfolioAssistant.css";

type Action = {
  label: string;
  url: string;
  download?: boolean;
};

type Message = {
  role: 'user' | 'assistant';
  content: string;
  actions?: Action[];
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

const PUBLIC_PROFILE = {
  name: 'Jishan Ansari',
  email: '099jishanbusiness@gmail.com',
  github: 'https://github.com/Jish019p',
  linkedin: 'https://linkedin.com/in/jishan-ansari-74363a280',
  resume: `${import.meta.env.BASE_URL}Jishan-Ansari-Resume.pdf`,
};

const fallbackKnowledge: Knowledge = {
  profile: {
    name: 'Jishan Ansari',
    github: PUBLIC_PROFILE.github,
    location: 'Indore, Madhya Pradesh, India',
    headline:
      'Backend and data infrastructure engineer focused on Python, FastAPI, digital forensics, evidence processing, search infrastructure and AI workflows.',
    education: {
      degree:
        'Bachelor of Technology in Computer Science and Information Technology',
      graduation_year: 2026,
      institution: 'Chameli Devi Group of Institutions (CDGI), Indore',
      cgpa: '7.9',
      school_scores: {
        class_10: '93%',
        class_12: '86%',
      },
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
      'Uvicorn',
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

  note: 'Fallback portfolio knowledge.',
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
    const documentText = flattenKnowledge(content, title).join('\n').trim();

    if (!documentText) return;

    documents.push({
      title,
      content: documentText,
      keywords: tokenize(`${title} ${documentText}`),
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
    pattern.test(`${project.name || ''} ${project.summary || ''}`)
  );
}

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
        (project) =>
          Array.isArray(project.challenges) && project.challenges.length
      );

    if (!documentedChallenges) {
      return (
        'The portfolio documents Jishan’s engineering work, including evidence ingestion, parser integration, normalization and search infrastructure. However, it does not record the specific challenges he personally faced. I don’t want to present likely engineering difficulties as confirmed personal experiences.'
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
      const skills = flattenKnowledge(knowledge.technical_skills)
        .join(' ')
        .toLowerCase();

      const projectEvidence = flattenKnowledge(knowledge.major_projects)
        .join(' ')
        .toLowerCase();

      if (
        skills.includes(technology) &&
        !projectEvidence.includes(technology)
      ) {
        return (
          `${technology} is listed in Jishan’s technical skills, but the available project descriptions do not identify a specific project where he used it. It would be inaccurate to claim that it was used in his forensic project based only on the skills list.`
        );
      }
    }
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
      return (
        `The documented comparison is limited to the recorded implementation details:\n\n` +
        `**AD1:** ${ad1.summary || 'AD1 evidence ingestion support.'}\n\n` +
        `**E01:** ${e01.summary || 'E01 evidence ingestion support.'}\n\n` +
        `The available information does not establish which integration was more complex or difficult, so I won't rank them on those points.`
      );
    }
  }

  return null;
}

/**
 * Direct portfolio actions do not need WebGPU or model initialization.
 */
function getDirectPortfolioAnswer(
  question: string,
  knowledge: Knowledge
): Message | null {
  const q = question.toLowerCase();

  const asksResume =
    /\b(resume|cv|curriculum vitae)\b/.test(q);

  if (asksResume) {
    return {
      role: 'assistant',
      content: 'You can view or download Jishan Ansari’s resume here:',
      actions: [
        {
          label: 'Download Resume',
          url: PUBLIC_PROFILE.resume,
          download: true,
        },
      ],
    };
  }

  const asksEmail =
    /\b(email|mail|email address|contact email)\b/.test(q);

  const asksPhone =
    /\b(phone|mobile number|contact number|telephone)\b/.test(q);

  if (asksEmail || asksPhone) {
    return {
      role: 'assistant',
      content: asksEmail
        ? 'You can contact Jishan by email:'
        : 'A phone number is not included in the published portfolio contact details. You can reach Jishan by email instead:',
      actions: [
        {
          label: 'Send Email',
          url: `mailto:${PUBLIC_PROFILE.email}`,
        },
      ],
    };
  }

  const asksGithub =
    /\b(github|git hub|source code|repositories)\b/.test(q);

  if (asksGithub) {
    return {
      role: 'assistant',
      content: 'Visit Jishan’s GitHub profile:',
      actions: [
        {
          label: 'Open GitHub',
          url: PUBLIC_PROFILE.github,
        },
      ],
    };
  }

  const asksLinkedin =
    /\b(linkedin|linked in|professional profile)\b/.test(q);

  if (asksLinkedin) {
    return {
      role: 'assistant',
      content: 'Visit Jishan’s LinkedIn profile:',
      actions: [
        {
          label: 'Open LinkedIn',
          url: PUBLIC_PROFILE.linkedin,
        },
      ],
    };
  }

  const education = knowledge.profile?.education || {};
  const scores = education.school_scores || {};

  const asksClass10 =
    /\b(class 10|10th|tenth|matriculation)\b/.test(q);

  const asksClass12 =
    /\b(class 12|12th|twelfth|higher secondary)\b/.test(q);

  const asksCgpa =
    /\b(cgpa|gpa|grade point)\b/.test(q);

  const asksDegree =
    /\b(degree|qualification|graduation|graduate|btech|b\.tech|education|college|university)\b/.test(q);

  if (asksClass10 || asksClass12 || asksCgpa || asksDegree) {
    const records: string[] = [];

    if (asksClass10) {
      records.push(`Class 10: ${scores.class_10 || 'Not listed'}`);
    }

    if (asksClass12) {
      records.push(`Class 12: ${scores.class_12 || 'Not listed'}`);
    }

    if (asksCgpa || asksDegree) {
      records.push(
        `Degree: ${education.degree || 'Not listed'}`
      );
      records.push(
        `Institution: ${education.institution || 'Not listed'}`
      );
      records.push(
        `Graduation year: ${education.graduation_year || 'Not listed'}`
      );
      records.push(
        `CGPA: ${education.cgpa || 'Not listed'}`
      );
    }

    return {
      role: 'assistant',
      content: `Here are the academic details documented in Jishan’s portfolio:\n\n${records.join('\n')}`,
    };
  }

  const asksIdentity =
    /\b(who is jishan|who is he|tell me about jishan|about jishan|introduce jishan)\b/.test(q);

  if (asksIdentity) {
    const profile = knowledge.profile || {};

    return {
      role: 'assistant',
      content:
        `${profile.name || PUBLIC_PROFILE.name} is a backend and data infrastructure engineer based in ${profile.location || 'India'}.\n\n` +
        `${profile.headline || ''}\n\n` +
        `Education: ${education.degree || 'B.Tech'}, ${education.graduation_year || ''}, ${education.institution || ''}, CGPA ${education.cgpa || 'not listed'}.`,
    };
  }

  return null;
}

function buildSystemPrompt(
  retrievedDocuments: KnowledgeDocument[],
  knowledge: Knowledge
): string {
  const retrievedEvidence = retrievedDocuments
    .map(
      (document, index) =>
        `SOURCE ${index + 1}: ${document.title}\n${document.content}`
    )
    .join('\n\n');

  // Include the COMPLETE knowledge JSON, not only the retrieved top documents.
  const completeKnowledge = JSON.stringify(knowledge, null, 2);

  const globalRules = [
    'You are the portfolio assistant for Jishan Ansari.',
    'Answer questions about his actual profile, projects, skills and documented engineering work.',
    'Treat the complete portfolio knowledge JSON as the source of truth for personal facts.',
    'Treat retrieved evidence as additional context, not as a replacement for the complete knowledge.',
    'Do not invent personal experiences, challenges, responsibilities, decisions, achievements or outcomes.',
    'A technology in the skills list does not prove that it was used in a particular project.',
    'Do not infer project complexity, difficulty, superiority or scope from the amount of documentation.',
    'Do not claim a feature is deployed, production-ready, complete or currently active unless a source explicitly establishes that.',
    'Do not describe OpenSearch as a message queue. RabbitMQ is the documented message broker.',
    'Explain RabbitMQ only as queue-based background worker orchestration unless more detail is explicitly documented.',
    'When the sources do not support a personal fact, say that it is not documented.',
    'You may answer general technical questions using your general technical knowledge.',
    'For general technical questions, do not force the answer to be about Jishan.',
    'Clearly distinguish general technical explanations from facts about Jishan.',
    'Never turn a possible engineering challenge into a claim that Jishan personally faced it.',
    'Do not invent technologies, tools, cloud platforms, employers, dates or project functionality.',
    'Do not claim that the assistant was trained from scratch.',
    'Keep answers direct, accurate and reasonably concise.',
  ];

  return `
${globalRules.map((rule) => `- ${rule}`).join('\n')}

COMPLETE PORTFOLIO KNOWLEDGE JSON:
${completeKnowledge}

RELEVANT RETRIEVED EVIDENCE:
${retrievedEvidence || 'No matching portfolio documents were retrieved.'}

IMPORTANT:
If a question asks what Jishan personally did, experienced, faced, built or used,
only answer when the complete portfolio knowledge supports it.

If the question is a general programming or technical question, answer it normally
using your general technical knowledge.

If evidence supports only part of a personal question, answer that part and identify
the unsupported part. Do not fill gaps with plausible guesses.
`.trim();
}

export default function PortfolioAssistant() {
  const [open, setOpen] = useState(false);

  const [knowledge, setKnowledge] = useState<Knowledge>(fallbackKnowledge);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Jishan's portfolio AI. Ask me about his projects, engineering experience, technologies, education or general technical questions.",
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

  // Load the external knowledge JSON.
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
      .catch((error) => {
        console.error('Portfolio knowledge loading failed:', error);

        if (!cancelled) {
          setKnowledge(fallbackKnowledge);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Scroll to the latest message.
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
        // Dynamic import keeps the initial portfolio bundle lighter.
        const { CreateMLCEngine } = await import('@mlc-ai/web-llm');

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

    const conversationHistory = messages.slice(-4);

    setMessages((current) => [
      ...current,
      {
        role: 'user',
        content: question,
      },
    ]);

    setSending(true);

    try {
      // 1. Direct actions work without loading the AI model.
      const directAnswer = getDirectPortfolioAnswer(
        question,
        knowledge
      );

      if (directAnswer) {
        setMessages((current) => [
          ...current,
          directAnswer,
        ]);

        return;
      }

      // 2. Check claims that require explicit evidence.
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

      // 3. Retrieve relevant knowledge.
      const retrievedDocuments = retrieveKnowledge(
        question,
        knowledgeDocuments,
        6
      );

      // 4. Even when retrieval finds nothing, general technical
      // questions can still be answered by the model.
      const engine = await loadModel();

      const systemPrompt = buildSystemPrompt(
        retrievedDocuments,
        knowledge
      );

      const history = conversationHistory.map((message) => ({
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
        max_tokens: 500,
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
              <small>
                Runs locally in your browser · No account needed
              </small>
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              ×
            </button>
          </header>

          <div className="portfolio-ai-status">
            <span
              className={modelStatus === 'ready' ? 'is-ready' : ''}
            />

            {modelStatus === 'ready'
              ? 'AI ready'
              : modelStatus === 'loading'
                ? 'Loading AI model'
                : modelStatus === 'unsupported'
                  ? 'WebGPU unavailable'
                  : modelStatus === 'error'
                    ? 'Model error'
                    : 'AI model loads when needed'}
          </div>

          {progress && modelStatus !== 'ready' && (
            <p className="portfolio-ai-progress">
              {progress}
            </p>
          )}

          <div className="portfolio-ai-messages">
            {messages.map((message, index) => (
              <div
                className={`portfolio-ai-message ${message.role}`}
                key={`${message.role}-${index}`}
              >
                <div>{message.content}</div>

                {message.actions?.map((action) => (
                  <a
                    key={action.label}
                    className="portfolio-ai-action"
                    href={action.url}
                    target={
                      action.download ? undefined : '_blank'
                    }
                    rel={
                      action.download
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    download={
                      action.download
                        ? 'Jishan-Ansari-Resume.pdf'
                        : undefined
                    }
                  >
                    {action.label}
                  </a>
                ))}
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

            <button
              onClick={() => sendMessage('Show me his resume')}
            >
              Resume
            </button>

            <button
              onClick={() => sendMessage('How can I contact Jishan?')}
            >
              Contact
            </button>

            <button
              onClick={() =>
                sendMessage('Tell me about his education and CGPA.')
              }
            >
              Education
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
              placeholder="Ask about Jishan or any technical topic…"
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
            Portfolio facts are available directly. AI-generated
            answers use WebLLM and require a WebGPU-compatible browser.
            The model runs locally in your browser.
          </p>
        </section>
      )}
    </>
  );
}
