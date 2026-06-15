#!/usr/bin/env python3
"""Quick test script to verify auth endpoints are working"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_registration():
    print("\n=== Testing Registration ===")
    data = {
        "name": "Test Athlete",
        "email": "test@example.com",
        "password": "password123",
        "role": "athlete",
        "location": "New York"
    }
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=data)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json() if response.status_code == 201 else None
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_login():
    print("\n=== Testing Login ===")
    data = {
        "username": "test@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/auth/login", data=data)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.json() if response.status_code == 200 else None
    except Exception as e:
        print(f"Error: {e}")
        return None

def test_get_me(token):
    print("\n=== Testing Get Current User ===")
    headers = {"Authorization": f"Bearer {token}"}
    try:
        response = requests.get(f"{BASE_URL}/users/me", headers=headers)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing ATHLETICA Auth Endpoints")
    print("=" * 50)
    
    # Test registration
    result = test_registration()
    
    # Test login
    login_result = test_login()
    if login_result and "access_token" in login_result:
        test_get_me(login_result["access_token"])
    
    print("\n" + "=" * 50)
    print("Test Complete!")
