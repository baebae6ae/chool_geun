import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** 썰 대본(stories.json), 사이다 대화(chat.json)을 사이트에 함께 올린다 (앱은 이 파일들로 새 콘텐츠를 받아온다) */
function storiesFile(): Plugin {
  return {
    name: 'stories-json',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'stories.json', source: readFileSync('src/content/stories.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'events.json', source: readFileSync('src/content/events.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'pals.json', source: readFileSync('src/content/pals.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'chat.json', source: readFileSync('src/content/chat.json', 'utf-8') });
    },
  };
}

export default defineConfig({
  plugins: [react(), storiesFile()],
  base: './',
  // 작은 그림도 글자로 바꿔 넣지 않고 파일로 둔다 (첫 화면 코드가 커지지 않게)
  build: { assetsInlineLimit: (file) => (file.includes('/assets/paint/') ? false : undefined) },
});
