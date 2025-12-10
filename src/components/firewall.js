const ip = require('ip');

function parsePortRange(s) {
  if (s.includes('-')) {
    const parts = s.split('-');
    return [parseInt(parts[0],10), parseInt(parts[1],10)];
  }
  const v = parseInt(s,10);
  return [v,v];
}

class Rule {
  constructor(r) {
    this.action = r.action.toLowerCase();
    this.protocol = r.protocol.toUpperCase();
    this.src_net = r.src;
    const [lo,hi] = parsePortRange(r.dst_ports);
    this.lo = lo; this.hi = hi;
  }
  matches(src_ip, protocol, dst_port) {
    if (protocol.toUpperCase() !== this.protocol) return false;
    try {
      if (!ip.cidrSubnet(this.src_net).contains(src_ip)) return false;
    } catch(e) {
      return false;
    }
    return (dst_port >= this.lo && dst_port <= this.hi);
  }
}

class Firewall {
  constructor(rules) {
    this.rules = (rules||[]).map(r => new Rule(r));
  }
  check(src_ip, protocol, dst_port, trace) {
    for (let i=0;i<this.rules.length;i++) {
      const r = this.rules[i];
      if (r.matches(src_ip, protocol, dst_port)) {
        trace.push({location:'Firewall', action:`Rule #${i+1} matched: ${r.action.toUpperCase()}`});
        return {allowed: r.action === 'allow', rule_idx: i+1};
      }
    }
    trace.push({location:'Firewall', action:'No matching rule; default allow'});
    return {allowed:true, rule_idx:null};
  }
}

module.exports = Firewall;
