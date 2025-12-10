# Screenshots / Demo script

1. Start the API:
   npm install
   npm start

2. Open a REST client (Postman) or use curl.

3. Successful trace (scenario-basic.json)
POST http://localhost:3000/trace
Body:
{
  "src_ip": "192.168.1.10",
  "dst": "www.example.com",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 10
}
Show response: DNS -> Router -> Firewall allow -> delivered.(or)
"action":"Packet blocked by firewall rule #2"

4. Blocked trace (scenario-blocked.json)
POST http://localhost:3000/trace
Body:
{
  "src_ip": "203.0.113.25",
  "dst": "www.blocked.com",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 10,
  "scenario": "scenario-blocked.json"
}
Show response: Firewall denies packet and trace ends.(or)
"action":"Packet blocked by firewall rule #2"

5. TTL expiry test
POST http://localhost:3000/trace
Body:
{
  "src_ip": "192.168.1.10",
  "dst": "www.example.com",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 1
}
Show response:
"action":"Time to Live exceeded"

6. NXDOMAIN (Invalid Hostname):
POST http://localhost:3000/trace
{
  "src_ip": "192.168.1.10",
  "dst": "fake.unknown",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 5
}
Show response:
{"location":"DNS Resolver","action":"NXDOMAIN: fake.unknown"}

7. No Route to Host
POST http://localhost:3000/trace
{
  "src_ip": "192.168.1.10",
  "dst": "123.123.123.123",
  "dst_port": 80,
  "protocol": "TCP",
  "ttl": 5,
  "scenario": "scenario-no-route.json"
}

Show response:
"action":"No route to host 123.123.123.123 - Destination Unreachable"

captured annotated screenshots are attached to the screen shots folder
