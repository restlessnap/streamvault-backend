from flask import Flask, request, jsonify
import yt_dlp
import logging

app = Flask(__name__)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/api/resolve', methods=['GET'])
def resolve_url():
    url = request.args.get('url')
    if not url:
        return jsonify({"error": "Missing URL parameter"}), 400

    try:
        # Options for yt-dlp
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'format': 'best', # We want the best single file format if possible, or we will parse formats manually
            'noplaylist': True,
            'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            # We can use cookies or specific user agents if needed later
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            # Extract relevant data
            title = info.get('title', 'Unknown Title')
            thumbnail = info.get('thumbnail', '')
            duration = info.get('duration', 0)
            formats = info.get('formats', [])
            
            # Smart Format Categorization
            best_audio = None
            video_streams = {} # resolution -> format
            progressive_streams = {} # resolution -> format

            # Helper to check if url is accessible
            def is_progressive(f):
                return f.get('vcodec') != 'none' and f.get('acodec') != 'none'

            for f in formats:
                if not f.get('url'): continue
                
                # Audio Only
                if f.get('vcodec') == 'none' and f.get('acodec') != 'none':
                    if not best_audio or (f.get('abr', 0) > best_audio.get('abr', 0)):
                        best_audio = f
                    continue

                # Video extraction
                h = f.get('height') or 0
                res_key = f"{h}p"
                
                # Track best progressive for this resolution
                if is_progressive(f):
                    current_best = progressive_streams.get(res_key)
                    # Prefer higher bitrate or file size? usually last one is best
                    progressive_streams[res_key] = f
                
                # Track best video-only (or progressive if better)
                if f.get('vcodec') != 'none':
                    # If we don't have this res yet, take it
                    # If we do, prefer progressive over video-only
                    # If both video-only, prefer better tbr
                    current = video_streams.get(res_key)
                    if not current:
                        video_streams[res_key] = f
                    else:
                        # If new is progressive and old is not, take new
                        if is_progressive(f) and not is_progressive(current):
                            video_streams[res_key] = f

            # Construct the response map
            # We explicitly look for 1080p, 720p, 360p, etc.
            
            def get_best_fit(target_res):
                # Try specific progressive first
                if progressive_streams.get(target_res):
                    return progressive_streams.get(target_res)
                
                # Try any progressive higher?
                # No, that might waste bandwidth.
                
                # Try finding closest progressive match?
                # For now, return what we found.
                return None

            # Prepare extracted_formats with metadata
            extracted_formats = {
                'audio': best_audio,
                '1080p': progressive_streams.get('1080p'),
                '720p': progressive_streams.get('720p'),
                '360p': progressive_streams.get('360p'),
                'best': info.get('url'), # The default fallback
                # Debug info for frontend
                'available_resolutions': list(progressive_streams.keys())
            }

            return jsonify({
                "title": title,
                "thumbnail": thumbnail,
                "duration": duration,
                "extracted_formats": extracted_formats,
                "available_resolutions": list(progressive_streams.keys())
            })

    except Exception as e:
        logger.error(f"Error resolving URL: {str(e)}")
        return jsonify({"error": str(e)}), 500

import requests
from flask import Response, stream_with_context

@app.route('/api/proxy_download', methods=['GET'])
def proxy_download():
    import urllib.parse
    url = request.args.get('url')
    title = request.args.get('title', 'video')
    ext = request.args.get('ext', 'mp4')
    
    if not url:
        return jsonify({"error": "Missing URL"}), 400

    try:
        # Stream from the source URL
        req = requests.get(url, stream=True)
        
        # Generator to stream content
        def generate():
            for chunk in req.iter_content(chunk_size=4096):
                yield chunk

        # Robust filename handling
        # 1. Basic alphanumeric sanitization for legacy 'filename='
        safe_title_ascii = "".join([c for c in title if c.isalnum() or c in (' ', '-', '_')]).strip()
        if not safe_title_ascii:
            safe_title_ascii = "video"
        
        filename_ascii = f"{safe_title_ascii}.{ext}"
        
        # 2. UTF-8 encoding for modern 'filename*='
        filename_utf8 = urllib.parse.quote(f"{title}.{ext}")

        # Construct headers
        headers = {
            # Priority: filename* (UTF-8), then filename (ASCII fallback)
            "Content-Disposition": f"attachment; filename=\"{filename_ascii}\"; filename*=UTF-8''{filename_utf8}",
            "Content-Type": req.headers.get('Content-Type', 'video/mp4'),
        }
        
        if req.headers.get('Content-Length'):
            headers["Content-Length"] = req.headers.get('Content-Length')

        return Response(stream_with_context(generate()), headers=headers)
    except Exception as e:
        logger.error(f"Error proxying download: {str(e)}")
        return jsonify({"error": str(e)}), 500

# Vercel requires the app variable to be exposed
if __name__ == '__main__':
    app.run(debug=True)
