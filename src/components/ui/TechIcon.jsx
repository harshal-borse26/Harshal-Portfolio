import * as simpleIcons from "simple-icons";

// Map our internal icon names to simple-icons keys
const iconKeyMap = {
  react: "siReact",
  "node.js": "siNodedotjs",
  nodejs: "siNodedotjs",
  express: "siExpress",
  expressjs: "siExpress",
  mongodb: "siMongodb",
  mysql: "siMysql",
  postgresql: "siPostgresql",
  aws: "siAmazonaws",
  ec2: "siAmazonec2",
  amazonec2: "siAmazonec2",
  s3: "siAmazons3",
  amazons3: "siAmazons3",
  lambda: "siAwslambda",
  awslambda: "siAwslambda",
  "api gateway": "siAmazonapigateway",
  apigateway: "siAmazonapigateway",
  amazonapigateway: "siAmazonapigateway",
  linux: "siLinux",
  apache: "siApache",
  nginx: "siNginx",
  java: "siJava",
  python: "siPython",
  javascript: "siJavascript",
  typescript: "siTypescript",
  html: "siHtml5",
  html5: "siHtml5",
  css: "siCss3",
  css3: "siCss3",
  tailwind: "siTailwindcss",
  tailwindcss: "siTailwindcss",
  vite: "siVite",
  git: "siGit",
  github: "siGithub",
  vscode: "siVisualstudiocode",
  postman: "siPostman",
  canva: "siCanva",
  jwt: "siJsonwebtokens",
  restapi: "siPostman",          // fallback
  docker: "siDocker",
  kubernetes: "siKubernetes",
  dynamodb: "siAmazondynamodb",
  amazondynamodb: "siAmazondynamodb",
  cloudwatch: "siAmazoncloudwatch",
  amazoncloudwatch: "siAmazoncloudwatch",
  iam: "siAmazoniam",
  amazoniam: "siAmazoniam",
  cplusplus: "siCplusplus",
  cpp: "siCplusplus",
  c: "siC",
  framermotion: "siFramer",
  socketio: "siSocketdotio",
  // For Amazon RDS, Simple Icons may not have a dedicated icon,
  // so we use a generic database icon (siAmazondynamodb or siMysql)
  amazonrds: "siMysql",          // fallback: you can replace with a better DB icon
};

export default function TechIcon({ name, className = "", size = 24, color = null }) {
  const lowerName = name?.toLowerCase() || "";
  const key = iconKeyMap[lowerName] || null;
  const icon = key ? simpleIcons[key] : null;
  const path = icon?.path;

  if (path) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color || "currentColor"}
        className={`inline-block ${className}`}
      >
        <path d={path} />
      </svg>
    );
  }

  // Final fallback (should rarely happen)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block ${className}`}
    >
      <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />
    </svg>
  );
}