import time
from pymongo import MongoClient

url = 'mongodb+srv://tanto_db_user:YE0sNWk417DEQd9N@athletica.wmes12j.mongodb.net/athletica_db?retryWrites=true&w=majority'

print("Testing MongoDB connection (30 second timeout)...")
print(f"URL: {url[:50]}...\n")

start = time.time()
try:
    client = MongoClient(url, serverSelectionTimeoutMS=30000)
    client.admin.command('ping')
    elapsed = time.time() - start
    print(f"✓ SUCCESS! Connected in {elapsed:.1f} seconds")
    client.close()
except Exception as e:
    elapsed = time.time() - start
    print(f"✗ FAILED after {elapsed:.1f} seconds")
    print(f"Error: {str(e)[:200]}")
