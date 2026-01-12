#!/bin/bash

# Satark Backend API Test Suite
# Run this script to validate all API endpoints

BASE_URL="http://localhost:5000"
API_URL="$BASE_URL/api"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS=0
PASSED=0
FAILED=0

echo -e "${BLUE}╔═══════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🧪 Satark API Validation Suite   ║${NC}"
echo -e "${BLUE}╚═══════════════════════════════════════╝${NC}"
echo ""

# Function to test an endpoint
test_endpoint() {
    local name=$1
    local method=$2
    local endpoint=$3
    local data=$4
    local expected_code=$5
    local token=$6
    
    TESTS=$((TESTS + 1))
    echo -n "[$TESTS] $name... "
    
    if [ -z "$data" ] && [ -z "$token" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method "$API_URL$endpoint" 2>/dev/null)
    elif [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method "$API_URL$endpoint" \
            -H "Authorization: Bearer $token" 2>/dev/null)
    elif [ -z "$token" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method "$API_URL$endpoint" \
            -H "Content-Type: application/json" \
            -d "$data" 2>/dev/null)
    else
        response=$(curl -s -w "\n%{http_code}" -X $method "$API_URL$endpoint" \
            -H "Authorization: Bearer $token" \
            -H "Content-Type: application/json" \
            -d "$data" 2>/dev/null)
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "$expected_code" ]; then
        echo -e "${GREEN}✅ PASS${NC} (HTTP $http_code)"
        PASSED=$((PASSED + 1))
    else
        echo -e "${RED}❌ FAIL${NC} (Expected $expected_code, got $http_code)"
        echo -e "${YELLOW}   Response: $body${NC}"
        FAILED=$((FAILED + 1))
    fi
}

echo -e "${BLUE}📍 PUBLIC ENDPOINTS${NC}"
echo "-----------------------------------------"

# Test 1: Health check (base URL)
echo -n "[1] API Health Check... "
response=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" 2>/dev/null)
TESTS=$((TESTS + 1))
if [ "$response" == "200" ] || [ "$response" == "404" ]; then
    echo -e "${GREEN}✅ Server Running${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}❌ Server Not Responding${NC}"
    FAILED=$((FAILED + 1))
    exit 1
fi

# Test 2: Get public leads (should work)
test_endpoint "Get Public Leads (All)" "GET" "/leads/public-leads?limit=10&offset=0" "" "200"

# Test 3: Get public leads filtered by status
test_endpoint "Get Public Leads (WANTED)" "GET" "/leads/public-leads?status=WANTED" "" "200"

# Test 4: Get public leads filtered by priority
test_endpoint "Get Public Leads (HIGH Priority)" "GET" "/leads/public-leads?priority=HIGH" "" "200"

#Test 5: Search public leads
test_endpoint "Search Public Leads" "GET" "/leads/public-leads?search=test" "" "200"

# Test 6: Sort public leads
test_endpoint "Sort by Newest" "GET" "/leads/public-leads?sort=newest&limit=5" "" "200"

# Test 7: Get invalid lead detail (should 404)
test_endpoint "Get Lead Detail (Invalid ID)" "GET" "/leads/public-leads/00000000-0000-0000-0000-000000000000" "" "404"

# Test 8: Vote on invalid lead (should 404)
test_endpoint "Vote on Invalid Lead" "POST" "/leads/public-leads/invalid-id/vote" '{"vote_type":"up"}' "404"

# Test 9: Track lead with invalid token (should 404)
test_endpoint "Track Lead (Invalid Token)" "GET" "/leads/track/INVALID-2026-999" "" "404"

# Test 10: Get unit hierarchy (should work)
test_endpoint "Get Unit Hierarchy" "GET" "/units/hierarchy" "" "200"

echo ""
echo -e "${BLUE}🔒 AUTHENTICATION${NC}"
echo "-----------------------------------------"

# Test 11: Login with missing credentials
test_endpoint "Login (Missing Creds)" "POST" "/auth/login" '{}' "400"

# Test 12: Login with wrong credentials
test_endpoint "Login (Wrong Creds)" "POST" "/auth/login" '{"email":"wrong@test.com","password":"wrong"}' "401"

echo ""
echo -e "${BLUE}📝 LEAD CREATION${NC}"
echo "-----------------------------------------"

# Test 13: Create lead with minimal valid data
test_endpoint "Create Lead (Minimal Valid)" "POST" "/leads" '{
    "incident_details": {
        "title": "API Test Lead",
        "description": "Testing API endpoint"
    },
    "identity_mode": "ANONYMOUS",
    "is_public": true,
    "category_id": "other"
}' "201"

# Test 14: Create lead with parent reference
test_endpoint "Create Linked Report" "POST" "/leads" '{
    "incident_details": {
        "title": "Follow-up Report", 
        "description": "Additional information"
    },
    "identity_mode": "ANONYMOUS",
    "parent_lead_id": "00000000-0000-0000-0000-000000000000",
    "is_public": true
}' "201"

echo ""
echo -e "${BLUE}🔐 PROTECTED ENDPOINTS (Without Auth - Should Fail)${NC}"
echo "-----------------------------------------"

# Test 15: Access protected endpoint without auth
test_endpoint "Get All Leads (No Auth)" "GET" "/leads" "" "401"

# Test 16: Forward lead without auth
test_endpoint "Forward Lead (No Auth)" "POST" "/leads/test-id/forward" '{"target_unit_id":"test"}' "401"

# Test 17: Update status without auth
test_endpoint "Update Status (No Auth)" "PATCH" "/leads/test-id/status" '{"status":"REVIEWED"}' "401"

echo ""
echo -e "${BLUE}📊 DATA VALIDATION${NC}"
echo "-----------------------------------------"

# Test 18: Create lead with invalid status (should be prevented by DB)
test_endpoint "Create Lead (Invalid Status)" "POST" "/leads" '{
    "incident_details": {
        "title": "Test",
        "description": "Test"
    },
    "identity_mode": "ANONYMOUS",
    "status": "INVALID_STATUS",
    "is_public": true
}' "500"

# Test 19: Pagination limits
test_endpoint "Pagination (Limit Test)" "GET" "/leads/public-leads?limit=100" "" "200"

# Test 20: Offset test
test_endpoint "Pagination (Offset Test)" "GET" "/leads/public-leads?limit=5&offset=10" "" "200"

echo ""
echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "${BLUE}📊 Test Results Summary${NC}"
echo -e "${BLUE}════════════════════════════════════════${NC}"
printf "Total Tests:  %d\n" $TESTS
printf "${GREEN}Passed:       %d (%.1f%%)${NC}\n" $PASSED $(awk "BEGIN {print ($PASSED / $TESTS) * 100}")
printf "${RED}Failed:       %d (%.1f%%)${NC}\n" $FAILED $(awk "BEGIN {print ($FAILED / $TESTS) * 100}")
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed! API is functioning correctly.${NC}"
    exit 0
else
    echo -e "${RED}⚠️  $FAILED test(s) failed. Please review the errors above.${NC}"
    exit 1
fi
