const fs = require('fs');

// Simple PNG pixel color inspector using pure JS or Jimp/Canvas if available, or reading raw chunks if standard.
// Let's see if jimp or pngjs is in node_modules
try {
  const pngjs = require('pngjs');
  console.log('pngjs is available');
} catch (e) {
  console.log('pngjs not found');
}
