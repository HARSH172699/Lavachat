const fs = require('fs');
const content = fs.readFileSync('C:/Users/shuka/.gemini/antigravity/brain/ebacc236-916e-4218-9d43-07e9850c62ed/room_connected.xml', 'utf8');
const regex = /text="([^"]+)"/g;
let m;
const texts = [];
while ((m = regex.exec(content)) !== null) {
  if (m[1]) texts.push(m[1]);
}
console.log('Texts found:', texts);
