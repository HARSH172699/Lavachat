const fs = require('fs');
const content = fs.readFileSync('C:/Users/shuka/.gemini/antigravity/brain/ebacc236-916e-4218-9d43-07e9850c62ed/room_connected.xml', 'utf8');
const regex = /<node[^>]*clickable="true"[^>]*bounds="([^"]*)"[^>]*>/g;
let m;
while ((m = regex.exec(content)) !== null) {
  console.log(`Clickable bounds: ${m[1]}`);
}
