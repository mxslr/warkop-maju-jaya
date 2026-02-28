// warkop-gateway/index.js
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 9000;

app.use(cors());

// Routing ke Microservices
// Menggunakan nama service docker (http://nama-service:port)
app.use('/api/auth', createProxyMiddleware({ target: 'http://auth-service:5001', changeOrigin: true, pathRewrite: {'^/api/auth': ''} }));
app.use('/api/menu', createProxyMiddleware({ target: 'http://menu-service:5002', changeOrigin: true, pathRewrite: {'^/api/menu': ''} }));
app.use('/api/orders', createProxyMiddleware({ target: 'http://order-service:5003', changeOrigin: true, pathRewrite: {'^/api/orders': ''} }));

app.get('/', (req, res) => res.send("Warkop Maju Jaya API Gateway Ready!"));

app.listen(PORT, () => console.log(`Gateway running on port ${PORT}`));