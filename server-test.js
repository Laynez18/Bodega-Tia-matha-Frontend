const http = require('http');
const fs = require('fs');
const path = require('path');
const port = 3000;

const server = http.createServer((req, res) => {
  const url = req.url;
  
  console.log('Request:', url);
  
  if (url === '/') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, content) => {
      if (err) { res.writeHead(500); res.end('Error:' + err.message); return; }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  } else if (url === '/login/login.html') {
    fs.readFile(path.join(__dirname, 'login', 'login.html'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  } else if (url === '/login/login.js') {
    fs.readFile(path.join(__dirname, 'login', 'login.js'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(content);
    });
  } else if (url === '/login/loginForm.js') {
    fs.readFile(path.join(__dirname, 'login', 'loginForm.js'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(content);
    });
  } else if (url === '/assets/bootstrap.min.css') {
    fs.readFile(path.join(__dirname, 'node_modules', 'bootstrap', 'dist', 'css', 'bootstrap.min.css'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/css' });
      res.end(content);
    });
  } else if (url === '/assets/theme.js') {
    fs.readFile(path.join(__dirname, 'assets', 'theme.js'), (err, content) => {
      if (err) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(content);
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port, () => {
  console.log('Servidor corriendo en http://localhost:' + port);
});