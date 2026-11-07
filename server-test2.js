const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const port = 3000;

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  let pathname = parsedUrl.pathname;
  
  // Eliminar barra final para consistencia
  if (pathname.endsWith('/') && pathname.length > 1) {
    pathname = pathname.slice(0, -1);
  }
  
  console.log('Request:', req.method, pathname);
  
  // Ruta raíz - servir index.html
  if (pathname === '/' || pathname === '') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, content) => {
      if (err) { res.writeHead(500); res.end('Error:' + err.message); return; }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  }
  // Ruta login.html
  else if (pathname === '/login/login.html') {
    fs.readFile(path.join(__dirname, 'login', 'login.html'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  }
  // Ruta login.js
  else if (pathname === '/login/login.js') {
    fs.readFile(path.join(__dirname, 'login', 'login.js'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(content);
    });
  }
  // Ruta loginForm.js
  else if (pathname === '/login/loginForm.js') {
    fs.readFile(path.join(__dirname, 'login', 'loginForm.js'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(content);
    });
  }
  // Rutas de archivos estáticos con prefix /assets/
  else if (pathname.startsWith('/assets/')) {
    let filePath = path.join(__dirname, pathname);
    // Asegurar que la ruta sea segura
    if (!filePath.startsWith(path.join(__dirname, 'assets'))) {
      res.writeHead(403);
      res.end('Access denied');
      return;
    }
    fs.readFile(filePath, (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      // Determinar tipo de contenido
      const ext = path.extname(filePath).toLowerCase();
      const contentTypes = {
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.html': 'text/html',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.woff': 'font/woff',
        '.woff2': 'font/woff2'
      };
      const contentType = contentTypes[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  }
  // Página no encontrada
  else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port, () => {
  console.log('Servidor corriendo en http://localhost:' + port);
});