import { serveDir } from "jsr:@std/http/file-server";

Deno.serve((req) => {
	const pathname = new URL(req.url).pathname;
	if (pathname.startsWith("/")) {
		return serveDir(req, {
			fsRoot: "./",
			enableCors: true
		});
	}

	return new Response("404: Not Found", {
		status: 404
	});
});
