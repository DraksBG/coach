import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const ROOT = new URL('../dist-demo/', import.meta.url).pathname;
const PORT = 4173;
const TYPES = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.ttf': 'font/ttf',
};

const fileFor = (url) => {
	const path = join(ROOT, decodeURIComponent(url.split('?')[0]));
	return existsSync(path) && statSync(path).isFile() ? path : join(ROOT, 'index.html');
};

createServer((request, response) => {
	const file = fileFor(request.url ?? '/');
	response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
	createReadStream(file).pipe(response);
}).listen(PORT);
