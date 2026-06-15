#!/usr/bin/env python
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError
import time

url = 'mongodb+srv://tanto_db_user:YE0sNWk417DEQd9N@athletica.wmes12j.mongodb.net/athletica_db?retryWrites=true&w=majority'

print("=" * 60)
print("MONGODB CONNECTION TEST - DETAILED DIAGNOSTICS")
print("=" * 60)
print(f"\nConnection String: {url}\n")

print("Testing with 30 second timeout...\n")

try:
    start = time.time()
    client = MongoClient(
        url,
        serverSelectionTimeoutMS=30000,
        connectTimeoutMS=30000,
        socketTimeoutMS=30000,
        retryWrites=True
    )
    
    # Try to ping
    print("Sending ping command...")
    result = client.admin.command('ping')
    elapsed = time.time() - start
    
    print(f"\n✓ SUCCESS! Connected in {elapsed:.2f} seconds")
    print(f"Ping result: {result}")
    
    # List databases
    dbs = client.list_database_names()
    print(f"\nAvailable databases: {dbs}")
    
    client.close()
    
except ServerSelectionTimeoutError as e:
    elapsed = time.time() - start
    print(f"\n✗ TIMEOUT after {elapsed:.2f} seconds")
    print(f"Error: {str(e)[:300]}")
    print("\nPossible causes:")
    print("  1. ISP/Firewall blocking port 27017")
    print("  2. Network connectivity issue")
    print("  3. MongoDB cluster is paused or unavailable")
    
except Exception as e:
    elapsed = time.time() - start
    print(f"\n✗ ERROR after {elapsed:.2f} seconds")
    print(f"Error: {e}")

print("\n" + "=" * 60)
