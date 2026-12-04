import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(() => ({
  base: process.env.GITHUB_PAGES === '1' ? '/kansk-teatr/' : '/',
  server: {
    host: '0.0.0.0',
    allowedHosts: true
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        spektakli: resolve('spektakli.html'),
        show: resolve('show.html'),
        artisty: resolve('artisty.html'),
        artist: resolve('artist.html'),
        leader: resolve('leader.html'),
        teatr: resolve('teatr.html'),
        zritelyam: resolve('zritelyam.html'),
        molodezh: resolve('molodezh.html'),
        info: resolve('info.html'),
        news: resolve('news.html'),
        documents: resolve('documents.html'),
        privacy: resolve('privacy.html'),
        notfound: resolve('404.html')
      }
    }
  }
}));
