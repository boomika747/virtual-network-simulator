const request = require('supertest');
const child = require('child_process');
const path = require('path');

let serverProcess;
beforeAll((done) => {
  serverProcess = child.spawn('node', ['src/main.js'], {cwd: path.resolve(__dirname,'..'), env: process.env, stdio: 'ignore'});
  // wait briefly
  setTimeout(done, 800);
});
afterAll(() => {
  if (serverProcess) serverProcess.kill();
});

test('NXDOMAIN response', async () => {
  const res = await request('http://127.0.0.1:3000')
    .post('/trace')
    .send({
      src_ip: '192.168.1.10',
      dst: 'no-such.domain',
      dst_port: 80,
      protocol: 'TCP',
      ttl: 5,
      scenario: 'scenario-basic.json'
    });
  expect(res.statusCode).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body[0].action).toMatch(/NXDOMAIN/);
}, 10000);

test('Successful http trace', async () => {
  const res = await request('http://127.0.0.1:3000')
    .post('/trace')
    .send({
      src_ip: '10.0.0.5',
      dst: 'www.example.com',
      dst_port: 80,
      protocol: 'TCP',
      ttl: 5,
      scenario: 'scenario-basic.json'
    });
  expect(res.statusCode).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  const actions = res.body.map(s => s.action).join('\n');
  expect(actions).toMatch(/Resolved www.example.com/);
  expect(actions).toMatch(/Packet delivered/);
}, 10000);

test('Firewall blocks SSH', async () => {
  const res = await request('http://127.0.0.1:3000')
    .post('/trace')
    .send({
      src_ip: '8.8.8.8',
      dst: 'www.example.com',
      dst_port: 22,
      protocol: 'TCP',
      ttl: 5,
      scenario: 'scenario-basic.json'
    });
  expect(res.statusCode).toBe(200);
  const actions = res.body.map(s => s.action).join('\n');
  expect(actions).toMatch(/Rule #1 matched: DENY/);
}, 10000);
