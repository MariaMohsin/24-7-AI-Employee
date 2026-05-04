import os
from huggingface_hub import HfApi

token = os.environ.get("HF_TOKEN")
if not token:
    raise SystemExit("HF_TOKEN environment variable not set.")

api = HfApi()

print("Uploading backend to MariaMohsin/customer-fte ...")
api.upload_folder(
    folder_path=r"C:\Users\HP\Desktop\hackathon-5\backend",
    repo_id="MariaMohsin/customer-fte",
    repo_type="space",
    token=token,
    ignore_patterns=["__pycache__", "*.pyc", ".env", ".dockerignore"],
    commit_message="Deploy FastAPI backend",
)
print("Done! Space URL: https://huggingface.co/spaces/MariaMohsin/customer-fte")
print("API URL:        https://mariamohsin-customer-fte.hf.space")
