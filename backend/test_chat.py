import urllib.request, json

data = json.dumps({"message": "hello"}).encode()
req = urllib.request.Request(
    "http://127.0.0.1:8000/api/v1/chat",
    data=data,
    headers={"Content-Type": "application/json"},
    method="POST"
)
resp = urllib.request.urlopen(req)
print(resp.read().decode())
