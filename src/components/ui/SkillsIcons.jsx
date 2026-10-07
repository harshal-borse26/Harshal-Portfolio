import React from 'react';

// Crisp, dedicated inline SVGs for all Tech Stack technologies
// Zero network dependencies — renders instantly and reliably in all environments

export function ReactIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="-11.5 -10.23174 23 20.46348" className={className}>
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}

export function BootstrapIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#7952B3" className={className}>
      <rect width="24" height="24" rx="4.8" fill="#7952B3" />
      <path d="M7 6.5h4.8c2 0 3.2 1 3.2 2.5 0 1-.6 1.8-1.6 2.2 1.3.3 2.1 1.3 2.1 2.6 0 1.8-1.4 2.7-3.5 2.7H7V6.5zm2.3 3.8h2.2c.8 0 1.3-.4 1.3-1.1 0-.7-.5-1.1-1.3-1.1H9.3v2.2zm0 4.4h2.5c.9 0 1.5-.4 1.5-1.2 0-.8-.6-1.2-1.5-1.2H9.3v2.4z" fill="#FFF" />
    </svg>
  );
}

export function TailwindIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#06B6D4" className={className}>
      <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.335 6.182 14.974 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.335 13.382 8.974 12 6.001 12z" />
    </svg>
  );
}

export function Html5Icon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#E34F26" className={className}>
      <path d="M3 2l1.8 20.2L12 24l7.2-1.8L21 2H3zm14.6 5.8H8.8l.2 2.5h8.4l-.8 8.4-4.4 1.2-4.4-1.2-.3-3.4h2.5l.2 1.8 2 .5 2-.5.3-3.1H6.1L5.5 5.3h12.3l-.2 2.5z" />
    </svg>
  );
}

export function Css3Icon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#1572B6" className={className}>
      <path d="M3 2l1.8 20.2L12 24l7.2-1.8L21 2H3zm14.6 5.8H8.8l.2 2.5h8.4l-.8 8.4-4.4 1.2-4.4-1.2-.3-3.4h2.5l.2 1.8 2 .5 2-.5.3-3.1H6.1L5.5 5.3h12.3l-.2 2.5z" />
    </svg>
  );
}

export function FirebaseIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4.5 17.5L7.2 3.8a.5.5 0 0 1 .9-.2l3.4 6.4-7 7.5z" fill="#FFA000" />
      <path d="M4.5 17.5l7-7.5 4.3-8.2a.5.5 0 0 1 .9.1L20 17.5 12 22 4.5 17.5z" fill="#FFCA28" />
      <path d="M12 22l8-4.5-3.3-15.5a.5.5 0 0 0-.9-.1L12 22z" fill="#F57C00" />
    </svg>
  );
}

export function NodeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#5FA04E" className={className}>
      <path d="M12 2l9 5.2v10.4l-9 5.2-9-5.2V7.2L12 2zm0 2.3L4.8 8.5v7l7.2 4.2 7.2-4.2v-7L12 4.3z" />
      <text x="12" y="15" textAnchor="middle" fill="#5FA04E" fontSize="9" fontWeight="bold" fontFamily="monospace">JS</text>
    </svg>
  );
}

export function ExpressIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#FFFFFF" className={className}>
      <text x="3" y="17" fill="#FFFFFF" fontSize="15" fontWeight="bold" fontFamily="sans-serif">ex</text>
    </svg>
  );
}

export function MongoDbIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#47A248" className={className}>
      <path d="M12 1.5C11.5 3 6 8.5 6 14c0 3.3 2.7 6 6 6s6-2.7 6-6c0-5.5-5.5-11-6-12.5zm0 18.5c-.3 0-.5-.2-.5-.5V3.5c.2.5 4.5 4.8 4.5 10.5 0 2.8-2.2 5-5 5z" />
    </svg>
  );
}

export function PostgresIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#336791" className={className}>
      <path d="M12 2C7 2 4 5 4 10c0 4 2 7 5 8v2c0 1 1 2 2 2h2c1 0 2-1 2-2v-2c3-1 5-4 5-8 0-5-3-8-8-8zm-2 16c-2.2 0-4-2.2-4-5s1.8-5 4-5v10zm4 0v-10c2.2 0 4 2.2 4 5s-1.8 5-4 5z" />
    </svg>
  );
}

export function RedisIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#DC382D" className={className}>
      <path d="M2 7l10-4 10 4-10 4L2 7zm0 5l10 4 10-4v3l-10 4-10-4v-3zm0 5l10 4 10-4v3l-10 4-10-4v-3z" />
    </svg>
  );
}

export function DockerIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#2496ED" className={className}>
      <path d="M4 11h2v2H4zm3 0h2v2H7zm3 0h2v2h-2zm3 0h2v2h-2zm-6-3h2v2H7zm3 0h2v2h-2zm3 0h2v2h-2zm3 0h2v2h-2zm-3-3h2v2h-2zm9.5 7.5c-.3-.2-.8-.2-1.1 0-1 .7-2.3.9-3.5.7-1-.2-1.9-.8-2.5-1.6-.2-.2-.4-.3-.7-.3H2c-.6 0-1 .4-1 1 0 4.4 3.6 8 8 8 5.5 0 9.8-4 10.9-9.1.5-.2.9-.6 1.1-1.1.2-.5.1-1-.2-1.4z" />
    </svg>
  );
}

export function JwtIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function PostmanIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#FF6C37" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 5l4 7h-3v7h-2v-7H8l4-7z" fill="#FFF" />
    </svg>
  );
}

export function PythonIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M11.9 2c-3.1 0-5 .6-5 2.6v2h5.1v.8H4.6C2.6 7.4 2 9.2 2 12.3c0 3 1.3 4.9 3.3 5v-2.4c0-2.3 1.9-4.3 4.3-4.3h4.6c.7 0 1.3-.6 1.3-1.3V4.6c0-2-2.5-2.6-5.6-2.6zm-1.8 1.5c.5 0 .9.4.9.9s-.4.9-.9.9-.9-.4-.9-.9.4-.9.9-.9z" fill="#3776AB" />
      <path d="M12.1 22c3.1 0 5-.6 5-2.6v-2H12v-.8h7.4c2 0 2.6-1.8 2.6-4.9 0-3-1.3-4.9-3.3-5v2.4c0 2.3-1.9 4.3-4.3 4.3H9.8c-.7 0-1.3.6-1.3 1.3v6.7c0 2 2.5 2.6 5.6 2.6zm1.8-1.5c-.5 0-.9-.4-.9-.9s.4-.9.9-.9.9.4.9.9-.4.9-.9.9z" fill="#FFD43B" />
    </svg>
  );
}

export function JavaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#F89820" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="1" x2="6" y2="4" stroke="#5382A1" />
      <line x1="10" y1="1" x2="10" y2="4" stroke="#5382A1" />
      <line x1="14" y1="1" x2="14" y2="4" stroke="#5382A1" />
    </svg>
  );
}

export function JsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#F7DF1E" className={className}>
      <rect width="24" height="24" rx="4" fill="#F7DF1E" />
      <path d="M7 17.5c.8.5 1.7.8 2.6.8 1.5 0 2.4-.7 2.4-2.1v-6.7h-1.8v6.7c0 .6-.3.9-.9.9-.5 0-.9-.2-1.3-.4l-1 1.1zm9.3.3c2 0 3.3-1 3.3-2.7 0-1.6-1-2.3-2.5-2.9-.9-.4-1.4-.7-1.4-1.3 0-.5.4-.9 1.2-.9.7 0 1.4.3 1.9.7l.9-1.3c-.7-.6-1.7-.9-2.8-.9-1.9 0-3.1 1.1-3.1 2.6 0 1.5.9 2.3 2.4 2.8.9.4 1.5.8 1.5 1.4 0 .6-.5 1-1.4 1-.9 0-1.8-.4-2.4-.9l-.9 1.3c.9.8 2.2 1.2 3.3 1.2z" fill="#000" />
    </svg>
  );
}

export function GitIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#F05032" className={className}>
      <path d="M21.6 10.9L13.1 2.4c-.6-.6-1.5-.6-2.1 0l-2 2 2.7 2.7c.6-.2 1.3-.1 1.8.4.5.5.7 1.2.5 1.8l2.6 2.6c.6-.2 1.3-.1 1.8.4.8.8.8 2 0 2.8-.8.8-2 .8-2.8 0-.6-.6-.7-1.4-.4-2.1L12.7 10v4.7c.3.2.6.5.7.8.8.8.8 2 0 2.8-.8.8-2 .8-2.8 0-.8-.8-.8-2 0-2.8.3-.3.6-.5 1-.6V9.8c-.4-.1-.7-.3-1-.6-.6-.6-.7-1.4-.4-2.1L7.5 4.4 2.4 9.5c-.6.6-.6 1.5 0 2.1l8.5 8.5c.6.6 1.5.6 2.1 0l8.5-8.5c.7-.6.7-1.6.1-2.2z" />
    </svg>
  );
}

export function VsCodeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#007ACC" className={className}>
      <path d="M17.5 2.5l-9.3 8.7L4.5 8 2 9.5 5.5 12 2 14.5l2.5 1.5 3.7-3.2 9.3 8.7 4.5-2.2V4.7L17.5 2.5zm1 14.7l-7.2-5.2 7.2-5.2v10.4z" />
    </svg>
  );
}

export function DsaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="18" cy="5" r="3" fill="#D4AF37" />
      <circle cx="6" cy="12" r="3" fill="#D4AF37" />
      <circle cx="18" cy="19" r="3" fill="#D4AF37" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

export function CIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#A8B9CC" className={className}>
      <rect width="24" height="24" rx="5" fill="#336791" />
      <path d="M16 8.5c-.9-.6-2-.9-3.2-.9-3 0-5.2 2-5.2 5.1s2.2 5.1 5.2 5.1c1.2 0 2.3-.3 3.2-.9l.7 1.8c-1.1.7-2.5 1-4 1-4.2 0-7.3-2.9-7.3-7s3.1-7 7.3-7c1.5 0 2.9.4 4 1l-.7 1.8z" fill="#FFF" />
    </svg>
  );
}

export function GitHubIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#FFFFFF" className={className}>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function AwsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <text x="2" y="11" fill="#FFF" fontSize="9" fontWeight="bold" fontFamily="sans-serif">aws</text>
      <path d="M3 16c4.5 3 12 3 17 0" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" />
      <path d="M19 15l2 1.5-1.5 2" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Ec2Icon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#FF9900" className={className}>
      <path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.2l7 3.9v7.8l-7 3.9-7-3.9V8.1l7-3.9z" />
      <circle cx="12" cy="12" r="3" fill="#FF9900" />
    </svg>
  );
}

export function S3Icon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#569A31" className={className}>
      <rect x="4" y="3" width="16" height="6" rx="2" fill="#569A31" />
      <rect x="4" y="10.5" width="16" height="6" rx="2" fill="#569A31" opacity="0.85" />
      <rect x="4" y="18" width="16" height="4" rx="2" fill="#569A31" opacity="0.7" />
    </svg>
  );
}

export function RdsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#527FFF" className={className}>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </svg>
  );
}

export function LambdaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#FF9900" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 19l6.5-14h3.5L20 19" />
      <line x1="8" y1="13" x2="16" y2="13" />
    </svg>
  );
}

export function DynamoDbIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#4053D6" className={className}>
      <ellipse cx="12" cy="6" rx="7" ry="2.5" />
      <ellipse cx="12" cy="12" rx="7" ry="2.5" opacity="0.85" />
      <ellipse cx="12" cy="18" rx="7" ry="2.5" opacity="0.7" />
    </svg>
  );
}

export function CloudWatchIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#FF4F8B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      <polyline points="7 14 10 11 13 14 17 10" />
    </svg>
  );
}

export function SqsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#FF4F8B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <polyline points="13 9 16 12 13 15" />
    </svg>
  );
}

export function SnsIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#FF4F8B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#FF4F8B" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function PollyIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#01A88D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="#01A88D" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

export function FigmaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M8 24c2.2 0 4-1.8 4-4v-4H8c-2.2 0-4 1.8-4 4s1.8 4 4 4z" fill="#0ACF83" />
      <path d="M4 12c0-2.2 1.8-4 4-4h4v8H8c-2.2 0-4-1.8-4-4z" fill="#A259FF" />
      <path d="M4 4c0-2.2 1.8-4 4-4h4v8H8C5.8 8 4 6.2 4 4z" fill="#F24E1E" />
      <path d="M12 0h4c2.2 0 4 1.8 4 4s-1.8 4-4 4h-4V0z" fill="#FF7262" />
      <path d="M20 12c0 2.2-1.8 4-4 4s-4-1.8-4-4 1.8-4 4-4 4 1.8 4 4z" fill="#1ABCFE" />
    </svg>
  );
}

export function CanvaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#00C4CC" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M14.5 9c-.6-.7-1.5-1-2.5-1-2.2 0-3.8 1.8-3.8 4s1.6 4 3.8 4c1 0 1.9-.3 2.5-1" stroke="#FFF" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function StitchIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

export function VercelIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="#FFFFFF" className={className}>
      <polygon points="12 2 22 20 2 20" />
    </svg>
  );
}

export function RenderIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 19V9a4 4 0 0 1 4-4h4v14H4z" fill="#46E3B7" />
      <path d="M12 5h4a4 4 0 0 1 4 4v10h-8V5z" fill="#6A5AE0" />
    </svg>
  );
}
