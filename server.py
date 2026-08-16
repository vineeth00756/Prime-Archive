#!/usr/bin/env python3
"""
Simple HTTP server for Prime Archive with SPA routing support.
Serves static files and redirects SPA navigation to pages.
"""

import http.server
import socketserver
import os
import sys
from pathlib import Path

PORT = int(os.getenv('PORT', 8080))

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Get the requested path
        path = self.path.split('?')[0]  # Remove query string
        
        # Try to serve the file as-is first
        if path == '/':
            # Serve index.html from pages directory
            self.path = '/pages/index.html'
        elif path.startswith('/pages/') or path.startswith('/css/') or path.startswith('/js/') or path.startswith('/audio/') or path.startswith('/covers/'):
            # These paths are fine as-is
            pass
        else:
            # For SPA routes, try to serve from pages folder
            if not path.endswith(('.css', '.js', '.json', '.oga', '.avif', '.jpg', '.png', '.gif', '.svg')):
                self.path = f'/pages{path}'
        
        try:
            return super().do_GET()
        except Exception as e:
            self.send_error(404)

    def end_headers(self):
        # Add cache headers for static assets
        if self.path.endswith(('.css', '.js', '.json', '.oga', '.avif', '.jpg', '.png', '.gif', '.svg')):
            self.send_header('Cache-Control', 'public, max-age=3600')
        super().end_headers()

if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
        print(f"Server running at http://localhost:{PORT}/")
        print(f"Serving from: {os.getcwd()}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
            sys.exit(0)
