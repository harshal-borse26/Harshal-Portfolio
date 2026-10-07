export const projects = [
  {
    id: "bookstore",
    title: "BookStore",
    status: "LIVE",
    category: "Full-Stack MERN Application",
    shortDescription:
      "A production-ready online bookstore built using the MERN stack, featuring secure authentication, role-based access control, inventory management, and order processing.",

    detailedDescription:
      "BookStore is a complete full-stack e-commerce application that allows users to browse books, search by title or author, manage their shopping experience, and securely authenticate using JWT. Administrators have access to a dedicated dashboard for inventory management, book uploads, and order administration. The application follows clean architecture principles with reusable React components and RESTful backend APIs.",

    challenge:
      "Traditional bookstores lack unified inventory synchronization, secure role-based administration, and instantaneous search capabilities across large literary catalogs.",

    solution:
      "Engineered an end-to-end MERN ecommerce system with stateless JWT session guards, real-time stock state validation, and a dedicated administrative inventory control cockpit.",

    keyHighlights: [
      "Role-Based Access Control (RBAC)",
      "Stateless JWT Authentication",
      "Real-Time Stock Synchronization",
    ],

    workflow: [
      {
        step: "01",
        phase: "Client Ingress",
        title: "Storefront & Catalog Browsing",
        tech: "React 19 + Tailwind",
        description:
          "Customers explore the catalog via instant search, genre filters, interactive reader ratings, and dynamic shopping carts.",
        badge: "Client Layer",
      },
      {
        step: "02",
        phase: "Identity Guard",
        title: "JWT Authentication & Security",
        tech: "JWT + Custom Middleware",
        description:
          "Enforces cryptographic session validation and separates customer endpoints from restricted administrator routes.",
        badge: "Security Layer",
      },
      {
        step: "03",
        phase: "Business Logic",
        title: "Order & Inventory REST API",
        tech: "Node.js + Express.js",
        description:
          "Handles checkout state transitions, stock validations, order processing, and administrative book metadata updates.",
        badge: "API Routing",
      },
      {
        step: "04",
        phase: "Persistence Layer",
        title: "MongoDB Document Storage",
        tech: "MongoDB Database",
        description:
          "Maintains relational integrity across users, book documents, transactional orders, and inventory models with sub-50ms reads.",
        badge: "Data Store",
      },
      {
        step: "05",
        phase: "Administrative Ops",
        title: "Live Operations Dashboard",
        tech: "Admin Control Cockpit",
        description:
          "Store owners monitor real-time purchase transactions, fulfill customer orders, and publish new inventory instantly.",
        badge: "Output & Ops",
      },
    ],

    technologies: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "JWT Authentication",
      "Tailwind CSS",
      "REST API",
    ],

    features: [
      "User Authentication & Authorization",
      "Role-Based Access Control",
      "Book Search & Filtering",
      "Inventory Management",
      "Admin Dashboard",
      "Order Management",
      "Responsive UI",
      "RESTful API Architecture",
    ],

    architecture: {
      frontend: "React",
      backend: "Node.js + Express",
      database: "MongoDB",
      auth: "JWT",
    },

    image: "/assets/projects/bookstore.png",
    live: "https://bookstore-eweb.vercel.app/",
    github: "https://github.com/harshal-borse26/Book_Store",
    featured: true,
  },

  {
    id: "applytogether",
    title: "ApplyTogether",
    status: "LIVE",
    category: "Collaborative Internship Management Platform",
    shortDescription:
      "A collaborative internship application platform that helps student groups discover opportunities, manage applications, share resumes, and coordinate the complete internship workflow from one dashboard.",

    detailedDescription:
      "ApplyTogether is a multi-user collaboration platform built for student cohorts to discover, share, and manage internship opportunities while coordinating applications within a private group. Students can establish private workspaces, invite peers via automated email workflows, share vetted listings, link personal applications to tracked opportunities, and securely store resumes in the cloud. Designed with role-based and group-scoped access control, the system ensures data isolation while fostering collective accountability.",

    challenge:
      "Students often manage internship opportunities, applications, resumes, deadlines, and group communication across fragmented tools, creating confusion over who applied where and missed cutoff dates.",

    solution:
      "Engineered a centralized multi-user workspace featuring group-scoped access control, real-time application pipelines, Cloudinary resume storage, and automated Nodemailer invitation flows.",

    keyHighlights: [
      "Group-Scoped Data Isolation & RBAC",
      "Cloudinary Resume Cloud Vault",
      "Automated Nodemailer Invitations",
    ],

    workflow: [
      {
        step: "01",
        phase: "Identity & Ingress",
        title: "Registration & JWT Authentication",
        tech: "React + JWT + bcrypt",
        description:
          "Students register with encrypted credentials, authenticate via stateless JWT tokens, and access secure session-guarded route trees.",
        badge: "Auth Layer",
      },
      {
        step: "02",
        phase: "Cohort Workspace",
        title: "Group Creation & Email Invites",
        tech: "Node.js + Nodemailer",
        description:
          "Group owners establish private cohorts and dispatch dynamic email invitation links to teammates with accept/revoke workflows.",
        badge: "Collaboration",
      },
      {
        step: "03",
        phase: "Opportunity Hub",
        title: "Shared Opportunity Management",
        tech: "Express.js REST API",
        description:
          "Members post and curate job openings with deadline tracking, application URLs, recruiter contacts, and group-scoped access.",
        badge: "API Routing",
      },
      {
        step: "04",
        phase: "Document Storage",
        title: "Cloudinary Resume Cloud Vault",
        tech: "Cloudinary CDN",
        description:
          "Applicants securely upload PDF resumes and portfolio documents, stored in the cloud with instant preview availability.",
        badge: "Cloud Storage",
      },
      {
        step: "05",
        phase: "Pipeline Tracking",
        title: "Application Pursuit Dashboard",
        tech: "MongoDB + Mongoose",
        description:
          "Tracks application lifecycles across Submitted, In Review, and Archived stages with urgency countdowns and cohort stats.",
        badge: "Data & Delivery",
      },
    ],

    technologies: [
      "React",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "JWT",
      "bcrypt",
      "Cloudinary",
      "Nodemailer",
      "REST API",
    ],

    features: [
      "Group & Member Management",
      "Internship Opportunity Sharing",
      "Application Pipeline Tracking",
      "JWT Authentication & bcrypt",
      "Role-Based Authorization",
      "Cloudinary Resume Management",
      "Deadline Urgency Tracking",
      "Collaborative Dashboard",
      "Email Invitation Workflows",
      "Group-Scoped Data Isolation",
    ],

    architecture: {
      frontend: "React",
      backend: "Node.js + Express",
      database: "MongoDB + Mongoose",
      storage: "Cloudinary",
      email: "Nodemailer",
      auth: "JWT + bcrypt",
    },

    image: "/assets/projects/applytogether.png",
    live: "https://apply-together.onrender.com/",
    github: "https://github.com/harshal-borse26/apply-together",
    featured: false,
  },

  {
    id: "ecoaudit-ai",
    title: "EcoAudit AI",
    status: "LIVE",
    category: "AI-Powered Carbon Footprint Management Platform",

    shortDescription:
      "An AI-powered platform that digitizes utility bills, extracts consumption data using OCR, calculates carbon emissions, and generates analytics dashboards for companies.",

    detailedDescription:
      "EcoAudit AI is an enterprise-focused sustainability platform designed to help organizations monitor and reduce their environmental impact. Companies can securely upload electricity, water, and fuel bills, where AI-powered OCR extracts key information automatically. The platform calculates estimated carbon emissions, generates analytical reports, provides company-wise and factory-wise insights, and helps organizations track sustainability metrics through an interactive dashboard.",

    challenge:
      "Enterprises struggle to monitor corporate carbon emissions due to fragmented utility bills, error-prone manual data entry, and lack of automated Scope 1 & 2 reporting.",

    solution:
      "Built an AI-automated corporate sustainability pipeline that ingests utility documents via OCR, automates emission calculations, and delivers factory-wise carbon audit intelligence.",

    keyHighlights: [
      "AI-Powered Multi-Utility OCR",
      "Scope 1 & Scope 2 Emissions Engine",
      "Factory-Level Audit Analytics",
    ],

    workflow: [
      {
        step: "01",
        phase: "Document Ingestion",
        title: "Bill Ingestion & Format Check",
        tech: "React Client + File API",
        description:
          "Facility managers upload utility documents (Electricity, Water, Fuel) in PDF or image format with client-side verification.",
        badge: "Ingestion Layer",
      },
      {
        step: "02",
        phase: "Cloud Storage",
        title: "Encrypted AWS S3 Bucket",
        tech: "Amazon S3",
        description:
          "Uploads are encrypted at rest and staged with pre-signed secure identifiers for asynchronous AI pipeline processing.",
        badge: "Cloud Vault",
      },
      {
        step: "03",
        phase: "Intelligence Pipeline",
        title: "Gemini AI & OCR Extraction",
        tech: "Gemini Vision + OCR",
        description:
          "Extracts unstructured consumption figures (kWh, metric tonnes, litres), billing periods, and facility identifiers automatically.",
        badge: "AI Extraction",
      },
      {
        step: "04",
        phase: "Emissions Engine",
        title: "Carbon Accounting & Prisma ORM",
        tech: "Node.js + Prisma + MySQL",
        description:
          "Calculates GHG Scope 1 & Scope 2 carbon equivalents, recording audit trails and facility metrics into relational MySQL schemas.",
        badge: "Compute Engine",
      },
      {
        step: "05",
        phase: "Analytics Delivery",
        title: "Executive Insights & PDF Export",
        tech: "Interactive Dashboard",
        description:
          "Visualizes factory-wise carbon trends, flags anomalous spikes, and exports compliance-ready corporate sustainability PDFs.",
        badge: "Delivery Layer",
      },
    ],

    technologies: [
      "React",
      "Node.js",
      "Express.js",
      "MySQL",
      "Prisma ORM",
      "JWT Authentication",
      "OCR",
      "AWS S3",
    ],

    features: [
      "Company Authentication",
      "Role-Based Access Control",
      "AI Bill Analysis",
      "OCR Data Extraction",
      "Carbon Emission Calculation",
      "Monthly Sustainability Reports",
      "Factory-wise Analytics",
      "Interactive Dashboard",
      "PDF Report Generation",
      "Secure File Upload",
    ],

    architecture: {
      frontend: "React",
      backend: "Node.js + Express",
      database: "MySQL",
      orm: "Prisma",
      ai: "Gemini AI + OCR",
      storage: "AWS S3",
    },

    image: "/assets/projects/ecoaudit.png",
    live: "https://ecoauditgo.vercel.app/",
    github: "https://github.com/harshal-borse26/ecoaudit-ai",
    featured: false,
  },

  {
    id: "facial-emotion-detection",
    title: "Facial Emotion Detection",
    status: "LIVE",
    category: "AWS Serverless Computer Vision Application",

    shortDescription:
      "A serverless AI application that detects human emotions from uploaded images using Amazon Rekognition and a fully event-driven AWS architecture.",

    detailedDescription:
      "Facial Emotion Detection is an AWS cloud-native application that allows users to upload facial images and receive AI-based emotion analysis in real time. Images are securely uploaded to Amazon S3, processed by AWS Lambda, analyzed using Amazon Rekognition, and the detected emotions are returned through API Gateway. The project demonstrates a scalable serverless architecture with secure cloud storage, event-driven processing, and RESTful APIs.",

    challenge:
      "Traditional computer vision deployments require heavy dedicated servers, costly infrastructure maintenance, and suffer from high latency during traffic spikes.",

    solution:
      "Architected a fully event-driven AWS serverless computer vision pipeline that performs sub-second facial emotion inference with zero server maintenance.",

    keyHighlights: [
      "100% Serverless Cloud-Native Architecture",
      "Sub-Second Amazon Rekognition Inference",
      "Auto-Scaling Event-Driven Pipeline",
    ],

    workflow: [
      {
        step: "01",
        phase: "Capture & Client",
        title: "Webcam / Portrait Capture",
        tech: "HTML5 Canvas + JavaScript",
        description:
          "Users capture or upload facial portraits directly in the browser with instant client-side boundary and aspect validation.",
        badge: "Client Capture",
      },
      {
        step: "02",
        phase: "API Ingress",
        title: "Amazon API Gateway",
        tech: "AWS API Gateway",
        description:
          "Routes HTTPS requests securely into the AWS private cloud, managing throttling, CORS headers, and request payloads.",
        badge: "Cloud Ingress",
      },
      {
        step: "03",
        phase: "Serverless Execution",
        title: "Event-Driven AWS Lambda",
        tech: "AWS Lambda (Python)",
        description:
          "Spins up serverless execution containers on demand within milliseconds, coordinating storage and Rekognition analysis.",
        badge: "Serverless Compute",
      },
      {
        step: "04",
        phase: "Neural Vision",
        title: "Amazon Rekognition AI",
        tech: "Amazon Rekognition",
        description:
          "Neural models analyze facial landmarks, detecting primary emotions (Joy, Surprise, Calm, etc.) with confidence percentiles.",
        badge: "Computer Vision",
      },
      {
        step: "05",
        phase: "Real-Time Telemetry",
        title: "Emotion Classification HUD",
        tech: "Real-Time Response",
        description:
          "Streams mapped emotional confidence telemetry back to the user interface HUD in sub-second round-trip latency.",
        badge: "HUD Output",
      },
    ],

    technologies: [
      "AWS Lambda",
      "Amazon Rekognition",
      "Amazon S3",
      "API Gateway",
      "Python",
      "JavaScript",
      "HTML",
      "CSS",
    ],

    features: [
      "Image Upload",
      "Emotion Detection",
      "Amazon Rekognition Integration",
      "Serverless Architecture",
      "REST API",
      "Real-Time Analysis",
      "Cloud Storage",
      "Responsive Interface",
      "AWS Cloud Deployment",
    ],

    architecture: {
      frontend: "HTML + CSS + JavaScript",
      api: "Amazon API Gateway",
      compute: "AWS Lambda",
      ai: "Amazon Rekognition",
      storage: "Amazon S3",
    },

    image: "/assets/projects/facial-emotion.png",
    live: "https://github.com/harshal-borse26/facial-emotion-detection",
    github: "https://github.com/harshal-borse26/facial-emotion-detection",
    featured: false,
  },
];