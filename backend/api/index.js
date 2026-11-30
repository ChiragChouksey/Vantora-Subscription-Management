module.exports = async (req, res) => {
  process.env.VERCEL = '1';
  const serverModule = require('../dist/server.js');
  const app = serverModule.default || serverModule;
  return app(req, res);
};
