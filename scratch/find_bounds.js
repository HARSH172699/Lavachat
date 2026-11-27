const fs = require('fs');
const content = fs.readFileSync('C:/Users/shuka/.gemini/antigravity/brain/ebacc236-916e-4218-9d43-07e9850c62ed/test_dump.xml', 'utf8');
const regex = /<node[^>]*text="([^"]*)"[^>]*bounds="([^"]*)"[^>]*>/g;
let m;
while ((m = regex.exec(content)) !== null) {
  if (m[1]) {
    console.log(`Text: "${m[1]}" -> Bounds: ${m[2]}`);
  }
}
