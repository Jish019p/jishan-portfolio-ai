
import { useEffect, useMemo, useRef, useState } from 'react';
import './PortfolioAssistant.css';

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
  [key: string]: any;
};

type KnowledgeDocument = {
  title: string;
  content: string;
  keywords: string[];
};

const MODEL_ID = 'Llama-3.2-1B-Instruct-q4f16_1-MLC';

const PUBLIC_PROFILE = {
  email: '099jishanbusiness@gmail.com',
  phone: '+91 6264697646',
  github: 'https://github.com/Jish019p',
  linkedin: 'https://linkedin.com/in/jishan-ansari-74363a280',
  resume: '/Jishan-Ansari-Resume.pdf',
};

const fallbackKnowledge: Knowledge = {
  profile: {
    name: 'Jishan Ansari',
    github: PUBLIC_PROFILE.github,
    location: 'Indore, Madhya Pradesh, India',
    headline:
      'Python Backend Developer focused on Data Engineering, Search Systems and Agentic AI.',
    education: {
      degree:
        'Bachelor of Technology in Computer Science and Information Technology',
      graduation_year: 2026,
      institution: 'Chameli Devi Group of Institutions (CDGI), Indore',
      university: 'RGPV',
      cgpa: '7.9',
      school_scores: {
        class_10: '93%',
        class_12: '86%',
      },
      academic_records: [
        {
          qualification: 'Class 10',
          organization: 'MP Board',
          year: 2020,
          result: '93%',
        },
        {
          qualification: 'Class 12',
          organization: 'MP Board',
          year: 2022,
          result: '86%',
        },
        {
          qualification: 'Bachelor of Computer Science & Engineering',
          organization: 'RGPV',
          year: '2022–2026',
          result: 'CGPA 7.90',
        },
      ],
    },
    contact: PUBLIC_PROFILE,
  },

  current_work: {
    summary:
      'Jishan’s documented recent engineering focus is digital-forensics backend and data infrastructure. This is a summary of recorded work, not a live task tracker.',
    areas: [
      'UFDR, AD1 and E01 evidence ingestion',
      'Artifact parsing and normalization',
      'FastAPI backend services',
      'RabbitMQ background workers',
      'OpenSearch indexing and search infrastructure',
      'Data-access APIs and pagination',
      'PostgreSQL and multi-store data systems',
    ],
  },

  major_projects: [
    {
      name: 'OSINT Management / Digital Investigation Platform',
      summary:
        'Backend platform for investigation workflows, case management, evidence processing, searchable intelligence and structured artifact access.',
      known_stack: [
        'Python',
        'FastAPI',
        'SQLAlchemy',
        'PostgreSQL',
        'OpenSearch',
        'RabbitMQ',
        'Redis',
        'Docker',
        'React',
        'TypeScript',
      ],
      capabilities_documented: [
        'Case-management and resource-management APIs',
        'UFDR, AD1 and E01 evidence ingestion',
        'Artifact parsing and normalization',
        'Search and aggregation',
        'RabbitMQ worker orchestration',
        'Data-access services and query APIs',
      ],
    },
    {
      name: 'AD1 Forensic Integration',
      summary:
        'AD1 reader, ingestion pipeline, parser registry, normalizer and upload handling for AD1/AD2 segments.',
      known_stack: [
        'Python',
        'FastAPI',
        'RabbitMQ',
        'OpenSearch',
        'Docker',
      ],
    },
    {
      name: 'E01 Forensic Integration',
      summary:
        'E01 upload support, segment validation, worker processing and parser integration.',
      known_stack: [
        'Python',
        'FastAPI',
        'RabbitMQ',
        'OpenSearch',
        'Docker',
      ],
    },
    {
      name: 'BlackHole — Threat Neutralization Platform',
      summary:
        'Cybersecurity project focused on phishing, malicious URLs and anomaly analysis.',
      known_stack: [
        'Python',
        'React',
        'Node.js',
        'MongoDB',
        'Gemini API',
      ],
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
    frontend: [
      'React',
      'HTML',
      'CSS',
      'Tailwind CSS',
      'Vite',
    ],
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
      'A historical three-node OpenSearch benchmark indexed 1,024,000 documents at approximately 15,043 documents per second, with zero failed documents and zero HTTP 429 rejections.',
  },

  answering_rules: [
    'Only state personal facts supported by the supplied knowledge.',
    'Do not invent challenges, responsibilities, achievements or project features.',
    'A technology listed in skills does not prove it was used in a specific project.',
    'Do not infer which project was more complex or difficult.',
    'Do not treat public commits as proof of completed or deployed work.',
  ],

  assistant_architecture: {
    frontend: 'React and TypeScript',
    inference:
      'WebLLM with a pretrained Llama 3.2 1B Instruct model',
    hardware: 'WebGPU on compatible devices',
    knowledge_source: 'portfolio-knowledge.json',
    model_training:
      'The pretrained model was integrated, not trained from scratch by Jishan.',
  },
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of',
  'in', 'on', 'for', 'and', 'or', 'with', 'his', 'her', 'he',
  'she', 'it', 'this', 'that', 'what', 'how', 'why', 'when',
  'where', 'who', 'does', 'did', 'do', 'has', 'have', 'had',
  'can', 'could', 'would', 'should', 'about', 'tell', 'me',
  'explain', 'please', 'jishan', 'him', 'their', 'they',
]);

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, ' ')
    .split(/\s+/)
    .filter(
      (word) => word.length > 1 && !STOP_WORDS.has(word)
    );
}

function normalizeQuestion(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9+#.%\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function flattenKnowledge(
  value: unknown,
  prefix = ''
): string[] {
  if (value === null || value === undefined) return [];

  if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    return [`${prefix}: ${String(value)}`];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      flattenKnowledge(item, `${prefix} ${index + 1}`)
    );
  }

  if (typeof value === 'object') {
    return Object.entries(
      value as Record<string, unknown>
    ).flatMap(([key, item]) =>
      flattenKnowledge(
        item,
        prefix ? `${prefix} ${key}` : key
      )
    );
  }

  return [];
}

function buildKnowledgeDocuments(
  knowledge: Knowledge
): KnowledgeDocument[] {
  const documents: KnowledgeDocument[] = [];

  const addDocument = (
    title: string,
    content: unknown
  ) => {
    const text = flattenKnowledge(content, title)
      .join('\n')
      .trim();

    if (!text) return;

    documents.push({
      title,
      content: text,
      keywords: tokenize(`${title} ${text}`),
    });
  };

  addDocument('Profile and education', knowledge.profile);
  addDocument(
    'Documented current engineering work',
    knowledge.current_work
  );
  addDocument('Technical skills', knowledge.technical_skills);
  addDocument(
    'Engineering highlights',
    knowledge.engineering_highlights
  );
  addDocument(
    'Assistant architecture',
    knowledge.assistant_architecture
  );

  addDocument(
    'Portfolio answering rules',
    knowledge.answering_rules
  );

  addDocument('Portfolio data scope', knowledge.data_scope);
  addDocument(
    'Portfolio interpretation rules',
    knowledge.interpretation_rule
  );

  (knowledge.major_projects || []).forEach(
    (project, index) => {
      addDocument(
        `Project ${index + 1}: ${project.name || 'Unnamed project'}`,
        project
      );
    }
  );

  addDocument(
    'Professional experience',
    knowledge.professional_experience
  );

  addDocument(
    'Public GitHub repositories',
    knowledge.repositories
  );

  addDocument(
    'Recent public GitHub activity',
    knowledge.recent_activity
  );

  // Dated project contributions are shared evidence for both WebLLM and Gemini.
  (knowledge.project_contributions || []).forEach(
    (contribution, index) => {
      addDocument(
        `Project contribution ${index + 1}: ${contribution.project || 'Unnamed project'}`,
        contribution
      );
    }
  );

  return documents;
}

function retrieveKnowledge(
  question: string,
  documents: KnowledgeDocument[],
  limit = 8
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

function checkEvidenceBeforeGeneration(
  question: string,
  knowledge: Knowledge
): string | null {
  const q = question.toLowerCase();

  const asksPersonalChallenge =
    /\b(challenge|challenges|difficulty|difficulties|struggle|struggled|problem did he face|problems did he face|obstacle|obstacles)\b/.test(
      q
    );

  if (asksPersonalChallenge) {
    const documentedChallenges =
      knowledge.current_work?.challenges ||
      knowledge.major_projects?.some(
        (project) =>
          Array.isArray(project.challenges) &&
          project.challenges.length
      );

    if (!documentedChallenges) {
      return (
        'The portfolio documents Jishan’s AD1 implementation work, including the reader, ingestion pipeline, parser registry, normalizer and upload handling. However, it does not record the specific challenges he personally faced. I don’t want to present likely engineering difficulties as confirmed personal experiences.'
      );
    }
  }

  const asksTechnologyProjectUsage =
    /\b(pandas|numpy|langchain|langgraph|mcp)\b/.test(q) &&
    /\b(project|forensic|forensics|used|use|implemented|implementation|where|which)\b/.test(
      q
    );

  if (asksTechnologyProjectUsage) {
    const technology = [
      'pandas',
      'numpy',
      'langchain',
      'langgraph',
      'mcp',
    ].find((item) => q.includes(item));

    if (technology) {
      const skills = flattenKnowledge(
        knowledge.technical_skills
      )
        .join(' ')
        .toLowerCase();

      const projectEvidence = flattenKnowledge(
        knowledge.major_projects
      )
        .join(' ')
        .toLowerCase();

      if (
        skills.includes(technology) &&
        !projectEvidence.includes(technology)
      ) {
        return (
          `${technology} is listed in Jishan’s technical skills, but the available project descriptions do not identify a specific project where he used it.`
        );
      }
    }
  }

  const asksComparison =
    /\b(compare|comparison|difference|different|which is better|which was harder|which is more complex|complexity)\b/.test(
      q
    );

  if (
    asksComparison &&
    /\bad1\b/.test(q) &&
    /\be01\b/.test(q)
  ) {
    const ad1 = getProject(knowledge, /\bad1\b/i);
    const e01 = getProject(knowledge, /\be01\b/i);

    if (ad1 && e01) {
      return (
        `The documented comparison is limited to recorded implementation details:\n\n` +
        `AD1: ${ad1.summary || 'AD1 evidence ingestion support.'}\n\n` +
        `E01: ${e01.summary || 'E01 evidence ingestion support.'}\n\n` +
        `The available information does not establish which integration was more complex or difficult.`
      );
    }
  }

  return null;
}

/**
 * Exact portfolio facts and links are handled by the app.
 * The LLM is reserved for explanations and open-ended questions.
 */
function getDirectPortfolioAnswer(
  question: string,
  knowledge: Knowledge
): Message | null {
  const q = normalizeQuestion(question);

  // Resume request
  if (
    /\b(resume|résumé|cv|curriculum vitae)\b/.test(q)
  ) {
    return {
      role: 'assistant',
      content:
        "Here is Jishan Ansari's resume. You can open or download the PDF.",
      actions: [
        {
          label: 'Download Jishan Ansari Resume (PDF)',
          url: PUBLIC_PROFILE.resume,
          download: true,
        },
      ],
    };
  }

  // Contact details
  if (
    /\b(contact|contact details|email|e-mail|phone|mobile|call|reach him|contact number)\b/.test(
      q
    )
  ) {
    return {
      role: 'assistant',
      content:
        `Here are Jishan's public contact details:\n\n` +
        `Email: ${PUBLIC_PROFILE.email}\n` +
        `Phone: ${PUBLIC_PROFILE.phone}`,
      actions: [
        {
          label: 'Email Jishan',
          url: `mailto:${PUBLIC_PROFILE.email}`,
        },
        {
          label: 'Call Jishan',
          url: `tel:${PUBLIC_PROFILE.phone.replace(/\s/g, '')}`,
        },
      ],
    };
  }

  // Social profiles
  if (
    /\b(github|git hub|linkedin|linked in|social media|social profile|social links|profiles)\b/.test(
      q
    )
  ) {
    return {
      role: 'assistant',
      content:
        "Here are Jishan's public professional profiles:",
      actions: [
        {
          label: 'GitHub Profile',
          url: PUBLIC_PROFILE.github,
        },
        {
          label: 'LinkedIn Profile',
          url: PUBLIC_PROFILE.linkedin,
        },
      ],
    };
  }

  // Exact academic records
  const education = knowledge.profile?.education || {};
  const schoolScores = education.school_scores || {};

  const records = [
    {
      keys: ['10th', 'class 10'],
      year: '2020',
      organization: 'MP Board',
      qualification: 'Class 10',
      result: schoolScores.class_10 || '93%',
    },
    {
      keys: ['12th', 'class 12'],
      year: '2022',
      organization: 'MP Board',
      qualification: 'Class 12',
      result: schoolScores.class_12 || '86%',
    },
    {
      keys: ['btech', 'b.tech', 'bachelor', 'engineering', 'graduation'],
      year: String(education.graduation_year || '2026'),
      organization: 'RGPV',
      qualification:
        'Bachelor of Computer Science & Engineering',
      result: `CGPA ${education.cgpa || '7.9'}`,
    },
  ];

  const asksAcademic =
    /\b(percentage|percent|marks|score|cgpa|grade|result|academic)\b/.test(
      q
    );

  if (asksAcademic) {
    const hasYear = /\b(19|20)\d{2}\b/.test(q);
    const hasBoard = /\bmp board\b/.test(q);
    const hasRgpv = /\brgpv\b/.test(q);

    const matches = records.filter((record) => {
      const qualificationMatch = record.keys.some((key) =>
        q.includes(key)
      );

      const yearMatch = q.includes(record.year);

      const organizationMatch =
        (record.organization === 'MP Board' && hasBoard) ||
        (record.organization === 'RGPV' && hasRgpv);

      if (hasYear && !yearMatch) return false;
      if (hasBoard && record.organization !== 'MP Board') return false;
      if (hasRgpv && record.organization !== 'RGPV') return false;

      if (qualificationMatch) return true;
      if (hasYear && organizationMatch) return true;

      return false;
    });

    const selected = matches.length ? matches : records;

    return {
      role: 'assistant',
      content: selected
        .map(
          (record) =>
            `${record.qualification}\n` +
            `Organization: ${record.organization}\n` +
            `Year: ${record.year}\n` +
            `Result: ${record.result}`
        )
        .join('\n\n'),
    };
  }

  // Identity
  if (
    /\b(who is jishan|who is jishan ansari|tell me about jishan|about jishan|jishan ansari)\b/.test(
      q
    ) ||
    q === 'jishan'
  ) {
    const profile = knowledge.profile || {};

    return {
      role: 'assistant',
      content:
        `${profile.name || 'Jishan Ansari'} is a ${profile.headline || 'Python backend developer focused on data engineering, search systems and digital forensics.'} His documented work includes backend services, forensic evidence processing, artifact parsing, RabbitMQ worker orchestration and OpenSearch search infrastructure.`,
    };
  }

  // Assistant identity
  if (
    /\b(who built you|who build you|who made you|who created you|who developed you|how were you built|how was you built|how are you built|how do you work|your architecture|what model are you using)\b/.test(
      q
    )
  ) {
    return {
      role: 'assistant',
      content:
        "I'm the AI assistant integrated into Jishan's portfolio. The interface uses React and TypeScript, and WebLLM runs a pretrained Llama 3.2 1B Instruct model in the visitor's browser using WebGPU on compatible devices. Jishan integrated the pretrained model; he did not train it from scratch.",
    };
  }

  return null;
}

const MAX_INPUT_TOKENS = 3000;
const MAX_OUTPUT_TOKENS = 450;
const CHARS_PER_TOKEN_ESTIMATE = 3.5;

function estimateTokens(text: string): number {
  // Conservative character-based estimate. WebLLM's exact tokenizer is
  // model-specific, so leave a safety margin rather than filling the window.
  return Math.ceil(text.length / CHARS_PER_TOKEN_ESTIMATE);
}

function trimToTokenBudget(text: string, tokenBudget: number): string {
  const maxChars = Math.max(0, Math.floor(tokenBudget * CHARS_PER_TOKEN_ESTIMATE));
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 18)).trimEnd()}…[trimmed]`;
}

function buildSystemPrompt(
  retrievedDocuments: KnowledgeDocument[],
  knowledge: Knowledge
): string {
  const globalRules = [
    'You are the AI portfolio assistant for Jishan Ansari. Jishan and Jishan Ansari are the same person.',
    'For personal facts, use only the supplied portfolio evidence. Never invent experience, challenges, achievements, employers, outcomes, URLs or contact details.',
    'A listed skill does not prove it was used in a particular project. Do not infer project complexity.',
    'Do not claim work is deployed, production-ready, complete or currently active unless documented.',
    'RabbitMQ is the documented message broker; OpenSearch is not a message queue.',
    'For undocumented personal facts, say the portfolio does not specify.',
    'Never claim to be ChatGPT, OpenAI or a human. Jishan integrated a pretrained model; he did not train it from scratch.',
    'Answer general educational and technical questions using general knowledge.',
    'Keep answers direct, accurate and concise.'
  ];

  const extraRules = (knowledge.answering_rules || []).slice(0, 5);
  const evidence = retrievedDocuments.slice(0, 4).map((document, index) => {
    const content = trimToTokenBudget(document.content, 190);
    return `SOURCE ${index + 1}: ${document.title}\n${content}`;
  }).join('\n\n');

  const prompt = [
    'PORTFOLIO ASSISTANT RULES:',
    ...globalRules.map((rule) => `- ${rule}`),
    ...extraRules.map((rule) => `- ${rule}`),
    '',
    'RELEVANT PORTFOLIO EVIDENCE:',
    evidence || 'No matching portfolio excerpt was retrieved.',
    '',
    'Use evidence for personal questions. For general technical questions, answer normally.'
  ].join('\n');

  return trimToTokenBudget(prompt, 1850);
}

function buildBoundedChatMessages(
  systemPrompt: string,
  history: Message[],
  question: string
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const boundedSystem = trimToTokenBudget(systemPrompt, 1850);
  const boundedQuestion = trimToTokenBudget(question, 300);
  let remainingTokens = MAX_INPUT_TOKENS -
    estimateTokens(boundedSystem) -
    estimateTokens(boundedQuestion) - 80;

  const selectedHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  for (const message of history.slice(-6).reverse()) {
    const content = trimToTokenBudget(message.content, Math.min(350, remainingTokens));
    const cost = estimateTokens(content) + 8;
    if (cost > remainingTokens || remainingTokens <= 0) continue;
    selectedHistory.unshift({ role: message.role, content });
    remainingTokens -= cost;
  }

  return [
    { role: 'system', content: boundedSystem },
    ...selectedHistory,
    { role: 'user', content: boundedQuestion }
  ];
}

export default function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const [knowledge, setKnowledge] =
    useState<Knowledge>(fallbackKnowledge);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm Jishan's portfolio AI. Ask me about his projects, engineering experience, technologies, education, resume or contact details.",
    },
  ]);

  const [input, setInput] = useState('');
  const [responseLanguage, setResponseLanguage] = useState<'en' | 'hi'>('en');

  const [modelStatus, setModelStatus] = useState<
    'idle' | 'loading' | 'ready' | 'unsupported' | 'error'
  >('idle');

  const [progress, setProgress] = useState('');
  const [sending, setSending] = useState(false);
  const [useCloudFallback, setUseCloudFallback] = useState(false);

  const engineRef = useRef<any>(null);
  const enginePromiseRef = useRef<Promise<any> | null>(null);
  const requestLockRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const knowledgeDocuments = useMemo(
    () => buildKnowledgeDocuments(knowledge),
    [knowledge]
  );

  useEffect(() => {
    const isMobileDevice = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const supportsWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
    setUseCloudFallback(isMobileDevice || !supportsWebGPU);
    if (isMobileDevice || !supportsWebGPU) {
      setModelStatus('unsupported');
      setProgress('Using cloud AI for this device. No GPU or model download is required.');
    }
  }, []);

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
          setKnowledge({
            ...fallbackKnowledge,
            ...data,
          });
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

  async function clearAssistantData() {
    if (requestLockRef.current) return;

    requestLockRef.current = true;
    setSending(true);
    setProgress('Unloading the model and clearing its downloaded cache…');

    try {
      if (engineRef.current) {
        await engineRef.current.unload();
        engineRef.current = null;
      }

      enginePromiseRef.current = null;

      const { deleteModelAllInfoInCache } = await import(
        '@mlc-ai/web-llm'
      );
      await deleteModelAllInfoInCache(MODEL_ID);

      setMessages([
        {
          role: 'assistant',
          content:
            "AI cache cleared and conversation reset. The model will download again the next time you ask an AI-generated question.",
        },
      ]);
      setModelStatus('idle');
      setProgress('Downloaded AI model cache removed from this browser.');
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : 'Unknown cache error';
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: `Could not completely clear the AI cache: ${reason}. You can still clear this site's stored data from your browser settings.`,
        },
      ]);
    } finally {
      requestLockRef.current = false;
      setSending(false);
    }
  }

  async function loadModel() {
    if (engineRef.current) {
      return engineRef.current;
    }

    if (enginePromiseRef.current) {
      return enginePromiseRef.current;
    }

    if (
      typeof navigator === 'undefined' ||
      !('gpu' in navigator)
    ) {
      setModelStatus('unsupported');

      throw new Error(
        'This browser does not support WebGPU. Direct portfolio links and facts still work, but AI-generated answers require a compatible browser.'
      );
    }

    setModelStatus('loading');

    setProgress(
      'Preparing the AI model. The first download may take a while.'
    );

    const initialization = (async () => {
      try {
        // Lazy-load WebLLM so the model library is not loaded
        // into the initial portfolio page bundle.
        const { CreateMLCEngine } = await import(
          '@mlc-ai/web-llm'
        );

        const engine = await CreateMLCEngine(
          MODEL_ID,
          {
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
          },
          {
            // Explicit KV-cache context size. Prompt construction below
            // reserves room for completion tokens and runtime overhead.
            context_window_size: 4096,
          }
        );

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
      // Exact portfolio information and links do not need
      // an LLM inference call.
      const directAnswer = getDirectPortfolioAnswer(
        question,
        knowledge
      );

      if (directAnswer) {
        if (responseLanguage === 'en') {
          setMessages((current) => [...current, directAnswer]);
          return;
        }
        setProgress('हिंदी में जवाब तैयार कर रहा हूँ…');
        const translated = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemPrompt: 'Translate the supplied portfolio answer into clear, natural Hindi written in Devanagari. Preserve all facts, names, technical terms, URLs and meaning. Return only the Hindi translation.',
            messages: [{ role: 'user', content: directAnswer.content }],
          }),
        });
        const translatedPayload = await translated.json().catch(() => ({}));
        if (!translated.ok) throw new Error(translatedPayload.error || 'Hindi translation failed.');
        setMessages((current) => [...current, {
          role: 'assistant',
          content: translatedPayload.answer || directAnswer.content,
          actions: directAnswer.actions,
        }]);
        return;
      }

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

      const retrievedDocuments = retrieveKnowledge(
        question,
        knowledgeDocuments,
        4
      );

      // Build the same grounded prompt for both local and cloud inference.
      const systemPrompt = [
        buildSystemPrompt(retrievedDocuments, knowledge),
        responseLanguage === 'hi'
          ? 'LANGUAGE REQUIREMENT: Reply only in natural, easy-to-understand Hindi using Devanagari script. Keep names, project names, URLs, code, and technical terms such as FastAPI, PostgreSQL, OpenSearch, AD1 and E01 in English. Do not translate code or URLs.'
          : 'LANGUAGE REQUIREMENT: Reply in clear, natural English.'
      ].join('\\n\\n');

      const chatMessages = buildBoundedChatMessages(
        systemPrompt,
        messages,
        question
      );

      let answer = '';
      let shouldUseCloud = useCloudFallback;

      if (!shouldUseCloud) {
        try {
          const engine = await loadModel();
          const result = await engine.chat.completions.create({
            messages: chatMessages,
            temperature: 0.1,
            max_tokens: MAX_OUTPUT_TOKENS,
          });
          answer = result.choices?.[0]?.message?.content?.trim() || '';
        } catch {
          // GPU may be present but insufficient or unavailable at runtime.
          shouldUseCloud = true;
          setUseCloudFallback(true);
          setModelStatus('unsupported');
          setProgress('Local AI is unavailable. Switching to cloud AI…');
        }
      }

      if (shouldUseCloud) {
        setProgress('Generating a reply with cloud AI…');
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemPrompt,
            messages: chatMessages.slice(1),
          }),
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload.error || 'Cloud AI request failed.');
        }
        answer = typeof payload.answer === 'string' ? payload.answer.trim() : '';
        setModelStatus('ready');
        setProgress('Cloud AI ready. Replies are generated securely on the server.');
      }

      if (!answer) answer = 'I could not generate an answer. Please try again.';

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
                {useCloudFallback ? 'Gemini · Cloud AI for mobile / unsupported devices' : 'WebLLM · Runs locally when GPU is available'}
              </small>
            </div>

            <div className="portfolio-ai-header-actions">
              <div className="portfolio-ai-language" role="group" aria-label="Assistant response language">
                <button type="button" className={responseLanguage === 'en' ? 'active' : ''} aria-pressed={responseLanguage === 'en'} onClick={() => setResponseLanguage('en')}>EN</button>
                <button type="button" className={responseLanguage === 'hi' ? 'active' : ''} aria-pressed={responseLanguage === 'hi'} onClick={() => setResponseLanguage('hi')}>हिन्दी</button>
              </div>
              <button
                className="portfolio-ai-reset"
                onClick={clearAssistantData}
                disabled={sending}
                aria-label="Clear conversation and downloaded AI model cache"
                title="Clear chat and downloaded AI model cache"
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
            <span
              className={
                modelStatus === 'ready' ? 'is-ready' : ''
              }
            />

            {useCloudFallback
              ? modelStatus === 'ready' ? 'Cloud AI ready' : 'Cloud AI · Mobile / no-GPU mode'
              : modelStatus === 'ready'
                ? 'Local AI ready'
                : modelStatus === 'loading'
                  ? 'Loading AI model'
                  : modelStatus === 'error'
                    ? 'Local AI error · Cloud fallback available'
                    : 'Portfolio knowledge ready · AI loads when needed'}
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
                <div className="portfolio-ai-message-text">
                  {message.content}
                </div>

                {message.actions?.map((action) => (
                  <a
                    key={action.url}
                    className="portfolio-ai-action"
                    href={action.url}
                    target={
                      action.url.startsWith('http')
                        ? '_blank'
                        : undefined
                    }
                    rel="noopener noreferrer"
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
                sendMessage(
                  'What is Jishan currently working on?'
                )
              }
            >
              Current work
            </button>

            <button
              onClick={() =>
                sendMessage(
                  'Explain his digital forensics work.'
                )
              }
            >
              Forensics projects
            </button>

            <button
              onClick={() =>
                sendMessage(
                  'What technologies does he use?'
                )
              }
            >
              Tech stack
            </button>

            <button
              onClick={() =>
                sendMessage('Give me Jishan’s resume')
              }
            >
              Resume
            </button>

            <button
              onClick={() =>
                sendMessage('Show Jishan’s contact details')
              }
            >
              Contact
            </button>

            <button
              onClick={() =>
                sendMessage(
                  'Show Jishan’s GitHub and LinkedIn profiles'
                )
              }
            >
              Social profiles
            </button>

            <button
              onClick={() =>
                sendMessage(
                  'What is Jishan’s 12th percentage in MP Board in 2022?'
                )
              }
            >
              Academic results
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
              onChange={(event) =>
                setInput(event.target.value)
              }
              placeholder={responseLanguage === 'hi' ? 'Jishan के काम के बारे में पूछें…' : "Ask about Jishan's work…"}
              aria-label="Ask the portfolio assistant"
            />

            <button
              type="submit"
              disabled={!input.trim() || sending}
            >
              {responseLanguage === 'hi' ? 'भेजें' : 'Send'}
            </button>
          </form>

          <p className="portfolio-ai-footnote">
            Portfolio facts and links are directly available.
            {useCloudFallback
              ? ' This device uses Gemini cloud AI; no GPU or model download is needed.'
              : ' Compatible devices use local WebLLM. If local inference fails, the assistant switches to Gemini cloud AI.'}
          </p>
        </section>
      )}
    </>
  );
}
