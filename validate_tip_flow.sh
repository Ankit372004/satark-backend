#!/bin/bash

# Configuration
API_URL="http://localhost:5000/api"

# Helper to parse JSON
parse_json() {
  echo "$1" | node -e "const fs = require('fs'); const stdin = fs.readFileSync(0, 'utf-8'); try { console.log(JSON.parse(stdin)$2); } catch (e) { console.error(e); }"
}

echo "1. Fetching a public lead to use as parent..."
LEADS_JSON=$(curl -s "$API_URL/leads/public-leads?limit=1")
PARENT_ID=$(parse_json "$LEADS_JSON" "[0].id")

echo "Parent Lead ID: $PARENT_ID"

if [ "$PARENT_ID" == "undefined" ] || [ -z "$PARENT_ID" ]; then
  echo "No public leads found. Fallback to hardcoded ID 1 (MOCK_DATA assumption)..."
  PARENT_ID="1"
fi

echo "2. Submitting a Tip (Child Lead) with Image to Parent $PARENT_ID..."
PAYLOAD=$(cat <<EOF
{
  "incident_details": {
    "title": "Test Tip via Curl",
    "description": "This is a test tip submitting using curl with an image.",
    "name": "Tester",
    "contact": "9999999999"
  },
  "identity_mode": "NAMED",
  "is_public": true,
  "parent_lead_id": "$PARENT_ID",
  "priority": "MEDIUM"
}
EOF
)

# Using curl to POST with correct multipart format
# Note: we use specific boundary if needed, but curl -F usually handles it.
RESPONSE=$(curl -s -X POST "$API_URL/leads" \
  -F "payload=$PAYLOAD" \
  -F "evidence=@test_image.png;type=image/png")

echo "Submission Response: $RESPONSE"

CHILD_ID=$(parse_json "$RESPONSE" ".lead.id")
echo "Child Lead ID: $CHILD_ID"

if [ "$CHILD_ID" == "undefined" ]; then
    echo "Failed to create child lead."
    exit 1
fi

echo "3. Fetching Child Leads for Parent ID: $PARENT_ID..."
FETCH_RESPONSE=$(curl -s "$API_URL/leads/public-leads?parent_lead_id=$PARENT_ID")

# Check if our Child ID is in the list
FOUND_ID=$(parse_json "$FETCH_RESPONSE" ".find(l => l.id == '$CHILD_ID')?.id")

if [ "$FOUND_ID" == "$CHILD_ID" ]; then
  echo "SUCCESS: Child lead found in parent's timeline."
  echo "Preview Data:"
  echo "$FETCH_RESPONSE" | node -e "const fs = require('fs'); const d = JSON.parse(fs.readFileSync(0)); const item = d.find(l => l.id == '$CHILD_ID'); console.log(JSON.stringify({id: item.id, media: item.media}, null, 2));"
else
  echo "FAILURE: Child lead NOT found in parent's timeline."
  echo "Full Response Preview:"
  echo "$FETCH_RESPONSE" | head -c 200
fi
