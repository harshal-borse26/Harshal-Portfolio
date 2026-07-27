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
    id: "ecoaudit-ai",
    title: "EcoAudit AI",
    status: "IN PROGRESS",
    category: "AI-Powered Carbon Footprint Management Platform",

    shortDescription:
      "An AI-powered platform that digitizes utility bills, extracts consumption data using OCR, calculates carbon emissions, and generates analytics dashboards for companies.",

    detailedDescription:
      "EcoAudit AI is an enterprise-focused sustainability platform designed to help organizations monitor and reduce their environmental impact. Companies can securely upload electricity, water, and fuel bills, where AI-powered OCR extracts key information automatically. The platform calculates estimated carbon emissions, generates analytical reports, provides company-wise and factory-wise insights, and helps organizations track sustainability metrics through an interactive dashboard.",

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
    featured: true,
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