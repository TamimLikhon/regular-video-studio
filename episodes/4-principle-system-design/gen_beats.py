"""Worked example: episodes/4-principle-system-design/gen_beats.py (the video this skill was built from).

Read it for the patterns, not to copy the content:
  * every cue time comes from T('spoken words', t), never a hand-typed number
  * layouts alternate: talk (Adil full screen) -> explain/anim (diagram) -> split (one key line) -> talk …
  * the paper sheet comes back at each principle (paper_chapter) and once more as the recap (paper_recap)
  * SFX: pop / blip when something appears or is marked, shutter for errors and overloads, paper for the sheet
  * Mismatch and Migrate are one-off scenes written in this video's own scenes.tsx (see scenes.tsx here)
Run from the studio folder:  python episodes/4-principle-system-design/gen_beats.py
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'scripts'))
from beatkit import Video, sfx  # noqa: E402

v = Video('4-principle-system-design', title='4 System Design Principles Every Developer Should Know')
T, beat, custom = v.T, v.beat, v.custom
v.paper('4 Principles of System Design', ['Keep your architecture simple', 'Find & fix single points of failure',
                                         'Upgrade your architecture as you grow', 'Don’t over-depend on managed services'])

# ───────────── Intro ─────────────
t = 0.0
v.talk(t, transition='cut')  # opening: just Adil talking, no animation

t = T('Hey guys')
chip1, chip2 = T('worked with several', t), T('building products', t)
custom(t, 'talk', 'NameCard', {'name': 'Adil', 'role': 'Software Developer', 'chips': [
    {'text': 'Worked with companies worldwide', 'icon': 'globe', 'at': chip1},
    {'text': 'Products serving 100,000s of users', 'icon': 'users', 'at': chip2}]},
    transition='fade', sfx=sfx(('pop', chip1), ('pop', chip2)))

t = T('So, in this video', t)
custom(t, 'explain', 'Tiles', {'kicker': 'In this video', 'title': '4 principles from real-world apps', 'columns': 2, 'groups': [{'items': [
    {'text': 'Scaling your infrastructure', 'icon': 'chart', 'at': T('scaling your infrastructure', t)},
    {'text': 'Handling failures', 'icon': 'shield', 'at': T('handling failures', t)},
    {'text': 'Optimizing costs', 'icon': 'money', 'at': T('optimizing costs', t)},
    {'text': 'Better architecture decisions', 'icon': 'gear', 'at': T('making better architectural', t)}]}]},
    transition='slide-up', sfx=sfx(('pop', T('scaling your infrastructure', t)), ('pop', T('handling failures', t)), ('pop', T('optimizing costs', t)), ('pop', T('making better architectural', t))))

t = T('So Let\'s get started', t)
v.talk(t)

# ───────────── Principle 1 ─────────────
t = T('So first of all', t)
v.paper_chapter(t, 1, 'Keep Your Architecture Simple', 'principle One', 'wipe', head=True)

t = T('developers often introduce', t)
v.talk(t, 'PRINCIPLE 1 · KEEP IT SIMPLE')

t = T("Let's add Redis", t)
custom(t, 'anim', 'Flow', {'kicker': 'We love new tools', 'title': 'Let’s add one more service…', 'nodes': [
    {'id': 'api', 'label': 'Backend', 'icon': 'server', 'x': 0.5, 'y': 0.48, 'at': t},
    {'id': 'redis', 'label': 'Redis', 'sub': 'caching', 'icon': 'bolt', 'x': 0.16, 'y': 0.16, 'at': T('Redis for caching', t)},
    {'id': 'dyn', 'label': 'DynamoDB', 'sub': 'some data', 'icon': 'db', 'x': 0.84, 'y': 0.16, 'at': T('DynamoDB', t)},
    {'id': 'kafka', 'label': 'Kafka', 'sub': 'background jobs', 'icon': 'queue', 'x': 0.16, 'y': 0.82, 'at': T('Kafka for', t)},
    {'id': 'other', 'label': 'Another service', 'sub': 'something else', 'icon': 'box', 'x': 0.84, 'y': 0.82, 'at': T('another service', t)}],
    'edges': [{'from': 'api', 'to': 'redis'}, {'from': 'api', 'to': 'dyn'}, {'from': 'api', 'to': 'kafka'}, {'from': 'api', 'to': 'other'}],
    'packets': [{'path': ['api', 'redis'], 'from': T('Redis for caching', t) + 0.5, 'to': T('But managing', t), 'every': 1.1},
                {'path': ['api', 'dyn'], 'from': T('DynamoDB', t) + 0.5, 'to': T('But managing', t), 'every': 1.3},
                {'path': ['api', 'kafka'], 'from': T('Kafka for', t) + 0.5, 'to': T('But managing', t), 'every': 1.2},
                {'path': ['api', 'other'], 'from': T('another service', t) + 0.5, 'to': T('But managing', t), 'every': 1.4}],
    'notes': [{'text': 'Looks great on the whiteboard', 'at': T('Everything looks great', t), 'x': 0.5, 'y': 0.0, 'color': 'green', 'size': 28}]},
    transition='iris', sfx=sfx(('pop', T('Redis for caching', t)), ('pop', T('DynamoDB', t)), ('pop', T('Kafka for', t)), ('pop', T('another service', t)), ('blip', T('Everything looks great', t))))

t = T('But managing all these', t)
mon, mai, tro = T('monitor,', t), T('maintain,', t), T('troubleshoot', t)
down, net, out = T('Servers go down', t), T('networks fail', t), T('outages', t)
svc = [('redis', 'Redis', 'bolt'), ('dyn', 'DynamoDB', 'db'), ('kafka', 'Kafka', 'queue'), ('other', 'Another service', 'box')]
nodes = [{'id': 'api', 'label': 'Backend', 'icon': 'server', 'x': 0.08, 'y': 0.3, 'w': 200, 'at': t, 'failAt': down}]
for k, (i, lab, ic) in enumerate(svc):
    nodes.append({'id': i, 'label': lab, 'icon': ic, 'x': 0.33 + k * 0.215, 'y': 0.3, 'w': 210, 'at': t + 0.1 * k,
                  'tags': [{'text': 'monitor', 'at': mon + 0.08 * k, 'color': 'cyan'}, {'text': 'maintain', 'at': mai + 0.08 * k, 'color': 'cyan'}, {'text': 'troubleshoot', 'at': tro + 0.08 * k}],
                  **({'failAt': out} if i == 'dyn' else {})})
custom(t, 'explain', 'Flow', {'kicker': 'In production', 'title': 'Every service is more work', 'nodes': nodes,
    'edges': [{'from': 'api', 'to': 'redis', 'failAt': net}, {'from': 'redis', 'to': 'dyn'}, {'from': 'dyn', 'to': 'kafka'}, {'from': 'kafka', 'to': 'other'}],
    'notes': [{'text': 'servers go down · networks fail · outages', 'at': down, 'x': 0.5, 'y': 0.95, 'color': 'red', 'size': 30}]},
    transition='fade', sfx=sfx(('blip', mon), ('blip', mai), ('blip', tro), ('shutter', down), ('shutter', net), ('shutter', out)))

t = T('So, before adding', t)
beat(t, 'split', 'title', motion='mask-up', kicker='Ask yourself', title='Can I handle this with something I already have?', transition='fade', sfx=sfx(('swell', t + 0.2)))

t = T("Let's take a practical", t)
r500, peak, rl = T('500 requests', t), T('peak hours', t), T('rate limiting', t)
custom(t, 'anim', 'Flow', {'kicker': 'A practical example', 'title': 'Your backend at peak hours', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.12, 'y': 0.45, 'w': 200, 'at': t + 0.2},
    {'id': 'api', 'label': 'Backend', 'icon': 'server', 'x': 0.62, 'y': 0.45, 'w': 240, 'at': T('your backend', t), 'pulse': True,
     'tags': [{'text': 'needs rate limiting', 'at': rl, 'color': 'amber'}]}],
    'edges': [{'from': 'u', 'to': 'api'}],
    'packets': [{'path': ['u', 'api'], 'from': T('your backend', t) + 0.4, 'to': r500, 'every': 0.6},
                {'path': ['u', 'api'], 'from': r500, 'to': T('The first thing', t), 'every': 0.14, 'hop': 0.9}],
    'notes': [{'text': '~500 requests / second', 'at': r500, 'x': 0.4, 'y': 0.85, 'color': 'amber', 'size': 40}, {'text': 'peak hours', 'at': peak, 'x': 0.4, 'y': 0.05, 'color': 'cyan', 'size': 26}]},
    transition='slide-up', sfx=sfx(('blip', r500), ('pop', rl)))

t = T('The first thing that might', t)
custom(t, 'anim', 'Flow', {'kicker': 'The usual answer', 'title': 'Add a Redis cluster', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.1, 'y': 0.45, 'w': 190, 'at': t},
    {'id': 'api', 'label': 'Backend', 'sub': 'rate limiter', 'icon': 'server', 'x': 0.45, 'y': 0.45, 'at': t + 0.3},
    {'id': 'redis', 'label': 'Redis cluster', 'icon': 'bolt', 'x': 0.82, 'y': 0.45, 'at': T('Redis cluster', t), 'tags': [{'text': 'request counts ++', 'at': T('storing request', t)}]}],
    'edges': [{'from': 'u', 'to': 'api'}, {'from': 'api', 'to': 'redis', 'label': 'INCR'}],
    'packets': [{'path': ['u', 'api', 'redis'], 'from': t + 0.5, 'to': T('But wait', t), 'every': 0.45, 'hop': 0.6}]},
    transition='fade', sfx=sfx(('pop', T('Redis cluster', t))))

t = T('But wait', t)
custom(t, 'explain', 'Flow', {'kicker': 'But wait', 'title': 'Already using PostgreSQL?', 'nodes': [
    {'id': 'api', 'label': 'Backend', 'icon': 'server', 'x': 0.15, 'y': 0.5, 'at': t},
    {'id': 'redis', 'label': 'Redis cluster', 'icon': 'bolt', 'x': 0.72, 'y': 0.18, 'at': t, 'greyAt': T('do you really need', t)},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.72, 'y': 0.72, 'at': t + 0.4, 'litAt': T('PostgreSQL has a feature', t),
     'tags': [{'text': 'Unlogged Tables', 'at': T('Unlogged Tables', t)}]}],
    'edges': [{'from': 'api', 'to': 'redis', 'dashed': True}, {'from': 'api', 'to': 'pg'}],
    'packets': [{'path': ['api', 'pg'], 'from': t + 1, 'to': T('Normally, PostgreSQL', t), 'every': 0.6}]},
    transition='iris', sfx=sfx(('blip', T('PostgreSQL has a feature', t))))

t = T('Normally, PostgreSQL', t)
fast, clear = T('makes writes faster', t), T('gets cleared', t)
custom(t, 'anim', 'Flow', {'kicker': 'PostgreSQL', 'title': 'Logged vs unlogged writes', 'nodes': [
    {'id': 'w1', 'label': 'Write', 'icon': 'code', 'x': 0.08, 'y': 0.22, 'w': 170, 'at': t},
    {'id': 'wal', 'label': 'WAL', 'sub': 'Write-Ahead Log', 'icon': 'queue', 'x': 0.45, 'y': 0.22, 'at': T('Write-Ahead Log', t), 'tags': [{'text': 'crash recovery', 'at': T('recover data', t), 'color': 'green'}]},
    {'id': 't1', 'label': 'Table', 'sub': 'logged', 'icon': 'db', 'x': 0.82, 'y': 0.22, 'at': t + 0.3},
    {'id': 'w2', 'label': 'Write', 'icon': 'code', 'x': 0.08, 'y': 0.78, 'w': 170, 'at': T('Unlogged tables skip', t)},
    {'id': 't2', 'label': 'Table', 'sub': 'unlogged', 'icon': 'db', 'x': 0.82, 'y': 0.78, 'at': T('Unlogged tables skip', t), 'failAt': clear,
     'tags': [{'text': 'data cleared on restart', 'at': clear, 'color': 'red'}]}],
    'edges': [{'from': 'w1', 'to': 'wal'}, {'from': 'wal', 'to': 't1'}, {'from': 'w2', 'to': 't2', 'label': 'skips the WAL'}],
    'packets': [{'path': ['w1', 'wal', 't1'], 'from': t + 1, 'to': T('But think about rate', t), 'every': 1.0, 'hop': 1.0},
                {'path': ['w2', 't2'], 'from': T('Unlogged tables skip', t) + 0.6, 'to': clear, 'every': 0.4, 'hop': 0.55, 'color': 'green'}],
    'notes': [{'text': 'faster ⚡', 'at': fast, 'x': 0.45, 'y': 0.62, 'color': 'green'}, {'text': 'PostgreSQL restarts', 'at': T('restarts unexpectedly', t), 'x': 0.45, 'y': 0.5, 'color': 'red', 'size': 26}]},
    transition='slide-up', sfx=sfx(('pop', T('Write-Ahead Log', t)), ('whoosh', fast), ('shutter', clear)))

t = T('But think about rate', t)
v.talk(t, 'LOSE A FEW SECONDS OF COUNTS?')

t = T('For a moderate', t)
custom(t, 'explain', 'Tiles', {'kicker': 'PostgreSQL can handle it', 'title': 'One less service', 'groups': [{'items': [
    {'text': 'Another Redis cluster', 'icon': 'bolt', 'at': t + 0.3, 'crossAt': T('you may not need', t)},
    {'text': 'Less infrastructure to manage', 'icon': 'gear', 'at': T('Less infrastructure', t), 'checkAt': T('Less infrastructure', t) + 0.6},
    {'text': 'Fewer things to monitor', 'icon': 'chart', 'at': T('fewer things', t), 'checkAt': T('fewer things', t) + 0.6},
    {'text': 'One less monthly bill', 'icon': 'money', 'at': T('one less monthly', t), 'checkAt': T('one less monthly', t) + 0.6}]}]},
    transition='fade', sfx=sfx(('shutter', T('you may not need', t), 0.7), ('blip', T('Less infrastructure', t) + 0.6), ('blip', T('fewer things', t) + 0.6), ('blip', T('one less monthly', t) + 0.6)))

t = T('The same idea applies', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='Background jobs', prefix='30–', value=50, suffix=' jobs/s', label='a moderate workload', transition='iris', sfx=sfx(('blip', T('30 to 50', t)), ('blip', T('30 to 50', t) + 1.4)))
t = T("you probably don't need", t)
custom(t, 'split', 'Tiles', {'kicker': 'Not yet', 'title': 'Right away?', 'groups': [{'items': [
    {'text': 'Kafka', 'icon': 'queue', 'at': T('Kafka', t), 'crossAt': T('Kafka', t) + 0.7},
    {'text': 'RabbitMQ', 'icon': 'queue', 'at': T('RabbitMQ', t), 'crossAt': T('RabbitMQ', t) + 0.6}]}]},
    transition='fade', sfx=sfx(('shutter', T('Kafka', t) + 0.7, 0.6), ('shutter', T('RabbitMQ', t) + 0.6, 0.6)))

t = T('You can build a simple', t)
beat(t, 'explain', 'code', motion='type-code', fileName='job-queue.sql', code="BEGIN;\nSELECT id, payload\nFROM jobs\nWHERE status = 'pending'\nORDER BY created_at\nLIMIT 1\nFOR UPDATE SKIP LOCKED;\n-- process the job, then\nUPDATE jobs SET status = 'done' WHERE id = $1;\nCOMMIT;",
     highlights=[{'lines': [7], 'at': T('FOR UPDATE', t)}, {'lines': [2, 3, 4, 5, 6, 7], 'at': T('multiple workers', t), 'color': 'green'}], transition='slide-up', sfx=sfx(('blip', T('FOR UPDATE', t))))

t = T("Now, I'm not saying", t)
v.talk(t, 'REDIS · KAFKA · RABBITMQ ARE GREAT TOOLS')

t = T('When your workload grows', t)
bott = T('becoming a bottleneck', t)
custom(t, 'explain', 'Gauges', {'kicker': 'When to upgrade', 'title': 'Wait for a real bottleneck', 'items': [
    {'label': 'Database CPU', 'at': t + 0.3, 'to': 0.38, 'redAt': bott},
    {'label': 'Queue latency', 'at': t + 0.5, 'to': 0.3, 'redAt': bott + 0.2},
    {'label': 'Request load', 'at': t + 0.7, 'to': 0.42, 'redAt': bott + 0.4}],
    'footer': {'text': 'Until then, keep things simple.', 'at': T('Until then', t)}},
    transition='iris', sfx=sfx(('riser', bott - 0.3), ('blip', T('Until then', t))))

# ───────────── Principle 2 ─────────────
t = T('Then we have principle', t)
v.paper_chapter(t, 2, 'Find and Fix Single Points of Failure', 'which is find', 'zoom-through')

t = T("So Let's talk about something", t)
stop = T('if it stops working', t)
custom(t, 'explain', 'Flow', {'kicker': 'Single point of failure · SPOF', 'title': 'One part fails, everything fails', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.08, 'y': 0.45, 'w': 180, 'at': t + 0.2},
    {'id': 'lb', 'label': 'Load balancer', 'icon': 'lb', 'x': 0.36, 'y': 0.45, 'at': t + 0.5, 'downAt': stop + 0.4},
    {'id': 'app', 'label': 'App server', 'icon': 'server', 'x': 0.64, 'y': 0.45, 'at': t + 0.8, 'failAt': stop},
    {'id': 'db', 'label': 'Database', 'icon': 'db', 'x': 0.9, 'y': 0.45, 'w': 200, 'at': t + 1.1, 'downAt': stop + 0.4}],
    'edges': [{'from': 'u', 'to': 'lb'}, {'from': 'lb', 'to': 'app'}, {'from': 'app', 'to': 'db'}],
    'packets': [{'path': ['u', 'lb', 'app', 'db'], 'from': t + 1.4, 'to': T("Let's walk through", t), 'every': 0.6}],
    'notes': [{'text': 'Entire application down', 'at': stop + 0.6, 'x': 0.5, 'y': 0.85, 'color': 'red', 'size': 34}]},
    transition='fade', sfx=sfx(('shutter', stop), ('shutter', stop + 0.3)))

t = T("Let's walk through", t)
custom(t, 'anim', 'Flow', {'kicker': 'A typical production architecture', 'title': '1 · The load balancer', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.1, 'y': 0.45, 'w': 190, 'at': t + 0.3},
    {'id': 'lb', 'label': 'Load balancer', 'sub': 'Cloudflare', 'icon': 'lb', 'x': 0.48, 'y': 0.45, 'w': 260, 'at': T('the load balancer', t),
     'tags': [{'text': 'reliable entry point', 'at': T('reliable entry', t), 'color': 'green'}, {'text': 'edge networking', 'at': T('edge networking', t), 'color': 'cyan'}]},
    {'id': 'app', 'label': 'Your application', 'icon': 'server', 'x': 0.86, 'y': 0.45, 'at': T('for your application', t)}],
    'edges': [{'from': 'u', 'to': 'lb'}, {'from': 'lb', 'to': 'app'}],
    'packets': [{'path': ['u', 'lb'], 'from': T('incoming traffic', t), 'to': T('for your application', t) + 0.5, 'every': 0.5},
                {'path': ['u', 'lb', 'app'], 'from': T('for your application', t) + 0.5, 'to': T('Second, your application', t), 'every': 0.5}]},
    transition='slide-up', sfx=sfx(('pop', T('the load balancer', t)), ('pop', T('for your application', t))))

t = T('Second, your application', t)
vms = T('multiple virtual machines', t)
big = T('imagine one server is powerful', t)
custom(t, 'anim', 'Flow', {'kicker': 'A typical production architecture', 'title': '2 · Application servers', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.1, 'y': 0.45, 'w': 190, 'at': t},
    {'id': 'lb', 'label': 'Load balancer', 'sub': 'Cloudflare', 'icon': 'lb', 'x': 0.42, 'y': 0.45, 'w': 250, 'at': t},
    {'id': 'v1', 'label': 'VM 1', 'icon': 'server', 'x': 0.82, 'y': 0.1, 'w': 200, 'at': vms, 'outAt': big},
    {'id': 'v2', 'label': 'VM 2', 'icon': 'server', 'x': 0.82, 'y': 0.45, 'w': 200, 'at': vms + 0.2, 'litAt': big, 'tags': [{'text': 'powerful enough for all traffic', 'at': big + 0.6}]},
    {'id': 'v3', 'label': 'VM 3', 'icon': 'server', 'x': 0.82, 'y': 0.8, 'w': 200, 'at': vms + 0.4, 'outAt': big}],
    'edges': [{'from': 'u', 'to': 'lb'}, {'from': 'lb', 'to': 'v1', 'outAt': big}, {'from': 'lb', 'to': 'v2'}, {'from': 'lb', 'to': 'v3', 'outAt': big}],
    'packets': [{'path': ['u', 'lb', 'v1'], 'from': vms + 0.5, 'to': big - 1.4, 'every': 0.9},
                {'path': ['u', 'lb', 'v2'], 'from': vms + 0.7, 'to': T('Does that mean', t), 'every': 0.6},
                {'path': ['u', 'lb', 'v3'], 'from': vms + 0.9, 'to': big - 1.4, 'every': 0.9}]},
    transition='fade', sfx=sfx(('pop', vms), ('blip', big)))

t = T('Does that mean', t)
beat(t, 'split', 'title', motion='split-words', title='Only one server?', body='Absolutely not.', transition='fade', sfx=sfx(('shutter', T('Absolutely not', t), 0.8)))

t = T('Because if that machine', t)
godown = T('goes down with it', t)
inst = T('Instead, run at least', t)
unh = T('becomes unhealthy', t)
custom(t, 'anim', 'Flow', {'kicker': 'Redundancy', 'title': 'Run 2–3 servers with health checks', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.08, 'y': 0.45, 'w': 180, 'at': t},
    {'id': 'lb', 'label': 'Load balancer', 'icon': 'lb', 'x': 0.38, 'y': 0.45, 'w': 240, 'at': t},
    {'id': 'v1', 'label': 'Server 1', 'icon': 'server', 'x': 0.8, 'y': 0.45, 'w': 210, 'at': t, 'failAt': godown - 1.2, 'healAt': inst, 'moveTo': {'x': 0.8, 'y': 0.1, 'at': inst, 'dur': 0.8}, 'pulse': True},
    {'id': 'v2', 'label': 'Server 2', 'icon': 'server', 'x': 0.8, 'y': 0.45, 'w': 210, 'at': inst + 0.3, 'failAt': unh, 'pulse': True},
    {'id': 'v3', 'label': 'Server 3', 'icon': 'server', 'x': 0.8, 'y': 0.8, 'w': 210, 'at': inst + 0.6, 'pulse': True}],
    'edges': [{'from': 'u', 'to': 'lb'}, {'from': 'lb', 'to': 'v1'}, {'from': 'lb', 'to': 'v2', 'at': inst + 0.3}, {'from': 'lb', 'to': 'v3', 'at': inst + 0.6}],
    'packets': [{'path': ['u', 'lb', 'v1'], 'from': t + 0.3, 'to': T('Third, your database', t), 'every': 0.7},
                {'path': ['u', 'lb', 'v2'], 'from': inst + 0.8, 'to': unh, 'every': 0.7},
                {'path': ['u', 'lb', 'v3'], 'from': inst + 1.0, 'to': T('Third, your database', t), 'every': 0.7}],
    'notes': [{'text': 'Entire application down', 'at': godown - 0.9, 'outAt': inst, 'x': 0.4, 'y': 0.9, 'color': 'red', 'size': 32},
              {'text': 'health checks reroute traffic', 'at': unh + 1.2, 'x': 0.4, 'y': 0.9, 'color': 'green', 'size': 30, 'outAt': T('Your users might not', t)},
              {'text': 'Users don’t even notice', 'at': T('Your users might not', t) + 0.4, 'x': 0.4, 'y': 0.9, 'color': 'green', 'size': 32}]},
    transition='iris', sfx=sfx(('shutter', godown - 1.2), ('blip', inst), ('shutter', unh), ('blip', T('Your users might not', t) + 0.4)))

t = T('Third, your database connection', t)
pgb = T('all of them connect', t)
custom(t, 'explain', 'Flow', {'kicker': 'A typical production architecture', 'title': '3 · Database connection pooler', 'nodes': [
    {'id': 'v1', 'label': 'Server 1', 'icon': 'server', 'x': 0.12, 'y': 0.12, 'w': 200, 'at': t},
    {'id': 'v2', 'label': 'Server 2', 'icon': 'server', 'x': 0.12, 'y': 0.48, 'w': 200, 'at': t + 0.1},
    {'id': 'v3', 'label': 'Server 3', 'icon': 'server', 'x': 0.12, 'y': 0.84, 'w': 200, 'at': t + 0.2},
    {'id': 'pgb', 'label': 'PgBouncer', 'sub': 'one instance', 'icon': 'queue', 'x': 0.5, 'y': 0.48, 'at': pgb, 'tags': [{'text': 'often overlooked', 'at': T('sometimes overlook', t) if T('sometimes overlook', t) > pgb else pgb + 0.8}]},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.86, 'y': 0.48, 'w': 210, 'at': T('PostgreSQL through', t)}],
    'edges': [{'from': 'v1', 'to': 'pgb'}, {'from': 'v2', 'to': 'pgb'}, {'from': 'v3', 'to': 'pgb'}, {'from': 'pgb', 'to': 'pg'}],
    'packets': [{'path': [v, 'pgb', 'pg'], 'from': pgb + 0.6 + k * 0.2, 'to': T('Your application servers are redundant', t), 'every': 0.9} for k, v in enumerate(['v1', 'v2', 'v3'])]},
    transition='fade', sfx=sfx(('pop', pgb)))

t = T('Your application servers are redundant', t)
crash = T('instance crashes', t)
fix = T("make sure it doesn't become", t)
custom(t, 'anim', 'Flow', {'kicker': 'What if PgBouncer crashes?', 'title': 'The hidden single point of failure', 'nodes': [
    {'id': 'v1', 'label': 'Server 1', 'icon': 'server', 'x': 0.12, 'y': 0.12, 'w': 200, 'at': t, 'tags': [{'text': 'running', 'at': T('still running', t), 'color': 'green'}]},
    {'id': 'v2', 'label': 'Server 2', 'icon': 'server', 'x': 0.12, 'y': 0.48, 'w': 200, 'at': t, 'tags': [{'text': 'running', 'at': T('still running', t), 'color': 'green'}]},
    {'id': 'v3', 'label': 'Server 3', 'icon': 'server', 'x': 0.12, 'y': 0.84, 'w': 200, 'at': t, 'tags': [{'text': 'running', 'at': T('still running', t), 'color': 'green'}]},
    {'id': 'pgb', 'label': 'PgBouncer', 'icon': 'queue', 'x': 0.5, 'y': 0.3, 'at': t, 'failAt': crash, 'moveTo': {'x': 0.5, 'y': 0.3, 'at': t}},
    {'id': 'pgb2', 'label': 'PgBouncer 2', 'icon': 'queue', 'x': 0.5, 'y': 0.72, 'at': fix, 'litAt': fix + 0.6},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.86, 'y': 0.48, 'w': 210, 'at': t}],
    'edges': [{'from': 'v1', 'to': 'pgb'}, {'from': 'v2', 'to': 'pgb'}, {'from': 'v3', 'to': 'pgb'}, {'from': 'pgb', 'to': 'pg'},
              {'from': 'v1', 'to': 'pgb2', 'at': fix + 0.3}, {'from': 'v2', 'to': 'pgb2', 'at': fix + 0.3}, {'from': 'v3', 'to': 'pgb2', 'at': fix + 0.3}, {'from': 'pgb2', 'to': 'pg', 'at': fix + 0.3}],
    'packets': [{'path': [v, 'pgb', 'pg'], 'from': t + 0.3 + k * 0.2, 'to': crash + 2, 'every': 0.8} for k, v in enumerate(['v1', 'v2', 'v3'])] +
               [{'path': [v, 'pgb2', 'pg'], 'from': fix + 1 + k * 0.2, 'to': T('Fourth, your database', t), 'every': 0.8, 'color': 'green'} for k, v in enumerate(['v1', 'v2', 'v3'])],
    'notes': [{'text': 'All database connections lost', 'at': T('suddenly lose', t), 'outAt': fix, 'x': 0.5, 'y': 0.97, 'color': 'red', 'size': 30}]},
    transition='slide-up', sfx=sfx(('shutter', crash), ('shutter', crash + 0.3), ('blip', fix + 0.6)))

t = T('Fourth, your database', t)
ha = T('High Availability', t)
stb = T('standby database', t)
pfail = T('primary database fails', t)
custom(t, 'explain', 'Flow', {'kicker': 'A typical production architecture', 'title': '4 · The database', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.12, 'y': 0.48, 'w': 220, 'at': t},
    {'id': 'p', 'label': 'Primary', 'sub': 'managed DB', 'icon': 'db', 'x': 0.6, 'y': 0.16, 'at': t + 0.3, 'failAt': pfail, 'tags': [{'text': 'High Availability on', 'at': ha, 'color': 'green'}]},
    {'id': 's', 'label': 'Standby', 'icon': 'db', 'x': 0.6, 'y': 0.8, 'at': stb, 'litAt': pfail + 1.0, 'tags': [{'text': 'takes over', 'at': pfail + 1.2}]}],
    'edges': [{'from': 'app', 'to': 'p'}, {'from': 'p', 'to': 's', 'dashed': True, 'label': 'replication', 'at': stb + 0.3}, {'from': 'app', 'to': 's', 'at': pfail + 1.0, 'color': 'amber'}],
    'packets': [{'path': ['app', 'p'], 'from': t + 0.6, 'to': pfail + 0.5, 'every': 0.6}, {'path': ['app', 's'], 'from': pfail + 1.3, 'to': T('Of course, you', t), 'every': 0.6, 'color': 'amber'}],
    'notes': [{'text': 'automatic failover: seconds to minutes', 'at': T('seconds or minutes', t) - 0.6, 'x': 0.5, 'y': 1.0, 'color': 'amber', 'size': 28}]},
    transition='iris', sfx=sfx(('pop', stb), ('shutter', pfail), ('blip', pfail + 1.0)))

t = T("Of course, you don't have to", t)
v.talk(t, 'KNOW WHICH PART CAN TAKE YOU DOWN')

t = T("The goal isn't", t)
beat(t, 'split', 'title', motion='blur-in', kicker='The goal isn’t', title='Nothing can ever fail.', transition='fade', sfx=sfx(('swell', t + 0.2)))
t = T('but The goal is', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='The goal is', title='One failure shouldn’t bring everything down.', transition='iris', sfx=sfx(('shutter', T('everything down', t), 0.7)))

# ───────────── Principle 3 ─────────────
t = T('And the third principle', t)
v.paper_chapter(t, 3, 'Upgrade Your Architecture as You Grow', 'is upgrade', 'wipe')

t = T('One of the biggest mistakes', t)
custom(t, 'explain', 'Mismatch', {'towerAt': T('millions of users', t), 'usersAt': T('10 users', t), 'noteAt': T('10 users', t) + 1.0},
       transition='slide-up', sfx=sfx(('riser', T('millions of users', t)), ('shutter', T('10 users', t) + 1.0, 0.7)))

stages = [
    ('Your architecture should grow', 1, 'anim', 'Keep everything simple', [('One app server + one database', 'server', 'One application server'), ('Build features', 'code', 'building features'), ('Improve the product', 'gear', 'improving the product'), ('Get your first users', 'users', 'getting your first')]),
    ('At around 100 requests', 2, 'explain', 'Put Cloudflare in front', [('SSL', 'lock', 'SSL'), ('DDoS protection', 'shield', 'DDoS protection'), ('Caching', 'bolt', 'caching, and rate'), ('Rate limiting', 'clock', 'rate limiting without')]),
    ('At around 1,000', 3, 'anim', 'Availability matters', [('Load balancer', 'lb', 'behind a load balancer'), ('Multiple app servers', 'server', 'introduce multiple application'), ('Survive machine failures', 'shield', 'individual machine')]),
    ('At around 10,000', 4, 'explain', 'Advanced infrastructure', [('Dedicated caching layers', 'bolt', 'dedicated caching'), ('Database read replicas', 'db', 'read replicas'), ('Better connection pooling', 'queue', 'better connection pooling'), ('Horizontal autoscaling', 'chart', 'horizontal autoscaling')]),
    ('At around 100,000', 5, 'anim', 'Small wins = big savings', [('Optimize the database', 'db', 'optimize your database'), ('Fewer network calls', 'globe', 'reduce unnecessary'), ('Go / Rust for hot paths', 'code', 'Go or Rust')]),
]
for k, (ph, step, lay, title, items) in enumerate(stages):
    t = T(ph, t)
    its = [{'text': a, 'icon': ic, 'at': T(p, t)} for a, ic, p in items]
    custom(t, lay, 'Ladder', {'step': step, 'title': title, 'items': its}, transition=['fade', 'slide-up', 'iris', 'fade', 'slide-up'][k],
           sfx=sfx(('blip', t + 0.2), *[('pop', it['at'], 0.7) for it in its]))

t = T('But remember, these numbers', t)
v.talk(t, 'THESE NUMBERS ARE JUST EXAMPLES')

t = T('And this brings me', t)
sh = T('start showing', t)
custom(t, 'explain', 'Gauges', {'kicker': 'Don’t guess. Measure.', 'title': 'Keep an eye on your metrics', 'items': [
    {'label': 'Peak requests / s', 'at': T('peak requests', t), 'to': 0.4, 'redAt': sh},
    {'label': 'Database CPU', 'at': T('database CPU', t), 'to': 0.35, 'redAt': sh + 0.15},
    {'label': 'Memory', 'at': T('memory consumption', t), 'to': 0.45, 'redAt': sh + 0.3},
    {'label': 'p99 latency', 'at': T('p99', t), 'to': 0.3, 'redAt': sh + 0.45},
    {'label': 'Slowest queries', 'at': T('slowest database', t), 'to': 0.38, 'redAt': sh + 0.6}],
    'footer': {'text': 'Struggling? Now it’s time to change.', 'at': T("that's when you should", t)}},
    transition='iris', sfx=sfx(('riser', sh - 0.2), ('blip', T("that's when you should", t))))

t = T('Build for your current', t)
beat(t, 'split', 'title', motion='mask-up', title='Build for today. Stay ready for growth.', transition='fade', sfx=sfx(('swell', t + 0.1)))

# ───────────── Principle 4 ─────────────
t = T('Then comes principle', t)
v.paper_chapter(t, 4, 'Don’t Depend Too Much on Managed Services', "is don't depend", 'zoom-through')

t = T("So Let's talk about cloud", t)
custom(t, 'anim', 'Wall', {'providers': [{'text': 'AWS', 'at': T('AWS', t)}, {'text': 'Google Cloud', 'at': T('Google Cloud', t)}, {'text': 'Azure', 'at': T('Azure', t)}],
    'collapseAt': T('three things', t), 'blocks': [{'text': 'Compute', 'icon': 'server', 'at': T('Compute', t)}, {'text': 'Storage', 'icon': 'db', 'at': T('storage, and', t)}, {'text': 'Networking', 'icon': 'globe', 'at': T('networking', t)}]},
    transition='slide-up', sfx=sfx(('whoosh', T('three things', t)), ('pop', T('Compute', t)), ('pop', T('storage, and', t)), ('pop', T('networking', t))))

t = T('So why do cloud providers', t)
custom(t, 'explain', 'Tiles', {'kicker': 'So why so many services?', 'title': 'They make life easier', 'groups': [{'items': [
    {'text': 'Faster development', 'icon': 'bolt', 'at': T('make development', t), 'checkAt': T('make development', t) + 0.7},
    {'text': 'Less infrastructure work', 'icon': 'gear', 'at': T('infrastructure management', t), 'checkAt': T('infrastructure management', t) + 0.7},
    {'text': 'But there’s another side…', 'icon': 'question', 'at': T("But there's another side", t), 'color': 'red'}]}]},
    transition='fade', sfx=sfx(('blip', T('make development', t) + 0.7), ('blip', T('infrastructure management', t) + 0.7)))

t = T('The more you depend', t)
easy = T('much easier', t)
bigp = T('much bigger project', t)
custom(t, 'anim', 'Flow', {'kicker': 'The other side', 'title': 'Vendor lock-in', 'top': 160,
    'groups': [{'label': 'Current provider', 'x': 0.0, 'y': 0.02, 'w': 0.42, 'h': 0.96, 'at': t + 0.2}, {'label': 'Another provider', 'x': 0.58, 'y': 0.02, 'w': 0.42, 'h': 0.96, 'at': T('another cloud provider', t), 'color': 'green'}],
    'nodes': [
        {'id': 'vm', 'label': 'VMs / containers', 'icon': 'server', 'x': 0.21, 'y': 0.25, 'w': 270, 'at': T('standard virtual machines', t), 'moveTo': {'x': 0.79, 'y': 0.25, 'at': easy, 'dur': 1.4}, 'tags': [{'text': 'portable', 'at': easy + 1.4, 'color': 'green'}]},
        {'id': 'sl', 'label': 'Serverless + triggers', 'sub': 'cloud-specific', 'icon': 'lock', 'x': 0.21, 'y': 0.68, 'w': 290, 'at': T('proprietary serverless', t), 'tags': [{'text': 'locked in', 'at': bigp, 'color': 'red'}]}],
    'notes': [{'text': 'easy move →', 'at': easy + 0.4, 'x': 0.5, 'y': 0.12, 'color': 'green', 'size': 26}, {'text': 'big migration project', 'at': bigp + 0.2, 'x': 0.79, 'y': 0.68, 'color': 'red', 'size': 28}]},
    transition='iris', sfx=sfx(('pop', T('vendor lock-in', t)), ('whoosh', easy), ('lock', bigp)))

t = T('Imagine another provider', t)
custom(t, 'explain', 'Migrate', {'creditsAt': T('startup credits', t), 'moveAt': T('save money', t), 'weeksAt': T('weeks', t), 'monthsAt': T('months', t)},
       transition='slide-up', sfx=sfx(('blip', T('startup credits', t)), ('lock', T('tightly connected', t)), ('riser', T('weeks', t))))

t = T("That's why I prefer", t)
beat(t, 'split', 'title', motion='blur-in', kicker='My rule', title='Keep the core portable.', transition='fade', sfx=sfx(('swell', t + 0.1)))

t = T("Now, don't misunderstand", t)
v.talk(t, 'WHAT I’D PAY SOMEONE TO MANAGE')

t = T('Databases: PostgreSQL', t)
custom(t, 'anim', 'Tiles', {'kicker': 'Worth paying for · 1', 'title': 'Managed databases', 'groups': [
    {'title': 'Databases', 'color': 'amber', 'items': [{'text': 'PostgreSQL', 'icon': 'db', 'at': t + 0.4}, {'text': 'Redis', 'icon': 'bolt', 'at': T('Redis, and even', t)}, {'text': 'Vector databases', 'icon': 'db', 'at': T('vector databases', t)}]},
    {'title': 'What you’d run yourself', 'color': 'red', 'items': [{'text': 'Backups', 'at': T('backups,', t)}, {'text': 'Replication', 'at': T('replication,', t)}, {'text': 'Monitoring', 'at': T('monitoring,', t)}, {'text': 'Recovery', 'at': T('recovery,', t)}, {'text': 'Hardware failures', 'at': T('hardware failures', t)}]}],
    'footer': {'text': 'A managed DB saves you time and trouble.', 'at': T('save you a lot', t)}, 'size': 0.9},
    transition='slide-up', sfx=sfx(('pop', T('backups,', t), 0.6), ('pop', T('replication,', t), 0.6), ('pop', T('monitoring,', t), 0.6), ('pop', T('recovery,', t), 0.6), ('pop', T('hardware failures', t), 0.6)))

t = T('Cron jobs and', t)
cdown = T('cluster goes down', t)
sdown = T('That script goes down', t)
ind = T('independent of the main', t)
custom(t, 'anim', 'Flow', {'kicker': 'Worth paying for · 2', 'title': 'Cron jobs and schedulers', 'top': 160,
    'groups': [{'label': 'Main application cluster', 'x': 0.0, 'y': 0.04, 'w': 0.6, 'h': 0.92, 'at': t + 0.2, 'failAt': cdown}],
    'nodes': [
        {'id': 'a1', 'label': 'App', 'icon': 'server', 'x': 0.14, 'y': 0.28, 'w': 180, 'at': t + 0.4, 'failAt': cdown},
        {'id': 'a2', 'label': 'App', 'icon': 'server', 'x': 0.14, 'y': 0.74, 'w': 180, 'at': t + 0.5, 'failAt': cdown},
        {'id': 'hc', 'label': 'Health-check script', 'icon': 'clock', 'x': 0.42, 'y': 0.5, 'w': 280, 'at': T('the script responsible', t), 'downAt': sdown, 'pulse': True},
        {'id': 'ext', 'label': 'Independent scheduler', 'sub': 'outside the cluster', 'icon': 'clock', 'x': 0.82, 'y': 0.5, 'w': 290, 'at': ind, 'litAt': ind + 0.5, 'pulse': True, 'tags': [{'text': 'still watching', 'at': ind + 1.0, 'color': 'green'}]}],
    'edges': [{'from': 'hc', 'to': 'a1', 'dashed': True}, {'from': 'hc', 'to': 'a2', 'dashed': True}, {'from': 'ext', 'to': 'a1', 'at': ind + 0.4, 'dashed': True, 'color': 'amber'}, {'from': 'ext', 'to': 'a2', 'at': ind + 0.4, 'dashed': True, 'color': 'amber'}],
    'notes': [{'text': 'the monitor dies with the cluster', 'at': sdown + 0.3, 'outAt': ind, 'x': 0.8, 'y': 0.5, 'color': 'red', 'size': 28}]},
    transition='iris', sfx=sfx(('shutter', cdown), ('shutter', sdown), ('blip', ind + 0.5)))

t = T('Edge networking', t)
mal = T('malicious traffic', t)
custom(t, 'explain', 'Flow', {'kicker': 'Worth paying for · 3', 'title': 'Edge networking', 'nodes': [
    {'id': 'bad', 'label': 'Malicious traffic', 'icon': 'bolt', 'color': 'red', 'x': 0.12, 'y': 0.18, 'w': 300, 'at': mal - 1.5},
    {'id': 'u', 'label': 'Real users', 'icon': 'users', 'x': 0.1, 'y': 0.78, 'w': 210, 'at': t + 0.4},
    {'id': 'edge', 'label': 'Global edge network', 'icon': 'globe', 'x': 0.5, 'y': 0.48, 'w': 290, 'at': t + 0.2,
     'tags': [{'text': 'load balancers', 'at': T('load balancers', t), 'color': 'cyan'}, {'text': 'DDoS protection', 'at': T('DDoS protection', t), 'color': 'cyan'}, {'text': 'WAF', 'at': T('Firewalls', t), 'color': 'cyan'}]},
    {'id': 'srv', 'label': 'Your servers', 'icon': 'server', 'x': 0.88, 'y': 0.48, 'w': 220, 'at': t + 0.6}],
    'edges': [{'from': 'bad', 'to': 'edge', 'color': 'red', 'dashed': True}, {'from': 'u', 'to': 'edge'}, {'from': 'edge', 'to': 'srv'}],
    'packets': [{'path': ['bad', 'edge'], 'from': mal - 1.2, 'to': T('These are areas', t), 'every': 0.3, 'hop': 0.8, 'color': 'red'},
                {'path': ['u', 'edge', 'srv'], 'from': t + 0.8, 'to': T('These are areas', t), 'every': 0.7, 'color': 'green'}],
    'notes': [{'text': 'stopped before it reaches you', 'at': mal + 0.8, 'x': 0.5, 'y': 0.0, 'color': 'green', 'size': 26}]},
    transition='slide-up', sfx=sfx(('pop', T('load balancers', t), 0.6), ('pop', T('DDoS protection', t), 0.6), ('pop', T('Firewalls', t), 0.6), ('shutter', mal + 0.8)))

t = T('These are areas', t)
custom(t, 'explain', 'Tiles', {'kicker': 'The rule', 'title': 'Managed where it adds value. Portable at the core.', 'groups': [
    {'title': 'Pay someone to manage', 'color': 'amber', 'items': [{'text': 'Databases', 'icon': 'db', 'at': t + 0.4}, {'text': 'Cron & schedulers', 'icon': 'clock', 'at': t + 0.7}, {'text': 'Edge networking', 'icon': 'globe', 'at': t + 1.0}]},
    {'title': 'Keep in your control', 'color': 'cyan', 'items': [{'text': 'VMs & containers', 'icon': 'server', 'at': T('standard VMs', t)}, {'text': 'More control & flexibility', 'icon': 'gear', 'at': T('more control', t)}, {'text': 'Freedom to switch providers', 'icon': 'cloud', 'at': T('freedom to compare', t)}]}],
    'footer': {'text': 'Don’t tie everything to one provider.', 'at': T('The idea is simple', t)}, 'size': 0.9},
    transition='fade', sfx=sfx(('pop', T('standard VMs', t), 0.6), ('pop', T('more control', t), 0.6), ('pop', T('freedom to compare', t), 0.6), ('blip', T('The idea is simple', t))))

# ───────────── Conclusion ─────────────
t = T('So, the conclusion', t)
v.paper_recap(t, ['First, keep', 'Second, identify', 'Third, upgrade', 'And finally, be careful'])

t = T('Remember, good system', t)
beat(t, 'split', 'title', motion='split-words', kicker='Remember', title='Good design isn’t the most technologies.', transition='fade', sfx=sfx(('swell', t + 0.1)))
t = T("It's about making", t)
beat(t, 'anim', 'title', motion='blur-in', kicker='It’s about', title='The right decisions for the problems you actually have.', transition='iris', sfx=sfx(('blip', t + 0.3)))

t = T('If you enjoyed', t)
custom(t, 'talk', 'Subscribe', {'subAt': T('like and subscribe', t), 'askAt': T('let me know', t), 'byeAt': T('Thank you so much', t),
    'question': 'What’s one infrastructure decision you’d make differently after this video?'}, transition='fade', sfx=sfx(('pop', T('like and subscribe', t)), ('blip', T('like and subscribe', t) + 1.4), ('pop', T('let me know', t))))



# Labels that mean a brand without naming it (tried before beatkit's default keyword list).
v.save(logos=[('another redis', 'redis'), ('primary', 'postgres'), ('standby', 'postgres'), ('databases', 'postgres'),
              ('global edge network', 'cloudflare'), ('edge networking', 'cloudflare'), ('vms', 'docker'), ('go / rust', 'go')])
