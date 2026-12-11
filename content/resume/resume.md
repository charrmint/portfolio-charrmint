# Rutherford Calawagan

437-970-5862 · [rbcalawagan.ca@gmail.com](mailto:rbcalawagan.ca@gmail.com) · [LinkedIn](https://www.linkedin.com/in/rutherbc/) · [GitHub](https://github.com/charrmint)

## Education

### University of British Columbia

Bachelor of Computer Science · Vancouver, BC · Dec 2027 (expected)

3.8 GPA · Dean’s List

- Relevant coursework: Algorithms & Data Structures, Computer Systems, Software Construction, Computer Hardware and Operating Systems, Intermediate Algorithm Design and Analysis, and Computer Networking.

### University of the Philippines Diliman

Bachelor of Science in Mechanical Engineering

Magna Cum Laude · ME Class Valedictorian

## Work experience

### Trulioo

Software Engineer Intern · Vancouver, BC · May 2026 – Present

- Cut peak memory use by **80.4%** and encryption/decryption time by **49.2%** in an internal C# encryption library with a single preallocated buffer.
- Improved endpoint failover across **12 services** by modernizing **two C# SDKs** to refresh DNS resolution on new connections.
- Reduced local analytics setup from **45 to 10 minutes** with Floci-based AWS emulation, enabling end-to-end SQS and Kinesis tests across **four repositories**.
- Automated .NET 8-to-10 upgrades across **7 services**, updating **20+ dependencies** and remediating **30+ vulnerabilities** with a reusable coding-agent workflow.
- Reduced logging disk use by **80%** across **9 services** by correcting NLog retention and archive rotation.
- Reduced DynamoDB load across four AWS regions, saving up to **28 requests** and **200 seconds of combined queue slot time** per callback through retry-limit tuning.
- Cut regional callback executions by **75%** for a vendor accounting for **70% of requests** by routing callbacks to their originating AWS region.

### Procurify

Software Engineer Intern · Vancouver, BC · Sep 2025 – Apr 2026

- Cut database calls by **99% (3,200+ to 14)** and request latency by **25%** by replacing N+1 queries with batched retrieval.
- Reduced peak memory use by **84% (1.55 GB to 253 MB)** in audit-log version history through ID-based batching.
- Resolved concurrent integration-status update failures with PonyORM row-level locking.
- Built permission-aware APIs and React indicators that show each user’s Pro or Basic billing tier.

### University of British Columbia

Software Development – Research Assistant · Vancouver, BC · Apr 2025 – Jul 2025

- Built Python pipelines that transformed market data into **5-day and 60-day chart images** for CNN-based training and evaluation, reproducing a published AI-in-finance methodology.
- Accelerated 60-day preprocessing by approximately **25%** by reusing parsed CSV data and normalized price arrays.

Reference paper: [(Re-)Imag(in)ing Price Trends](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3756587)

## Engineering teams

### UBC Biomedical Engineering Student Team · MOSS

Software Developer · Sep 2026 – Present

- Develop an open-source visual platform for real-time EEG and EMG signal-processing pipelines.
- Restored Apple Silicon Docker builds and startup across **two Rust services**; fixed pipeline validation timing and unsaved-work navigation, with **five regression tests** for the validation change.

[GitHub](https://github.com/UBCMint/fullstack-moss-app)

### UBC Concrete Canoe · NABIL

Software Developer · Sep 2026 – Present

- Develop a C++ hull-design application with Qt6 and OpenCascade. Implemented camera-relative 3D control-point dragging and distinct viewport interaction modes.

[GitHub](https://github.com/UBC-Concrete-Canoe/nabil-app)

### UBC Launchpad

Software Developer

- Design a distributed connectivity-monitoring platform with Raspberry Pi probes, a central Python server, HTTP polling, and Git commit traceability.

[GitHub](https://github.com/ubclaunchpad/connectivity)

## Projects

### OneKare

Hackathon project · Ruby on Rails, Hotwire, Python, Playwright, Databricks, PostgreSQL

- Built a daycare application platform that reuses parent and child information across provider-specific workflows and tracks application status.
- Automated provider-form completion with Python and Playwright, using Databricks model APIs to map fields to a shared schema and reusing validated mappings.
- Implemented the application with substantial coding-agent assistance.

[GitHub](https://github.com/charrmint/nw-jrvh) · [Devpost](https://devpost.com/software/onekare)

### RepPilot

Mobile-first workout tracking and progression · Jun 2026 – Present

- Built and deployed a Next.js and TypeScript platform with a normalized PostgreSQL schema for exercises, templates, sessions, and set-level history.
- Engineered a deterministic, versioned progression engine with persisted inputs and outputs, pain overrides, stall detection, and reproducible reason codes.
- Secured user data with Supabase Auth and row-level security, and integrated the OpenAI API for personalized coaching explanations.

[Live app](https://rep-pilot.vercel.app/) · [GitHub](https://github.com/charrmint/Rep-Pilot)

### FoodRadar

Food inventory and camera-assisted scanning · Apr 2025

- Built a MERN app for inventory management with Google Cloud Vision label detection, inventory REST APIs, JWT and bcrypt authentication, and custom Google OAuth 2.0 sign-in.

[GitHub](https://github.com/charrmint/FoodRadar)

## Leadership & additional experience

### UBC BCSSA

Professional Committee · Jan 2026 – Present

- Coordinate career-development events for BCS students, including speaker outreach, logistics, and promotion.

### Unilever

Future Leaders Programme – Supply Chain · Aug 2021 – Jul 2024

- Rotated through planning, manufacturing, customer experience, and logistics. Led production teams and process improvements, including a Python and Power BI tool that increased service level from **78% to 90%**.

## Technical skills

**Languages:** C#, Python, TypeScript, JavaScript, Java, C++, SQL, C, Rust, HTML/CSS.

**Frameworks & libraries:** .NET, ASP.NET Core, React, Next.js, Django, FastAPI, Node.js/Express, Ruby on Rails, Hotwire, Tailwind CSS, Qt6, OpenCascade, Tokio, React Flow.

**Cloud & infrastructure:** AWS, Docker, ECS, S3, RDS, SQS, Kinesis Data Streams, Floci, Vercel, Raspberry Pi.

**Databases & data access:** PostgreSQL, MySQL, MongoDB, DynamoDB, Supabase, PonyORM.

**Testing & tools:** xUnit, JUnit, pytest, Vitest, Playwright, Git, GitHub, GitLab, CircleCI, CI/CD, Postman, Bash.

**Observability:** Grafana, Kibana, Loki, NLog.

**AI tools & platforms:** Claude Code, OpenAI Codex, Cursor, OpenAI API, Databricks model APIs, Google Cloud Vision.
