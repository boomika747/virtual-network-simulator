const { isIPv4 } = require('net');

class DNSResolver {
  constructor(records) {
    this.map = {};
    (records||[]).forEach(r => {
      const name = r.name.toLowerCase();
      this.map[name] = this.map[name] || [];
      this.map[name].push(r);
    });
  }

  resolve(name, trace) {
    name = name.toLowerCase();
    const visited = new Set();
    let current = name;
    while (true) {
      if (visited.has(current)) {
        trace.push({location:'DNS Resolver', action:`CNAME loop detected for ${name}`});
        return null;
      }
      visited.add(current);
      const recs = this.map[current];
      if (!recs) {
        trace.push({location:'DNS Resolver', action:`NXDOMAIN: ${current}`});
        return null;
      }
      const a = recs.find(r => r.type.toUpperCase() === 'A');
      if (a) {
        trace.push({location:'DNS Resolver', action:`Resolved ${name} to ${a.value}`});
        return a.value;
      }
      const cname = recs.find(r => r.type.toUpperCase() === 'CNAME');
      if (cname) {
        trace.push({location:'DNS Resolver', action:`CNAME ${current} -> ${cname.value}`});
        current = cname.value.toLowerCase();
        continue;
      }
      trace.push({location:'DNS Resolver', action:`No A/CNAME for ${current}`});
      return null;
    }
  }
}

module.exports = DNSResolver;
