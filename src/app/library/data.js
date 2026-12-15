// Portfolio content, shared by the bookshelf volumes.

export const skillCategories = [
  {
    title: "AI / ML & Agentic AI", emoji: "🧠",
    tags: ["PyTorch", "LangChain", "FAISS", "BERT", "Ollama", "LLM Integration", "RAG Pipelines", "OpenCV", "CBAM", "U-Net"]
  },
  {
    title: "Backend & APIs", emoji: "⚙️",
    tags: ["Python", "Java", "TypeScript", "JavaScript", "C#", "C++", "SQL", "FastAPI", "Flask", "Node.js", "ASP.NET", "REST API Design", "Webhooks", "High Throughput Ingestion"]
  },
  {
    title: "Databases", emoji: "💾",
    tags: ["PostgreSQL", "MongoDB", "DynamoDB", "Snowflake", "Neo4j", "Query Optimization", "Schema Design", "Data Modeling"]
  },
  {
    title: "Cloud & Infrastructure", emoji: "☁️",
    tags: ["AWS (S3, Lambda, DynamoDB, EC2)", "Docker", "Kubernetes", "CI/CD", "Git", "Distributed Orchestration", "Azure DevOps"]
  },
  {
    title: "Fundamentals", emoji: "📚",
    tags: ["Data Structures", "Algorithms", "OOP", "System Design", "Code Review", "Unit Testing", "Agile"]
  }
];

export const projects = [
  {
    id: "01", title: "RepoMind: AI-Powered Codebase Intelligence Platform",
    tags: ["Python", "FastAPI", "React", "Neo4j", "RAG"],
    description: "A full-stack platform that turns GitHub repositories into queryable dependency and call graphs for code search, change impact analysis, architecture views and Claude-powered onboarding with file-level citations. A hybrid retrieval engine combining BM25F, Qwen3 embeddings, reciprocal rank fusion and graph-based query routing raised top-3 file retrieval accuracy from 78.3% to 98.3% on 60 held-out questions at 38 ms p95 latency.",
    metric: "98.3% Top-3 Retrieval @ 38ms p95", status: "PRODUCTION", statusColor: "var(--teal)",
    link: "https://github.com/shriya-1603/RepoMind",
    architecture: `GitHub Repo → AST Parsing → Dependency & Call Graphs (Neo4j)
                                         ↓
    Hybrid Retrieval: BM25F + Qwen3 Embeddings → Reciprocal Rank Fusion
                                         ↓
    Graph-based Query Routing → Claude Answers with File-level Citations`
  },
  {
    id: "02", title: "RAG Document Q&A: Fully Local Question Answering",
    tags: ["Python", "LangChain", "FAISS", "Ollama", "Llama 3"],
    description: "A fully local question-answering system over PDF, DOCX and TXT files using LangChain, FAISS and Llama 3 via Ollama. The vector index persists so files are embedded once, and every answer links to the passages it retrieved.",
    metric: "Cited Answers, 100% Local", status: "PRODUCTION", statusColor: "var(--teal)",
    link: "https://github.com/shriya-1603/rag-qa-system",
    demo: "https://rag-app-system.streamlit.app/",
    architecture: `Upload (PDF/DOCX/TXT) → Asynchronous Ingestion & Parsing
                                         ↓
    Semantic Chunking & Embedding → Persistent FAISS Vector DB
                                         ↓
    User Query → LangChain Retriever → Local Llama 3 (Ollama)`
  },
  {
    id: "03", title: "Uncertainty-Aware MRI-to-CT Synthesis (MS Capstone)",
    tags: ["PyTorch", "CBAM U-Net", "Deep Ensembles", "MC Dropout", "CUDA"],
    description: "Trained and compared 4 U-Net variants on SynthRAD2023 with 3-fold cross-validation; the CBAM attention U-Net reached 51.4 HU MAE, 28.08 dB PSNR and 0.8656 SSIM. Monte Carlo Dropout and a 5-model deep ensemble produce voxel-level uncertainty maps that correlate with observed error (Spearman ρ = 0.79, p < 0.0001).",
    metric: "51.4 HU MAE · 0.8656 SSIM", status: "RESEARCH", statusColor: "var(--coral)",
    link: "https://github.com/shriya-1603/uncertainty-aware-mri-ct-synthesis",
    architecture: `Brain MRI (SynthRAD2023) → 4 U-Net Variants (3-fold CV) → Synthetic CT
                                      ↓
    Voxel-wise Uncertainty (5-model Deep Ensemble + MC Dropout)
                                      ↓
    Uncertainty Maps vs Observed Error (Spearman ρ = 0.79, p < 0.0001)`
  },
  {
    id: "04", title: "CV Platform: Real-Time Computer Vision Web App",
    tags: ["Flask", "React", "OpenCV", "MediaPipe", "Docker"],
    description: "Eight real-time CV modules (face login, camera calibration, ArUco segmentation, MediaPipe pose and hand tracking) in a 2,300+ line Flask and React app with session-isolated REST APIs, MJPEG streaming and a single Docker deployment with CI/CD.",
    metric: "8 Real-Time CV Modules", status: "COMPLETE", statusColor: "var(--teal)",
    link: "https://github.com/shriya-1603/cv-platform",
    architecture: `Client (React UI) → Session-isolated REST APIs (Flask)
                                         ↓
    8 CV Modules: Face Login · Calibration · ArUco · Pose & Hand Tracking
                                         ↓
    Live MJPEG Streams → Single Docker Deployment with CI/CD`
  },
  {
    id: "05", title: "The Embedding Gazette: Interactive NLP News Explorer",
    tags: ["Python", "Streamlit", "Transformers", "scikit-learn", "NLP"],
    description: "Engineered an end-to-end NLP system comparing 5 text representations (Bag-of-Words to fine-tuned BERT) achieving up to 94.2% classification accuracy. Developed a newspaper-themed Streamlit UI featuring a real-time BBC RSS headlines classifier and an interactive t-SNE embedding space visualization for 1,500+ articles.",
    metric: "94.2% BERT Accuracy", status: "PRODUCTION", statusColor: "var(--teal)",
    link: "https://github.com/shriya-1603/Automated-News-Categorizaton-Using-Deep-Learning-and-Machine-Learning",
    demo: "https://huggingface.co/spaces/shriya-1603/news-embedding-explorer",
    architecture: `News Text / RSS Feed → Preprocessing & Cleaning (NLTK)
                                         ↓
    Feature Extraction (BoW / TF-IDF / Word2Vec / BERT / Fine-tuned BERT)
                                         ↓
    Classifier Suite (Naive Bayes / Logistic Regression / BERT Sequence Classification)
                                         ↓
    Visualisations (Plotly t-SNE) & Streamlit Newspaper Front-end`
  },
  {
    id: "06", title: "Padel Analytics: Sports Video Analytics Pipeline",
    tags: ["PyTorch", "YOLOv8", "OpenCV", "TrackNet", "Computer Vision"],
    description: "Turns raw match video into player heatmaps, ball trajectories and shot labels by chaining YOLOv8 and Faster R-CNN detection, TrackNet ball tracking, homography court mapping and ResNet-50 pose estimation.",
    metric: "Shot-by-Shot Match Breakdown", status: "COMPLETE", statusColor: "var(--teal)",
    link: "https://github.com/shriya-1603/Padel_Analytics",
    architecture: `Raw Match Video → Player Detection (YOLOv8 + Faster R-CNN)
                                         ↓
    Ball Tracking (TrackNet) + Homography Court Mapping
                                         ↓
    Pose Estimation (ResNet-50) → Heatmaps, Trajectories & Shot Labels`
  }
];

export const badges = [
  { t: "MS Computer Science (3.99 GPA)", bg: "var(--yellow)" },
  { t: "B.Tech AI & ML (3.7 GPA)", bg: "var(--coral)" },
  { t: "Former Associate SWE @ Micron", bg: "var(--teal)" },
  { t: "Graduate Research Assistant @ GSU", bg: "#ff5e62" },
  { t: "Oracle Fusion AI Agent Studio", bg: "var(--yellow)" },
  { t: "AWS Certified Practitioner", bg: "var(--coral)" }
];

export const experiences = [
  {
    company: "HESTIA Lab, Georgia State University",
    role: "Volunteer Researcher, Machine Learning",
    period: "Oct 2026 – Present",
    location: "Atlanta, GA (Remote)",
    bullets: [
      "Researching zero-shot vision-language model reasoning for driver takeover classification on the BATON dataset, with a human-in-the-loop evaluation framework combining visual context, driver behavior and vehicle telemetry.",
      "Built a modular Python pipeline for takeover detection, temporal consistency checks and lossless FFmpeg extraction of 15-second event windows with matching vehicle sensor data.",
      "Validated the pipeline with 48 automated tests on synthetic driving data covering event detection, frame-level accuracy, synchronization and data integrity."
    ]
  },
  {
    company: "Georgia State University",
    role: "Graduate Research Assistant, Software Engineering",
    period: "Jan 2025 – May 2026",
    location: "Atlanta, GA",
    bullets: [
      "Cut manual data review time by 60% across 8 research studies by co-developing a Flask and WebSocket analytics platform that visualizes behavioral experiment data in real time at under 50 ms latency.",
      "Improved the reliability of 8-hour experimental sessions by troubleshooting serial communication failures and refining MySQL event logging and ingestion for 16,000+ behavioral records.",
      "Built batch processing and LLM-based summarization for 10,000+ event records per study run, persisting results to AWS S3 and delivering them to researchers over WebSockets."
    ]
  },
  {
    company: "Micron Technology",
    role: "Associate Software Engineer, Full Stack",
    period: "Jul 2023 – Jul 2024",
    location: "Hyderabad, India",
    bullets: [
      "Built features for Micron's Yield Management System, including wafer map visualization, real-time defect analysis, and Sigma and IDL metrics, using Angular, TypeScript and ASP.NET Web API.",
      "Developed C# REST APIs and data filtering for manufacturing defect analysis workflows, contributing to a 25% improvement in defect identification accuracy.",
      "Cut query latency by 40% and critical API response times by 200 ms by redesigning MongoDB schemas, indexes and retrieval queries.",
      "Integrated Snowflake analytics and shipped Docker deployments through Azure DevOps with development, test and release teams.",
      "Received the Best Debutant Award."
    ]
  },
  {
    company: "Keshav Memorial Institute of Technology",
    role: "R&D Software Engineering Intern",
    period: "Nov 2022 – May 2023",
    location: "Hyderabad, India",
    bullets: [
      "Co-developed the Legacy Digitization Engine, engineering an end-to-end computer vision and localization pipeline using Python and OpenCV to automate textual extraction and multilingual translation across 1,500+ scanned engineering schemas.",
      "Developed an oriented-text localization layer and adaptive contrast filters to isolate non-horizontal scripts, optimizing bounding-box alignment and reducing downstream OCR parsing errors by 28%.",
      "Architected multi-threaded batch processing components to parallelize heavy pixel matrix transformations, slashing total file execution runtime by 35% while eliminating system memory leaks."
    ]
  }
];

export const contacts = [
  { label: "Email", value: "kotalashriyaa@gmail.com", href: "https://outlook.live.com/mail/0/deeplink/compose?to=kotalashriyaa%40gmail.com" },
  { label: "Phone", value: "+1 (404) 801-1709", href: "tel:+14048011709" },
  { label: "LinkedIn", value: "in/shriya-kotala", href: "https://www.linkedin.com/in/shriya-kotala-4a2655243/" },
  { label: "GitHub", value: "shriya-1603", href: "https://github.com/shriya-1603" },
];
