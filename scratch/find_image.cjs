const fs = require('fs');

const content = fs.readFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\.system_generated\\logs\\transcript_full.jsonl', 'utf8');
const lines = content.trim().split('\n');

for (let i = lines.length - 1; i >= 0; i--) {
  if (lines[i].includes('"step_index":2194') || (lines[i].includes('"USER_INPUT"') && lines[i].includes('ApplyTogether'))) {
    const json = JSON.parse(lines[i]);
    const str = JSON.stringify(json);
    const matches = str.match(/media_[a-zA-Z0-9_\.]+/g);
    console.log('Matches in transcript_full:', matches);
    // Let's also look for any png or jpg paths
    const imgMatches = str.match(/[a-zA-Z0-9_\-\\\/\.]+\.(?:png|jpg|jpeg|webp)/gi);
    console.log('Image paths in transcript_full:', imgMatches);
    break;
  }
}
