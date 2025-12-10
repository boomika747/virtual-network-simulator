const ip = require('ip');

class Route {
  constructor(r) {
    this.network = r.dest;
    this.next_hop = r.next_hop;
    this.iface = r.iface;
    const parts = r.dest.split('/');
    this.prefixlen = parts.length>1 ? parseInt(parts[1],10) : 32;
  }
  matches(ipaddr) {
    try {
      return ip.cidrSubnet(this.network).contains(ipaddr);
    } catch(e) {
      return false;
    }
  }
}

class RouterEngine {
  constructor(routes) {
    this.routes = (routes||[]).map(r => new Route(r));
  }
  longestPrefixMatch(dst_ip) {
    const candidates = this.routes.filter(r => r.matches(dst_ip));
    if (candidates.length === 0) return null;
    candidates.sort((a,b) => b.prefixlen - a.prefixlen);
    return candidates[0];
  }
}

module.exports = RouterEngine;
