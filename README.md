# Virtual Network Simulator

**Repository name:** `virtual-network-simulator`

## Project Overview

This project is a backend-based Packet Tracer Simulator created using Node.js and Express.js.  
It simulates the journey of a packet inside a virtual network by modeling:

- DNS Resolution (A and CNAME)
- IP Routing using Longest Prefix Match (LPM)
- Firewall Rule Processing (Allow / Deny)
- TTL (Time-To-Live) decrement and expiration handling

The system returns a hop-by-hop trace of packet processing.

## Quick start

1. Install dependencies:
```bash
npm install
```

2. Run the server:
```bash
npm start
```
Server runs at `http://localhost:3000`

3. API docs (Swagger is not included). Use the `/trace` endpoint.

## API Documentation

**POST** `/trace`

Request JSON
```json
{
  "src_ip": "192.168.1.10",
  "dst": "www.example.com",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 5,
  "scenario": "scenario-basic.json"   // optional, defaults to scenario-basic.json
}
```

Response: JSON array of trace step objects:
```json
[
  { "location": "DNS Resolver", "action": "Resolved www.example.com to 10.0.0.5" },
  { "location": "Router eth0", "action": "Forwarded to 192.168.0.1 via eth0; TTL now 4" },
  { "location": "Firewall", "action": "Rule #2 matched: ALLOW" },
  { "location": "Simulator", "action": "Packet delivered to 10.0.0.5 on port 80" }
]
```

Edge-case examples included in configs:
- NXDOMAIN: when hostname not found in DNS config
- No route to host: when routing table has no matching route
- Time to Live exceeded: TTL reaches zero and packet discarded
- Firewall blocks: ordered rule denies packet

🔹 Configuration Files
File Location
config/

Included Scenarios
File Name	Purpose
scenario-basic.json	Successful routing scenario
scenario-blocked.json	Firewall rule denies packet
scenario-no-route.json	Routing failure scenario


🔹Testing & Outputs (Git Bash Executed ✔)


Test Case 1️⃣ — Successful Delivery


curl -X POST http://localhost:3000/trace -H "Content-Type: application/json" -d '{
 "src_ip":"192.168.1.10","dst":"www.example.com","dst_port":80,"protocol":"TCP","ttl":10
}'


Output:
[
  {"location":"DNS Resolver","action":"Resolved www.example.com to 10.0.0.5"},
  {"location":"Router eth0","action":"Forwarded to 192.168.0.1 via eth0; TTL now 9"},
  {"location":"Firewall","action":"No matching rule; default allow"},
  {"location":"Simulator","action":"Packet delivered to 10.0.0.5 on port 80"}
]


Test Case 2️⃣ — Firewall Block


curl -X POST http://localhost:3000/trace -H "Content-Type: application/json" -d '{
 "src_ip":"203.0.113.25","dst":"www.blocked.com","dst_port":80,"protocol":"TCP","ttl":10,
 "scenario":"scenario-blocked.json"
}'


Output:
[
  {"location":"DNS Resolver","action":"Resolved www.blocked.com to 172.16.5.10"},
  {"location":"Router eth1","action":"Forwarded to 10.0.1.1 via eth1; TTL now 9"},
  {"location":"Firewall","action":"Rule #2 matched: DENY"},
  {"location":"Simulator","action":"Packet blocked by firewall rule #2"}
]


Test Case 3️⃣ — TTL Expired


curl -X POST http://localhost:3000/trace -H "Content-Type: application/json" -d '{
 "src_ip":"192.168.1.10","dst":"www.example.com","dst_port":80,"protocol":"TCP","ttl":1
}'


Output:
[
  {"location":"DNS Resolver","action":"Resolved www.example.com to 10.0.0.5"},
  {"location":"Router eth0","action":"Forwarded to 192.168.0.1 via eth0; TTL now 0"},
  {"location":"Router","action":"Time to Live exceeded"}
]


Test Case 4️⃣ — NXDOMAIN Response

curl -X POST http://localhost:3000/trace -H "Content-Type: application/json" -d '{
 "src_ip":"192.168.1.10","dst":"fake.unknown","dst_port":80,"protocol":"TCP","ttl":5
}'


Output:
[
  {"location":"DNS Resolver","action":"NXDOMAIN: fake.unknown"}
]


Test Case 5️⃣ — No Route to Host


curl -X POST http://localhost:3000/trace -H "Content-Type: application/json" -d '{
 "src_ip":"192.168.1.10","dst":"123.123.123.123","dst_port":80,
 "protocol":"TCP","ttl":5,"scenario":"scenario-no-route.json"
}'


Output:
[
  {"location":"Input","action":"Destination provided as IP 123.123.123.123"},
  {"location":"Router","action":"No route to host 123.123.123.123 - Destination Unreachable"}
]

## Demo / Screenshots / Video

See `screenshots/README.md` for step-by-step instructions:
- Show a successful trace (scenario-basic)
- Show a blocked trace (scenario-blocked)
- Show NXDOMAIN and TTL expiry cases

---

# virtual-network-simulator
