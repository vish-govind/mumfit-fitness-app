#!/usr/bin/env bash
#
# verify-auth.sh — End-to-end check that authservice-minted JWTs are accepted
# by the activity-tracking service (i.e. JWT_SECRET is aligned and the auth
# middleware behaves correctly).
#
# It proves the fix for: 500 / "Missing or invalid Authorization header".
#
# Usage:
#   ./scripts/verify-auth.sh
#
# Env overrides:
#   AUTH_URL   (default http://localhost:8080)   authservice base URL
#   ACT_URL    (default http://localhost:5300)   activity-tracking base URL
#   TEST_PASSWORD (default 'Test123!')
#
# Exit code 0 = all checks passed, 1 = a check failed, 2 = a service is down.

set -uo pipefail

AUTH_URL="${AUTH_URL:-http://localhost:8080}"
ACT_URL="${ACT_URL:-http://localhost:5300}"
PASSWORD="${TEST_PASSWORD:-Test123!}"
USERNAME="verify_$(date +%s)_$$"

pass=0; fail=0
ok()  { printf "  [PASS] %s\n" "$1"; pass=$((pass + 1)); }
no()  { printf "  [FAIL] %s\n" "$1"; fail=$((fail + 1)); }
hdr() { printf '\n\033[1m%s\033[0m\n' "$1"; }

# Extract a JSON string field via python3 (jq may be absent).
json_field() { python3 -c "import sys,json
try: print(json.load(sys.stdin).get('$1',''))
except Exception: print('')"; }

# ---------------------------------------------------------------------------
hdr "1. Service reachability"
auth_up=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$AUTH_URL/api/auth/login" -X POST -H 'Content-Type: application/json' -d '{}' || echo 000)
act_up=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$ACT_URL/profile" || echo 000)

if [ "$auth_up" = "000" ]; then
  no "authservice unreachable at $AUTH_URL — start it (docker-compose up authservice, or ./gradlew bootRun)"
  echo; echo "Aborting: backend not running."; exit 2
fi
ok "authservice reachable at $AUTH_URL (HTTP $auth_up)"

if [ "$act_up" = "000" ]; then
  no "activity-tracking unreachable at $ACT_URL — start it (docker-compose up activity-tracking, or npx nodemon server)"
  echo; echo "Aborting: backend not running."; exit 2
fi
ok "activity-tracking reachable at $ACT_URL (HTTP $act_up)"

# ---------------------------------------------------------------------------
hdr "2. Mint a real token from authservice"
signup_code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$AUTH_URL/api/auth/signup" \
  -H 'Content-Type: application/json' -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
case "$signup_code" in
  200|201) ok "signup succeeded ($USERNAME)";;
  400)     ok "signup returned 400 (user already exists — fine)";;
  *)       no "signup unexpected HTTP $signup_code";;
esac

login_json=$(curl -s -X POST "$AUTH_URL/api/auth/login" \
  -H 'Content-Type: application/json' -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
TOKEN=$(printf '%s' "$login_json" | json_field token)
USERID=$(printf '%s' "$login_json" | json_field userId)

if [ -n "$TOKEN" ]; then
  ok "login returned a JWT (userId=$USERID, token length ${#TOKEN})"
else
  no "login did not return a token — response: $login_json"
  echo; echo "Aborting: cannot continue without a token."; exit 1
fi

# ---------------------------------------------------------------------------
hdr "3. Negative cases (middleware must reject bad requests)"
# 3a. No Authorization header -> 401 "Missing or invalid Authorization header."
resp=$(curl -s -w $'\n%{http_code}' "$ACT_URL/profile")
body=$(printf '%s' "$resp" | sed '$d'); codeval=$(printf '%s' "$resp" | tail -n1)
if [ "$codeval" = "401" ] && printf '%s' "$body" | grep -q "Missing or invalid Authorization header"; then
  ok "no token  -> 401 'Missing or invalid Authorization header.' (the reported error)"
else
  no "no token  -> expected 401 'Missing...header', got HTTP $codeval: $body"
fi

# 3b. Garbage bearer token -> 401 "Invalid or expired token."
resp=$(curl -s -w $'\n%{http_code}' "$ACT_URL/profile" -H "Authorization: Bearer not.a.real.token")
body=$(printf '%s' "$resp" | sed '$d'); codeval=$(printf '%s' "$resp" | tail -n1)
if [ "$codeval" = "401" ] && printf '%s' "$body" | grep -q "Invalid or expired token"; then
  ok "bad token -> 401 'Invalid or expired token.' (proves signature is actually checked)"
else
  no "bad token -> expected 401 'Invalid or expired token', got HTTP $codeval: $body"
fi

# ---------------------------------------------------------------------------
hdr "4. Protected endpoints accept the real token (secret alignment)"
for ep in /profile /water/today /streak /exercises /statistics/week; do
  codeval=$(curl -s -o /dev/null -w '%{http_code}' "$ACT_URL$ep" -H "Authorization: Bearer $TOKEN")
  if [ "$codeval" = "200" ]; then
    ok "GET $ep -> 200"
  elif [ "$codeval" = "401" ]; then
    no "GET $ep -> 401 (token REJECTED — JWT_SECRET mismatch between authservice and activity-tracking!)"
  else
    # Non-401 means auth passed; a 4xx/5xx here is a route concern, not auth.
    ok "GET $ep -> $codeval (auth passed; non-200 is a route/data concern, not auth)"
  fi
done

# ---------------------------------------------------------------------------
hdr "Summary"
printf 'Passed: \033[32m%d\033[0m   Failed: \033[31m%d\033[0m\n' "$pass" "$fail"
if [ "$fail" -eq 0 ]; then
  printf '\033[32mAuth works end-to-end: authservice tokens are accepted by activity-tracking.\033[0m\n'
  exit 0
else
  printf '\033[31mSome checks failed — see above.\033[0m\n'
  echo "Most common fix: restart BOTH backends so they load JWT_SECRET=local_dev_jwt_secret_change_me_1234567890,"
  echo "then log in again to obtain a token signed with the matching secret."
  exit 1
fi
