const http = require('http');
const port = 4500;
const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type':'text/plain'});
  res.end('test server ok');
});
server.listen(port, '0.0.0.0', ()=>console.log('test server listening',port));
server.on('error', (e)=>console.error('server error',e));
setInterval(()=>{},1000);
