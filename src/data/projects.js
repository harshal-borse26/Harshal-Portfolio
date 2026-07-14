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
      "React", "Node.js", "Express.js", "MongoDB", "JWT Authentication", "Tailwind CSS", "REST API"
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
    id: "ecotrack",
    title: "EcoTrack",
    status: "COMPLETED",
    category: "Full-Stack Civic Issue Reporting & Resolution System",
    shortDescription:
      "A civic issue reporting platform that enables citizens to report public infrastructure problems while allowing government authorities to efficiently manage, assign, and resolve complaints.",
    detailedDescription:
      "EcoTrack is a full-stack web application designed to bridge the communication gap between citizens and local authorities. Users can report issues such as potholes, garbage accumulation, broken streetlights, water leakage, road damage, and illegal dumping by submitting descriptions, images, and locations. Government authorities can monitor reports through an administrative dashboard, assign issues to departments, update complaint statuses, and track overall resolution progress.",
    technologies: [
      "React", "Node.js", "Express.js", "MongoDB", "JWT Authentication", "Google Maps API", "Cloudinary"
    ],
    features: [
      "Secure User Authentication",
      "Complaint Registration",
      "Image Upload Support",
      "Location-Based Reporting",
      "Complaint Tracking",
      "Status Updates",
      "Authority Dashboard",
      "Department Management",
      "Search & Filtering",
      "Analytics Dashboard",
    ],
    architecture: {
      frontend: "React",
      backend: "Express.js",
      database: "MongoDB",
      auth: "JWT",
      maps: "Google Maps API",
      storage: "Cloudinary",
    },
    image: "/assets/projects/ecotrack.png",
    live: "#",
    github: "#",
    featured: false,
  },
  {
    id: "kidtales-ai",
    title: "KidTales AI",
    status: "LIVE",
    category: "AWS Serverless Cloud Application",
    shortDescription:
      "A serverless storytelling platform that converts uploaded text stories into narrated audio using AWS cloud services. Built with a scalable event-driven architecture and a single AWS Lambda function.",
    detailedDescription:
      "KidTales AI is a cloud-native storytelling application developed using AWS serverless technologies. Teachers can upload story files through the web application, which are securely stored in Amazon S3 using pre-signed URLs. A single AWS Lambda function is triggered automatically to process the uploaded story, generate speech using Amazon Polly, store the generated MP3 back into S3, and save metadata in DynamoDB.",
    technologies: [
      "AWS Lambda", "Amazon S3", "Amazon API Gateway", "Amazon Polly", "Amazon DynamoDB", "React", "Node.js"
    ],
    features: [
      "Text File Upload",
      "Secure Pre-Signed URL Generation",
      "Automatic S3 Event Trigger",
      "Text-to-Speech Conversion",
      "MP3 Generation",
      "Metadata Storage",
      "Serverless Architecture",
      "Event-Driven Workflow",
      "Cloud-Based Processing",
    ],
    architecture: {
      frontend: "React",
      api: "API Gateway",
      compute: "AWS Lambda",
      storage: "Amazon S3",
      database: "DynamoDB",
      tts: "Amazon Polly",
    },
    image: "/assets/projects/kidtales.png",
    live: "#",
    github: "#",
    featured: false,
  },
];