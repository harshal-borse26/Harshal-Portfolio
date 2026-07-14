export const currentFocus = [
  "Cloud Native Applications",
  "MERN Stack",
  "Serverless Architecture",
  "AWS Infrastructure",
];

export const engineeringStats = [
  { label: "Technologies", value: 18 },
  { label: "Projects", value: 10 },
  { label: "AWS Services", value: 8 },
  { label: "Years Learning", value: 2 },
];

export const modules = [
  {
    id: "languages",
    title: "Programming Languages",
    subtitle: "Core engineering languages",
    accentColor: "#eab308", // yellow
    skills: [
      { name: "Java", icon: "java", brandColor: "#f89820", experience: "Intermediate" },
      { name: "Python", icon: "python", brandColor: "#3776AB", experience: "Intermediate" },
      { name: "JavaScript", icon: "javascript", brandColor: "#F7DF1E", experience: "Advanced" },
      { name: "TypeScript", icon: "typescript", brandColor: "#3178C6", experience: "Learning" },
      { name: "C", icon: "c", brandColor: "#A8B9CC", experience: "Basic" },
    ],
  },
  {
    id: "frontend",
    title: "Frontend Architecture",
    subtitle: "Client-side Development",
    accentColor: "#3B82F6", // blue
    skills: [
      { name: "React", icon: "react", brandColor: "#61DAFB", experience: "Advanced", projects: ["BookStore", "Portfolio", "KidTales Dashboard"] },
      { name: "HTML5", icon: "html5", brandColor: "#E34F26", experience: "Advanced" },
      { name: "CSS3", icon: "css3", brandColor: "#1572B6", experience: "Advanced" },
      { name: "Tailwind CSS", icon: "tailwindcss", brandColor: "#06B6D4", experience: "Daily Use" },
      { name: "Vite", icon: "vite", brandColor: "#646CFF", experience: "Daily Use" },
    ],
  },
  {
    id: "backend",
    title: "Backend Systems",
    subtitle: "API & Server Logic",
    accentColor: "#22c55e", // green
    skills: [
      { name: "Node.js", icon: "nodejs", brandColor: "#339933", experience: "Advanced" },
      { name: "Express.js", icon: "express", brandColor: "#000000", experience: "Advanced" },
      { name: "REST API", icon: "restapi", brandColor: "#ffffff", experience: "Advanced" },
      { name: "JWT", icon: "jwt", brandColor: "#000000", experience: "Advanced" },
    ],
  },
  {
    id: "database",
    title: "Databases",
    subtitle: "Data Storage & Management",
    accentColor: "#10b981", // emerald
    skills: [
      { name: "MongoDB", icon: "mongodb", brandColor: "#47A248", experience: "Advanced" },
      { name: "MySQL", icon: "mysql", brandColor: "#4479A1", experience: "Intermediate" },
      { name: "DynamoDB", icon: "amazondynamodb", brandColor: "#4053D6", experience: "Learning" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud Infrastructure",
    subtitle: "AWS Production Pipeline",
    accentColor: "#f97316", // orange – hero module
    hero: true,
    skills: [
      { name: "EC2", icon: "amazonec2", brandColor: "#FF9900", experience: "Intermediate" },
      { name: "S3", icon: "amazons3", brandColor: "#569A31", experience: "Intermediate" },
      { name: "Lambda", icon: "awslambda", brandColor: "#FF9900", experience: "Intermediate" },
      { name: "API Gateway", icon: "amazonapigateway", brandColor: "#FF9900", experience: "Intermediate" },
      { name: "CloudWatch", icon: "amazoncloudwatch", brandColor: "#FF9900", experience: "Learning" },
      { name: "IAM", icon: "amazoniam", brandColor: "#FF9900", experience: "Learning" },
      { name: "DynamoDB", icon: "amazondynamodb", brandColor: "#4053D6", experience: "Learning" },
    ],
    connections: [
      ["EC2", "S3"],
      ["S3", "Lambda"],
      ["Lambda", "API Gateway"],
      ["API Gateway", "CloudWatch"],
      ["IAM", "EC2"],
      ["IAM", "Lambda"],
      ["DynamoDB", "Lambda"],
    ],
  },
  {
    id: "tools",
    title: "Development Workflow",
    subtitle: "Toolchain & DevOps",
    accentColor: "#9ca3af", // gray
    skills: [
      { name: "Git", icon: "git", brandColor: "#F05032", experience: "Advanced" },
      { name: "GitHub", icon: "github", brandColor: "#181717", experience: "Advanced" },
      { name: "VS Code", icon: "vscode", brandColor: "#007ACC", experience: "Daily Use" },
      { name: "Docker", icon: "docker", brandColor: "#2496ED", experience: "Intermediate" },
      { name: "Linux", icon: "linux", brandColor: "#FCC624", experience: "Intermediate" },
      { name: "Postman", icon: "postman", brandColor: "#FF6C37", experience: "Daily Use" },
      { name: "Kubernetes", icon: "kubernetes", brandColor: "#326CE5", experience: "Learning" },
    ],
  },
];

// Pre‑computed lookup for quick relationship lines on hover
export const techRelations = {
  react: ["vite", "tailwindcss", "html5", "css3"],
  nodejs: ["express", "mongodb", "jwt", "docker", "restapi"],
  express: ["nodejs", "restapi", "jwt"],
  mongodb: ["nodejs", "express"],
  aws: ["ec2", "s3", "lambda", "apigateway", "cloudwatch", "iam", "dynamodb"],
  docker: ["nodejs", "kubernetes"],
  // Add more as needed
};