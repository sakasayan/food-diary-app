module.exports = {
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Адрес вашего Express-сервера
        changeOrigin: true,
        secure: false,
        // Опционально: логирование прокси
        onProxyReq: (proxyReq, req) => {
          console.log(`[Proxy] ${req.method} ${req.url} → ${proxyReq.path}`);
        },
        onProxyRes: (proxyRes, req) => {
          console.log(`[Proxy] ${req.url} ← ${proxyRes.statusCode}`);
        }
      }
    }
  }
};