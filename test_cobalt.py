import requests
import json

instances = [
    'https://api.cobalt.tools',
    'https://cobalt.api.sc',
    'https://api.server.social',
]

headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
}
payload = {
    'url': 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    'vQuality': '720'
}

for base in instances:
    try:
        url = f"{base}/api/json"
        print(f"Testing {url}...")
        r = requests.post(url, headers=headers, json=payload, timeout=5)
        print(r.status_code)
        print(r.text)
        if r.status_code == 200:
            break
    except Exception as e:
        print(f"Failed {base}: {e}")
