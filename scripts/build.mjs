import 'dotenv/config';
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const isWatch = process.argv.includes('--watch');

function getViteEnvDefines() {
  const viteKeys = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
    'VITE_API_BASE_URL',
  ];

  const envObj = {
    DEV: !isWatch ? false : true,
    PROD: !isWatch,
    MODE: isWatch ? 'development' : 'production',
  };

  for (const key of viteKeys) {
    envObj[key] = process.env[key] ?? '';
  }

  return {
    'import.meta.env': JSON.stringify(envObj),
    'process.env.NODE_ENV': JSON.stringify(isWatch ? 'development' : 'production'),
  };
}

function writeDistHtml() {
  const srcHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const updatedHtml = srcHtml
    .replace(
      '</head>',
      '    <link rel="stylesheet" href="/assets/main.css" />\n  </head>'
    )
    .replace(
      '<script type="module" src="/src/main.tsx"></script>',
      '<script type="module" src="/assets/main.js"></script>'
    );
  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), updatedHtml, 'utf-8');
}

async function buildCss() {
  const inputPath = path.join(ROOT, 'src', 'index.css');
  const css = fs.readFileSync(inputPath, 'utf-8');
  const result = await postcss([
    tailwindcss(path.join(ROOT, 'tailwind.config.js')),
    autoprefixer(),
  ]).process(css, {
    from: inputPath,
    to: path.join(ASSETS_DIR, 'main.css'),
  });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(path.join(ASSETS_DIR, 'main.css'), result.css, 'utf-8');
}

const cssIgnorePlugin = {
  name: 'ignore-css-in-js-bundle',
  setup(build) {
    build.onResolve({ filter: /\.css$/ }, (args) => ({
      path: args.path,
      namespace: 'empty-css',
    }));
    build.onLoad({ filter: /.*/, namespace: 'empty-css' }, () => ({
      contents: '',
      loader: 'js',
    }));
  },
};

const buildOptions = {
  entryPoints: [path.join(ROOT, 'src', 'main.tsx')],
  bundle: true,
  outdir: ASSETS_DIR,
  format: 'esm',
  platform: 'browser',
  target: ['es2022'],
  jsx: 'automatic',
  minify: !isWatch,
  sourcemap: isWatch,
  define: getViteEnvDefines(),
  alias: {
    '@shared': path.join(ROOT, 'shared'),
    '@': path.join(ROOT, 'src'),
  },
  plugins: [cssIgnorePlugin],
};

async function run() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  writeDistHtml();
  await buildCss();

  if (isWatch) {
    const ctx = await esbuild.context(buildOptions);
    await ctx.watch();
    fs.watch(path.join(ROOT, 'src'), { recursive: true }, async () => {
      try {
        await buildCss();
      } catch (err) {
        console.error('[CSS Watch Error]', err);
      }
    });
    console.log('[Frontend] Watching src/ and shared/ (CSS + TSX)...');
  } else {
    const result = await esbuild.build(buildOptions);
    if (result.errors.length > 0) {
      process.exit(1);
    }
    console.log('[Frontend] Built dist/ (HTML + Tailwind CSS + JS bundle) successfully.');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
