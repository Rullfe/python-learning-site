// Cloudflare Worker 入口（可选部署方式）
// 静态资源由 assets binding 提供，这里只补 API 路由
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return Response.json({
        site: 'python-learning-site',
        status: 'ok',
        chapters: 12,
        time: new Date().toISOString()
      });
    }

    if (url.pathname.startsWith('/api/')) {
      return Response.json({ error: 'Not Found' }, { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
};
