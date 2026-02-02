from flask import Flask, request, jsonify, Response, stream_with_context
import yt_dlp
import logging
import os
import uuid
import time
import shutil

app = Flask(__name__)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "service": "streamvault-backend"}), 200

@app.route('/api/resolve', methods=['GET'])
def resolve_url():
    url = request.args.get('url')
    if not url:
        return jsonify({"error": "Missing URL parameter"}), 400

    try:
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'format': 'best',
            'noplaylist': True,
            'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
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
                    progressive_streams[res_key] = f
                
                # Track best video-only (or progressive if better)
                if f.get('vcodec') != 'none':
                    current = video_streams.get(res_key)
                    if not current:
                        video_streams[res_key] = f
                    else:
                        # If new is progressive and old is not, take new
                        if is_progressive(f) and not is_progressive(current):
                            video_streams[res_key] = f

            extracted_formats = {
                'audio': best_audio,
                '1080p': progressive_streams.get('1080p'),
                '720p': progressive_streams.get('720p'),
                '360p': progressive_streams.get('360p'),
                'best': info.get('url'),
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

@app.route('/api/process', methods=['GET'])
def process_video():
    url = request.args.get('url')
    # quality can be '1080p', '720p', 'audio', etc.
    quality = request.args.get('quality', 'best') 
    
    if not url:
        return jsonify({"error": "Missing URL"}), 400
        
    job_id = str(uuid.uuid4())
    temp_dir = f"/tmp/{job_id}"
    os.makedirs(temp_dir, exist_ok=True)
    
    logger.info(f"Starting job {job_id} for {url} at {quality}")

    try:
        # Define format selection string based on quality
        if quality == 'audio' or quality == 'mp3':
            format_selector = 'bestaudio/best'
        elif quality == '1080p':
            format_selector = 'bestvideo[height=1080]+bestaudio/best[height=1080]/best'
        elif quality == '720p':
            format_selector = 'bestvideo[height=720]+bestaudio/best[height=720]/best'
        elif quality == '4k':
            format_selector = 'bestvideo[height=2160]+bestaudio/best[height=2160]/best'
        else:
            format_selector = 'bestvideo+bestaudio/best'

        out_tmpl = f"{temp_dir}/%(title)s.%(ext)s"

        ydl_opts = {
            'format': format_selector,
            'outtmpl': out_tmpl,
            'noplaylist': True,
            'quiet': True,
            'paths': {'home': temp_dir},
            'merge_output_format': 'mp4', # Force MP4 merge
            'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        }
        
        info = None
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
        except Exception as e:
            # Fallback: If merge fails (likely no ffmpeg locally), try simple 'best' format
            logger.warning(f"Download failed with options, trying fallback 'best'. Error: {e}")
            ydl_opts['format'] = 'best'
            ydl_opts.pop('merge_output_format', None)
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
            
        # Find the downloaded file
        downloaded_file = None
        # ydl sometimes returns the filename, but best to search dir since merging changes ext
        files = os.listdir(temp_dir)
        if files:
            downloaded_file = os.path.join(temp_dir, files[0])
            
        if not downloaded_file or not os.path.exists(downloaded_file):
             raise Exception("Download failed, no file created")

        # Stream it back
        filename = os.path.basename(downloaded_file)
        
        def generate():
            try:
                with open(downloaded_file, "rb") as f:
                    while True:
                        chunk = f.read(4096 * 4) # 16KB chunks
                        if not chunk: break
                        yield chunk
            finally:
                # Cleanup after stream ends (or fails)
                try:
                    shutil.rmtree(temp_dir)
                    logger.info(f"Cleaned up job {job_id}")
                except Exception as e:
                    logger.error(f"Cleanup failed for {job_id}: {e}")

        import urllib.parse
        safe_filename = urllib.parse.quote(filename)
        
        return Response(stream_with_context(generate()), headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{safe_filename}",
            "Content-Type": "video/mp4" if quality != 'audio' else "audio/m4a",
            "Content-Length": os.path.getsize(downloaded_file)
        })

    except Exception as e:
        shutil.rmtree(temp_dir, ignore_errors=True)
        logger.error(f"Error processing job {job_id}: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=10000)
