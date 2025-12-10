const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const DNSResolver = require('./components/dns');
const RouterEngine = require('./components/router');
const Firewall = require('./components/firewall');

const app = express();
app.use(bodyParser.json());

function loadScenario(name='scenario-basic.json') {
  const p = path.join(__dirname,'..','config', name);
  if (!fs.existsSync(p)) throw new Error('Scenario not found: '+name);
  const raw = fs.readFileSync(p);
  return JSON.parse(raw);
}

app.post('/trace', (req, res) => {
  try {
    const body = req.body;
    const { src_ip, dst, dst_port, protocol, ttl } = body;
    const scenario = body.scenario || 'scenario-basic.json';
    const trace = [];

    if (!src_ip || !dst || !dst_port || !protocol || (typeof ttl === 'undefined')) {
      return res.status(422).json({ error: 'Invalid request body. Required: src_ip,dst,dst_port,protocol,ttl' });
    }

    const cfg = loadScenario(scenario);

    const dns = new DNSResolver(cfg.dns || []);
    const router = new RouterEngine(cfg.routes || []);
    const firewall = new Firewall(cfg.firewall || []);

    // Resolve destination
    let dst_ip = null;
    // if dst is IP
    if (/^\d+\.\d+\.\d+\.\d+$/.test(dst.trim())) {
      dst_ip = dst.trim();
      trace.push({location:'Input', action:`Destination provided as IP ${dst_ip}`});
    } else {
      const resolved = dns.resolve(dst, trace);
      if (!resolved) return res.json(trace);
      dst_ip = resolved;
    }

    let current_ttl = ttl;
    let hops = 0;
    const MAX_HOPS = 64;

    while (true) {
      hops += 1;
      if (hops > MAX_HOPS) {
        trace.push({location:'Simulator', action:'Maximum hop count exceeded; aborting'});
        break;
      }

      const route = router.longestPrefixMatch(dst_ip);
      if (!route) {
        trace.push({location:'Router', action:`No route to host ${dst_ip} - Destination Unreachable`});
        break;
      }

      current_ttl -= 1;
      trace.push({location:`Router ${route.iface}`, action:`Forwarded to ${route.next_hop} via ${route.iface}; TTL now ${current_ttl}`});

      if (current_ttl <= 0) {
        trace.push({location:'Router', action:'Time to Live exceeded'});
        break;
      }

      const fw = firewall.check(src_ip, protocol, dst_port, trace);
      if (!fw.allowed) {
        trace.push({location:'Simulator', action:`Packet blocked by firewall rule #${fw.rule_idx}`});
        break;
      }

      trace.push({location:'Simulator', action:`Packet delivered to ${dst_ip} on port ${dst_port}`});
      break;
    }

    res.json(trace);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Packet Tracer Simulator running on port ${PORT}`));
