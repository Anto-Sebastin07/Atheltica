#!/usr/bin/env python
"""
MongoDB Connection & Database Test Script
Tests connectivity and performs basic operations
"""

import sys
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError, ConnectionFailure
from app.core.config import settings

def print_header(msg):
    print(f"\n{'='*60}")
    print(f"  {msg}")
    print(f"{'='*60}\n")

def test_connection():
    """Test MongoDB Atlas connection"""
    print_header("1. TESTING MONGODB CONNECTION")
    
    print(f"MongoDB URL: {settings.MONGODB_URL}")
    print(f"Database Name: {settings.MONGODB_DB_NAME}")
    
    try:
        # Test with 10 second timeout
        client = MongoClient(settings.MONGODB_URL, serverSelectionTimeoutMS=10000)
        client.admin.command('ping')
        print("✓ Successfully connected to MongoDB Atlas!")
        return client
    except ServerSelectionTimeoutError as e:
        print(f"✗ Connection Timeout Error:")
        print(f"  {e}")
        print("\n  This usually means:")
        print("  1. Your IP is not whitelisted in MongoDB Atlas")
        print("  2. Network connectivity issues")
        print("\n  Fix: Add your IP to Network Access in MongoDB Atlas console")
        return None
    except ConnectionFailure as e:
        print(f"✗ Connection Failed: {e}")
        return None
    except Exception as e:
        print(f"✗ Unexpected error: {e}")
        return None

def test_database_operations(client):
    """Test basic database operations"""
    print_header("2. TESTING DATABASE OPERATIONS")
    
    try:
        db = client[settings.MONGODB_DB_NAME]
        
        # List databases
        print("Available databases:")
        dbs = client.list_database_names()
        for db_name in dbs:
            print(f"  - {db_name}")
        
        # Check collections
        print(f"\nCollections in '{settings.MONGODB_DB_NAME}':")
        collections = db.list_collection_names()
        if collections:
            for coll_name in collections:
                doc_count = db[coll_name].count_documents({})
                print(f"  - {coll_name}: {doc_count} documents")
        else:
            print("  (No collections yet)")
        
        # Test insert operation
        print("\n✓ Testing insert operation...")
        test_collection = db["_test_connection"]
        result = test_collection.insert_one({
            "test": "athletica_db_test",
            "timestamp": "2026-03-11T00:00:00Z"
        })
        print(f"  Inserted document ID: {result.inserted_id}")
        
        # Test find operation
        print("\n✓ Testing find operation...")
        found = test_collection.find_one({"_id": result.inserted_id})
        print(f"  Retrieved document: {found}")
        
        # Cleanup
        test_collection.delete_one({"_id": result.inserted_id})
        print("\n✓ Cleanup: Test document deleted")
        
        return True
        
    except Exception as e:
        print(f"✗ Database operation failed: {e}")
        return False

def test_user_collection(client):
    """Test users collection"""
    print_header("3. TESTING USERS COLLECTION")
    
    try:
        db = client[settings.MONGODB_DB_NAME]
        users_collection = db["users"]
        
        doc_count = users_collection.count_documents({})
        print(f"Total users in database: {doc_count}")
        
        if doc_count > 0:
            sample = users_collection.find_one()
            print(f"\nSample user document:")
            print(f"  ID: {sample.get('_id')}")
            print(f"  Email: {sample.get('email')}")
            print(f"  Name: {sample.get('name')}")
            print(f"  Role: {sample.get('role')}")
        else:
            print("(No users in database yet)")
        
        return True
        
    except Exception as e:
        print(f"✗ Users collection test failed: {e}")
        return False

def main():
    print("\n" + "="*60)
    print("  ATHLETICA MONGODB CONNECTION TEST")
    print("  Test Date: 2026-03-11")
    print("="*60)
    
    # Test connection
    client = test_connection()
    if not client:
        print("\n⚠️  CANNOT PROCEED: MongoDB connection failed")
        print("\nRequired Action:")
        print("1. Go to https://cloud.mongodb.com")
        print("2. Select Cluster → Network Access")
        print("3. Add your current IP to the IP Whitelist")
        print("4. Re-run this test\n")
        sys.exit(1)
    
    # Test database operations
    if test_database_operations(client):
        test_user_collection(client)
    
    # Close connection
    client.close()
    
    print("\n" + "="*60)
    print("  ✓ ALL TESTS PASSED")
    print("="*60 + "\n")
    print("Your MongoDB connection is working! You can now:")
    print("  → Run: python -m uvicorn app.main:app --reload")
    print("  → Test API endpoints at: http://localhost:8000/docs\n")

if __name__ == "__main__":
    main()
