// ينسخ مكتبات three.js إلى www/lib (بحيث اللعبة تشتغل أوفلاين داخل التطبيق)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'www', 'lib');
fs.mkdirSync(out, { recursive: true });
const files = [
  ['three/build/three.min.js', 'three.min.js'],
  ['three/examples/js/loaders/GLTFLoader.js', 'GLTFLoader.js'],
  ['three/examples/js/loaders/OBJLoader.js', 'OBJLoader.js'],
  ['three/examples/js/utils/SkeletonUtils.js', 'SkeletonUtils.js'],
];
const optional = [['three/examples/js/loaders/FBXLoader.js', 'FBXLoader.js'], ['three/examples/js/libs/inflate.min.js', 'inflate.min.js'], ['three/examples/js/libs/fflate.min.js', 'fflate.min.js']];
for (const [src, dst] of optional) { const p = path.join(root, 'node_modules', src); if (fs.existsSync(p)) { fs.copyFileSync(p, path.join(out, dst)); console.log('copied', dst); } else { fs.writeFileSync(path.join(out, dst), '/* missing */'); console.warn('optional missing', src); } }
for (const [src, dst] of files) {
  const p = path.join(root, 'node_modules', src);
  if (!fs.existsSync(p)) { console.error('missing', p); process.exit(1); }
  fs.copyFileSync(p, path.join(out, dst));
  console.log('copied', dst);
}
