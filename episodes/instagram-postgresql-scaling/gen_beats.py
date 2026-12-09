"""How Instagram Scaled to Billions of Users Using PostgreSQL: regular-video beats.
Run from the studio folder:  python episodes/instagram-postgresql-scaling/gen_beats.py
Every time comes from T('exact spoken words', t). Layout mix: talk (Adil full screen) / explain (diagram + corner face) /
anim (full-frame centred title or big diagram). One-line takeaways are centred titles on the full frame (anim).
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'scripts'))
from beatkit import Video, sfx  # noqa: E402

v = Video('instagram-postgresql-scaling', title='How Instagram Scaled to Billions of Users Using PostgreSQL')
T, beat, custom = v.T, v.beat, v.custom

v.paper('Instagram’s Scaling Journey', [
    'One server, too much traffic', 'Too many database connections', 'Too many reads',
    'The photos table grew too large', 'One database wasn’t enough', 'Unique IDs across databases'])

_trs = ['slide-up', 'iris']
_ti = [0]


def X():
    """Alternating explainer transitions (talk beats use fade, so no transition ever repeats 3 times)."""
    _ti[0] += 1
    return _trs[_ti[0] % 2]


def pops(*ts, vol=0.6, name='pop'):
    return [(name, a, vol) for a in ts]


# ───────────── Opening: Adil, then the hook ─────────────
t = 0.0
v.talk(t, transition='cut')  # Adil first, no animation

t = T("Instagram didn't start", t)
early, mach, pgat = T('In its early days', t), T('single machine', t), T('PostgreSQL as its primary', t)
custom(t, 'explain', 'Flow', {'kicker': 'Instagram, early days', 'title': 'Not hundreds of servers. One machine.', 'nodes': [
    {'id': 's1', 'label': 'Server', 'icon': 'server', 'x': 0.1, 'y': 0.2, 'w': 190, 'at': t + 0.2, 'outAt': early},
    {'id': 's2', 'label': 'Server', 'icon': 'server', 'x': 0.4, 'y': 0.2, 'w': 190, 'at': t + 0.5, 'outAt': early + 0.2},
    {'id': 's3', 'label': 'Server', 'icon': 'server', 'x': 0.7, 'y': 0.2, 'w': 190, 'at': t + 0.8, 'outAt': early + 0.4},
    {'id': 'app', 'label': 'Django app', 'icon': 'code', 'x': 0.2, 'y': 0.74, 'w': 230, 'at': early + 0.6},
    {'id': 'pg', 'label': 'PostgreSQL', 'sub': 'primary database', 'icon': 'db', 'x': 0.62, 'y': 0.74, 'w': 270, 'at': pgat}],
    'edges': [{'from': 'app', 'to': 'pg', 'at': pgat + 0.3}],
    'packets': [{'path': ['app', 'pg'], 'from': pgat + 0.8, 'to': T('And as the platform', t), 'every': 0.7}],
    'groups': [{'label': 'One machine', 'x': 0.04, 'y': 0.5, 'w': 0.8, 'h': 0.48, 'at': early + 0.4}],
    'notes': [{'text': 'Hundreds of servers?', 'at': T('hundreds of servers', t), 'outAt': early, 'x': 0.5, 'y': 0.0, 'color': 'red', 'size': 40}]},
    transition='fade', sfx=sfx(*pops(t + 0.2, t + 0.5, t + 0.8, early + 0.6, pgat, vol=0.55), ('whoosh', early, 0.5)))

t = T('And as the platform started growing', t)
custom(t, 'explain', 'Flow', {'kicker': 'The platform started growing', 'title': 'More users, more traffic', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 210, 'at': t},
    {'id': 'm', 'label': 'One machine', 'icon': 'server', 'x': 0.6, 'y': 0.5, 'w': 280, 'at': t + 0.3, 'pulse': True}],
    'edges': [{'from': 'u', 'to': 'm'}],
    'packets': [{'path': ['u', 'm'], 'from': t + 0.6, 'to': t + 3.2, 'every': 0.8}, {'path': ['u', 'm'], 'from': t + 3.2, 'to': T("Their servers couldn't handle", t), 'every': 0.22, 'hop': 0.8}],
    'notes': [{'text': 'One scaling problem after another…', 'at': T('one scaling problem', t), 'x': 0.5, 'y': 0.95, 'color': 'amber', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', t + 0.3, 0.5), ('riser', T("Their servers couldn't handle", t) - 1.4, 0.5)))

t = T("Their servers couldn't handle", t)
a1, a2, a3, a4 = t, T('Database connections became', t), T('Read requests started', t), T('even the biggest', t)
custom(t, 'explain', 'Tiles', {'kicker': 'The problems', 'title': 'Four scaling problems', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'Servers couldn’t handle the traffic', 'icon': 'server', 'at': a1, 'color': 'red'},
    {'text': 'Database connections became a problem', 'icon': 'db', 'at': a2, 'color': 'red'},
    {'text': 'Reads put pressure on the database', 'icon': 'chart', 'at': a3, 'color': 'red'},
    {'text': 'The biggest machine wasn’t enough', 'icon': 'bolt', 'at': a4, 'color': 'red'}]}]},
    transition=X(), sfx=sfx(*[('shutter', a, 0.45) for a in (a1, a2, a3, a4)]))

t = T('But instead of immediately switching', t)
kf = T('Instagram kept finding ways', t)
custom(t, 'anim', 'Tiles', {'kicker': 'Instagram’s choice', 'title': 'Switch databases, or improve PostgreSQL?', 'columns': 1, 'size': 1.3, 'groups': [{'items': [
    {'text': 'Switch to a completely different database', 'icon': 'db', 'at': t + 0.4, 'crossAt': kf},
    {'text': 'Keep improving PostgreSQL', 'icon': 'db', 'at': kf, 'checkAt': kf + 1.0}]}]},
    transition=X(), sfx=sfx(('pop', t + 0.4, 0.6), ('shutter', kf, 0.5), ('pop', kf, 0.6), ('blip', kf + 1.0, 0.6)))

t = T('They went through several stages', t)
v.talk(t)

# ───────────── Introduction ─────────────
t = T('Hey guys', t)
c1, c2 = T('worked with several', t), T('building products', t)
custom(t, 'talk', 'NameCard', {'name': 'Adil', 'role': 'Software Developer', 'chips': [
    {'text': 'Worked with companies worldwide', 'icon': 'globe', 'at': c1},
    {'text': 'Products serving 100,000s of users', 'icon': 'users', 'at': c2}]},
    transition='fade', sfx=sfx(('pop', c1), ('pop', c2)))

t = T('In this video', t)
custom(t, 'explain', 'Tiles', {'kicker': 'In this video', 'title': 'Instagram’s 6 scaling stages', 'columns': 2, 'numbered': True, 'size': 1.05, 'groups': [{'items': [
    {'text': 'One server, too much traffic', 'icon': 'server', 'at': t + 0.9},
    {'text': 'Too many database connections', 'icon': 'queue', 'at': t + 2.2},
    {'text': 'Too many reads', 'icon': 'chart', 'at': t + 3.5},
    {'text': 'The photos table grew too large', 'icon': 'db', 'at': t + 4.8},
    {'text': 'One database wasn’t enough', 'icon': 'lb', 'at': t + 6.1},
    {'text': 'Unique IDs across databases', 'icon': 'code', 'at': t + 7.4}]}]},
    transition=X(), sfx=sfx(*pops(t + 0.9, t + 2.2, t + 3.5, t + 4.8, t + 6.1, t + 7.4)))

# ───────────── Stage 1: the first server couldn't handle the traffic ─────────────
t = T('So here comes the stage', t)
v.paper_chapter(t, 1, 'The First Server Couldn’t Handle the Traffic', "couldn't handle that traffic", 'wipe', head=True)

t = T('kept things pretty simple', t)
v.talk(t, 'STAGE 1 · THE FIRST SERVER')

t = T('They had a Django application', t)
custom(t, 'explain', 'Flow', {'kicker': 'Instagram, version one', 'title': 'Django + PostgreSQL on one machine', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.06, 'y': 0.5, 'w': 190, 'at': t},
    {'id': 'app', 'label': 'Django app', 'icon': 'code', 'x': 0.38, 'y': 0.5, 'w': 240, 'at': t + 0.3},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.76, 'y': 0.5, 'w': 250, 'at': T('PostgreSQL as their database', t)}],
    'edges': [{'from': 'u', 'to': 'app'}, {'from': 'app', 'to': 'pg', 'at': T('PostgreSQL as their database', t)}],
    'packets': [{'path': ['u', 'app', 'pg'], 'from': T('PostgreSQL as their database', t) + 0.5, 'to': T("this wasn't even", t), 'every': 0.7}],
    'groups': [{'label': 'One physical machine', 'x': 0.24, 'y': 0.12, 'w': 0.74, 'h': 0.76, 'at': T('single physical machine', t)}]},
    transition=X(), sfx=sfx(('pop', t, 0.6), ('pop', t + 0.3, 0.6), ('pop', T('PostgreSQL as their database', t), 0.6)))

t = T("this wasn't even", t)
beat(t, 'anim', 'title', motion='mask-up', title='Not a powerful machine', transition=X(), sfx=sfx(('swell', t + 0.2, 0.5)))
t = T('In one of his engineering presentations', t)
beat(t, 'anim', 'quote', motion='blur-in', title='Less powerful than a MacBook Pro', body='Mike Krieger, Instagram co-founder', transition=X(), sfx=sfx(('swell', T('less powerful than', t), 0.6)))

t = T('But that was enough', t)
v.talk(t, 'STAGE 1 · KEEP IT SIMPLE')

t = T('Then came October 2010', t)
v.talk(t, 'OCTOBER 2010 · THE LAUNCH')
t = T('Instagram launched', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='October 2010 · first 24 hours', prefix='~', value=25000, suffix=' signups', label='the day Instagram launched', transition=X(), sfx=sfx(('blip', T('25,000 people', t)), ('swell', t + 0.2, 0.5)))
t = T("That's a massive number", t)
v.talk(t, 'A MASSIVE NUMBER FOR A NEW APP')

t = T('And suddenly, the infrastructure', t)
rf = T('Requests were failing', t)
custom(t, 'explain', 'Flow', {'kicker': 'Launch day', 'title': 'Far more traffic than expected', 'nodes': [
    {'id': 'u', 'label': 'New users', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 230, 'at': t},
    {'id': 'srv', 'label': 'One server', 'icon': 'server', 'x': 0.6, 'y': 0.5, 'w': 280, 'at': t + 0.3, 'failAt': rf}],
    'edges': [{'from': 'u', 'to': 'srv'}],
    'packets': [{'path': ['u', 'srv'], 'from': t + 0.6, 'to': rf + 1, 'every': 0.16, 'hop': 0.7}],
    'notes': [{'text': 'Requests failing · errors everywhere', 'at': rf, 'x': 0.5, 'y': 0.92, 'color': 'red', 'size': 38}]},
    transition=X(), sfx=sfx(('riser', rf - 1.2, 0.5), ('shutter', rf), ('shutter', T('returning errors', t), 0.6)))

t = T('Interestingly, not every problem', t)
fav, osl, mem, cfg = T('Django generating', t), T('operating system limits', t), T('memory usage', t), T('application server configuration', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Not every problem was the database', 'title': 'Surprisingly simple early issues', 'columns': 1, 'size': 1.1, 'groups': [{'items': [
    {'text': 'Not every problem was the database', 'icon': 'db', 'at': t + 0.6, 'color': 'cyan'},
    {'text': 'Django errors for a missing favicon', 'icon': 'bolt', 'at': fav, 'color': 'red'},
    {'text': 'Operating system limits', 'icon': 'gear', 'at': osl, 'color': 'amber'},
    {'text': 'Memory usage', 'icon': 'chart', 'at': mem, 'color': 'amber'},
    {'text': 'Application server configuration', 'icon': 'server', 'at': cfg, 'color': 'amber'}]}]},
    transition=X(), sfx=sfx(('pop', t + 0.6, 0.55), ('shutter', fav, 0.5), *pops(osl, mem, cfg, vol=0.6)))

t = T('This is an important lesson', t)
dbn, codn, osn, cfgn = T('your database', t), T('your application code', t), T('operating system limit', t), T('badly configured server', t)
trf = T('starts receiving more traffic', t)
custom(t, 'anim', 'Tiles', {'kicker': 'An important lesson', 'title': 'The first bottleneck isn’t always where you expect', 'columns': 1, 'size': 1.25, 'groups': [{'items': [
    {'text': 'Your application gets more traffic', 'icon': 'users', 'at': trf, 'color': 'cyan'},
    {'text': 'Your database', 'icon': 'db', 'at': dbn, 'crossAt': dbn + 1.2},
    {'text': 'Your application code', 'icon': 'code', 'at': codn, 'crossAt': codn + 1.2},
    {'text': 'An operating system limit', 'icon': 'gear', 'at': osn, 'checkAt': osn + 0.8},
    {'text': 'A badly configured server', 'icon': 'server', 'at': cfgn, 'checkAt': cfgn + 0.8}]}]},
    transition=X(), sfx=sfx(('swell', t + 0.3, 0.5), ('pop', trf, 0.5), ('pop', dbn, 0.5), ('shutter', dbn + 1.2, 0.45), ('pop', codn, 0.5), ('shutter', codn + 1.2, 0.45), ('pop', osn, 0.6), ('blip', osn + 0.8), ('pop', cfgn, 0.6), ('blip', cfgn + 0.8)))

t = T('Eventually, Instagram moved', t)
cl, cap, flex = T('cloud-based virtual machines', t), T('increase their server capacity', t), T('much more flexibility', t)
custom(t, 'explain', 'Flow', {'kicker': 'Moving to the cloud', 'title': 'From one machine to Amazon EC2', 'nodes': [
    {'id': 'm', 'label': 'Physical machine', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'w': 250, 'at': t, 'greyAt': cl},
    {'id': 'ec2', 'label': 'Amazon EC2', 'sub': 'cloud VMs', 'logo': 'aws', 'x': 0.46, 'y': 0.5, 'w': 270, 'at': T('Amazon EC2', t)},
    {'id': 'v1', 'label': 'VM', 'icon': 'server', 'x': 0.86, 'y': 0.14, 'w': 170, 'at': cap},
    {'id': 'v2', 'label': 'VM', 'icon': 'server', 'x': 0.86, 'y': 0.5, 'w': 170, 'at': cap + 0.4},
    {'id': 'v3', 'label': 'VM', 'icon': 'server', 'x': 0.86, 'y': 0.86, 'w': 170, 'at': cap + 0.8}],
    'edges': [{'from': 'm', 'to': 'ec2', 'at': T('Amazon EC2', t) + 0.3}, {'from': 'ec2', 'to': 'v1', 'at': cap}, {'from': 'ec2', 'to': 'v2', 'at': cap + 0.4}, {'from': 'ec2', 'to': 'v3', 'at': cap + 0.8}],
    'packets': [{'path': ['m', 'ec2'], 'from': T('Amazon EC2', t) + 0.6, 'to': cl, 'every': 0.6}, {'path': ['ec2', 'v2'], 'from': cap + 1.0, 'to': flex, 'every': 0.7}],
    'notes': [{'text': 'More flexibility', 'at': flex, 'x': 0.5, 'y': 0.97, 'color': 'green', 'size': 36}]},
    transition=X(), sfx=sfx(('pop', T('Amazon EC2', t), 0.6), *pops(cap, cap + 0.4, cap + 0.8, vol=0.55), ('blip', flex)))

t = T('But moving to the cloud', t)
v.talk(t, 'THE CLOUD WAS ONLY THE BEGINNING')

# ───────────── Stage 2: too many database connections ─────────────
t = T('So here we come to our stage', t)
v.paper_chapter(t, 2, 'Too Many Database Connections', 'too many database connections', 'zoom-through')

t = T('Instagram needed more application servers', t)
ms = T('more application servers', t)
custom(t, 'explain', 'Flow', {'kicker': 'The application grew', 'title': 'More application servers', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.06, 'y': 0.5, 'w': 180, 'at': t},
    {'id': 'a1', 'label': 'App server 1', 'icon': 'server', 'x': 0.4, 'y': 0.14, 'w': 230, 'at': ms},
    {'id': 'a2', 'label': 'App server 2', 'icon': 'server', 'x': 0.4, 'y': 0.5, 'w': 230, 'at': ms + 0.5},
    {'id': 'a3', 'label': 'App server 3', 'icon': 'server', 'x': 0.4, 'y': 0.86, 'w': 230, 'at': ms + 1.0},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.82, 'y': 0.5, 'w': 240, 'at': t + 0.3}],
    'edges': [{'from': 'u', 'to': 'a1', 'at': ms}, {'from': 'u', 'to': 'a2', 'at': ms + 0.5}, {'from': 'u', 'to': 'a3', 'at': ms + 1.0}, {'from': 'a1', 'to': 'pg', 'at': ms}, {'from': 'a2', 'to': 'pg', 'at': ms + 0.5}, {'from': 'a3', 'to': 'pg', 'at': ms + 1.0}],
    'packets': [{'path': ['u', k, 'pg'], 'from': ms + 0.8 + i * 0.3, 'to': T('And that introduced', t), 'every': 0.9} for i, k in enumerate(['a1', 'a2', 'a3'])],
    'notes': [{'text': 'A new problem…', 'at': T('a new problem', t), 'x': 0.5, 'y': 0.98, 'color': 'red', 'size': 36}]},
    transition=X(), sfx=sfx(('pop', t + 0.3, 0.5), *pops(ms, ms + 0.5, ms + 1.0), ('blip', T('a new problem', t), 0.6)))

t = T('Think about how a typical', t)
rq, qq, rs, sr = T('receives a request', t), T('performs some database queries', t), T('gets the result', t), T('sends a response', t)
custom(t, 'explain', 'Flow', {'kicker': 'A normal backend request', 'title': 'App server ↔ PostgreSQL', 'nodes': [
    {'id': 'u', 'label': 'User', 'icon': 'users', 'x': 0.08, 'y': 0.5, 'w': 190, 'at': t},
    {'id': 'app', 'label': 'App server', 'icon': 'server', 'x': 0.45, 'y': 0.5, 'w': 260, 'at': t + 0.3,
     'tags': [{'text': 'receives request', 'at': rq, 'color': 'cyan'}, {'text': 'runs queries', 'at': qq, 'color': 'cyan'}, {'text': 'sends response', 'at': sr, 'color': 'green'}]},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.83, 'y': 0.5, 'w': 250, 'at': t + 0.6}],
    'edges': [{'from': 'u', 'to': 'app'}, {'from': 'app', 'to': 'pg'}],
    'packets': [{'path': ['u', 'app', 'pg', 'app', 'u'], 'from': rq, 'to': T('Now imagine running multiple', t), 'every': 2.6, 'hop': 0.7}]},
    transition=X(), sfx=sfx(*pops(t, t + 0.3, t + 0.6, vol=0.5), ('blip', rq, 0.5), ('blip', qq, 0.5), ('blip', rs, 0.5), ('blip', sr, 0.5)))

t = T('Now imagine running multiple', t)
cc, gq = T('creates database connections', t), T('grow very quickly', t)
nodes = [{'id': f'a{i}', 'label': f'App server {i}', 'icon': 'server', 'x': 0.12, 'y': 0.08 + (i - 1) * 0.21, 'w': 220, 'at': t + 0.2 + 0.35 * i} for i in range(1, 6)]
nodes.append({'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.78, 'y': 0.5, 'w': 260, 'at': t, 'litAt': gq})
custom(t, 'explain', 'Flow', {'kicker': 'Multiple application servers', 'title': 'Every server opens connections', 'nodes': nodes,
    'edges': [{'from': f'a{i}', 'to': 'pg', 'at': cc + 0.15 * i} for i in range(1, 6)],
    'packets': [{'path': [f'a{i}', 'pg'], 'from': cc + 0.4 + 0.12 * i, 'to': T('Here\'s the problem', t), 'every': 0.5, 'hop': 0.8} for i in range(1, 6)],
    'notes': [{'text': 'Connections add up fast', 'at': gq, 'x': 0.78, 'y': 0.95, 'color': 'amber', 'size': 36}]},
    transition=X(), sfx=sfx(*pops(*[t + 0.2 + 0.35 * i for i in range(1, 6)], vol=0.45), ('whoosh', cc, 0.5), ('blip', gq)))

t = T("Here's the problem", t)
sp, cm = T('separate server process', t), T('consumes memory', t)
custom(t, 'explain', 'Flow', {'kicker': 'PostgreSQL connection model', 'title': 'One process per connection', 'nodes': [
    {'id': 'c1', 'label': 'Client 1', 'icon': 'users', 'x': 0.1, 'y': 0.16, 'w': 200, 'at': t},
    {'id': 'c2', 'label': 'Client 2', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 200, 'at': t + 0.2},
    {'id': 'c3', 'label': 'Client 3', 'icon': 'users', 'x': 0.1, 'y': 0.84, 'w': 200, 'at': t + 0.4},
    {'id': 'p1', 'label': 'Backend process', 'sub': 'PostgreSQL', 'icon': 'db', 'x': 0.62, 'y': 0.16, 'w': 300, 'at': sp, 'tags': [{'text': 'uses memory', 'at': cm, 'color': 'amber'}]},
    {'id': 'p2', 'label': 'Backend process', 'sub': 'PostgreSQL', 'icon': 'db', 'x': 0.62, 'y': 0.5, 'w': 300, 'at': sp + 0.4, 'tags': [{'text': 'uses memory', 'at': cm + 0.2, 'color': 'amber'}]},
    {'id': 'p3', 'label': 'Backend process', 'sub': 'PostgreSQL', 'icon': 'db', 'x': 0.62, 'y': 0.84, 'w': 300, 'at': sp + 0.8, 'tags': [{'text': 'uses memory', 'at': cm + 0.4, 'color': 'amber'}]}],
    'edges': [{'from': 'c1', 'to': 'p1', 'at': sp}, {'from': 'c2', 'to': 'p2', 'at': sp + 0.4}, {'from': 'c3', 'to': 'p3', 'at': sp + 0.8}],
    'packets': [{'path': ['c1', 'p1'], 'from': sp + 0.5, 'to': T('So, imagine you have', t), 'every': 1.0}, {'path': ['c2', 'p2'], 'from': sp + 0.9, 'to': T('So, imagine you have', t), 'every': 1.0}, {'path': ['c3', 'p3'], 'from': sp + 1.3, 'to': T('So, imagine you have', t), 'every': 1.0}]},
    transition=X(), sfx=sfx(*pops(t, t + 0.2, t + 0.4, sp, sp + 0.4, sp + 0.8, vol=0.5), ('blip', cm)))

t = T('So, imagine you have', t)
sud = T('Suddenly', t)
custom(t, 'explain', 'Gauges', {'kicker': '10 application servers', 'title': 'Connections pile up', 'items': [
    {'label': 'Open connections', 'at': t + 0.3, 'to': 0.35, 'redAt': sud},
    {'label': 'Database memory', 'at': t + 0.5, 'to': 0.3, 'redAt': sud + 0.2},
    {'label': 'Management overhead', 'at': t + 0.7, 'to': 0.28, 'redAt': sud + 0.4}],
    'footer': {'text': 'Hundreds or even thousands of connections', 'at': T('hundreds or even thousands', t)}},
    transition=X(), sfx=sfx(('riser', sud - 0.4, 0.5), ('shutter', sud + 1.4, 0.5)))

t = T('Most of those connections', t)
v.talk(t, 'MOST CONNECTIONS JUST SIT IDLE')

t = T('So, what can you do', t)
pooler, popular, conn, mid, pool_s = T('connection pooler', t), T('One popular solution', t), T('Your application servers connect', t), T('middle layer', t), T('smaller pool of actual', t)
nodes = [{'id': f'a{i}', 'label': f'App server {i}', 'icon': 'server', 'x': 0.1, 'y': 0.14 + (i - 1) * 0.36, 'w': 230, 'at': t} for i in range(1, 4)]
nodes += [{'id': 'pool', 'label': 'PgBouncer', 'sub': 'connection pooler', 'icon': 'queue', 'x': 0.5, 'y': 0.5, 'w': 290, 'at': pooler, 'tags': [{'text': 'middle layer', 'at': mid, 'color': 'cyan'}, {'text': 'small pool', 'at': pool_s, 'color': 'green'}]},
          {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.9, 'y': 0.5, 'w': 240, 'at': t}]
custom(t, 'explain', 'Flow', {'kicker': 'The fix', 'title': 'Add a connection pooler', 'nodes': nodes,
    'edges': [{'from': f'a{i}', 'to': 'pg', 'dashed': True, 'outAt': popular} for i in range(1, 4)] + [{'from': f'a{i}', 'to': 'pool', 'at': conn + 0.1 * i} for i in range(1, 4)] + [{'from': 'pool', 'to': 'pg', 'at': conn + 0.5, 'label': 'few connections'}],
    'packets': [{'path': [f'a{i}', 'pg'], 'from': t + 0.4 + 0.2 * i, 'to': popular, 'every': 0.7} for i in range(1, 4)] +
               [{'path': [f'a{i}', 'pool', 'pg'], 'from': conn + 0.9 + 0.2 * i, 'to': T('When an application needs', t), 'every': 0.6, 'color': 'green'} for i in range(1, 4)]},
    transition=X(), sfx=sfx(*pops(*[t] , vol=0.4), ('pop', pooler, 0.7), ('blip', pool_s, 0.6)))

t = T('When an application needs', t)
reuse = T('can be reused', t)
custom(t, 'explain', 'Flow', {'kicker': 'How pooling works', 'title': 'Connections get reused', 'nodes': [
    {'id': 'q1', 'label': 'Request A', 'icon': 'code', 'x': 0.08, 'y': 0.22, 'w': 190, 'at': t},
    {'id': 'q2', 'label': 'Request B', 'icon': 'code', 'x': 0.08, 'y': 0.78, 'w': 190, 'at': reuse - 0.5},
    {'id': 'pool', 'label': 'PgBouncer', 'icon': 'queue', 'x': 0.4, 'y': 0.5, 'w': 250, 'at': t + 0.2},
    {'id': 'c', 'label': 'Pooled connection', 'icon': 'bolt', 'x': 0.72, 'y': 0.5, 'w': 270, 'at': t + 0.5, 'tags': [{'text': 'reused ✓', 'at': reuse, 'color': 'green'}]},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.94, 'y': 0.5, 'w': 200, 'at': t + 0.8}],
    'edges': [{'from': 'q1', 'to': 'pool'}, {'from': 'q2', 'to': 'pool', 'at': reuse - 0.5}, {'from': 'pool', 'to': 'c'}, {'from': 'c', 'to': 'pg'}],
    'packets': [{'path': ['q1', 'pool', 'c', 'pg'], 'from': t + 1.0, 'to': reuse, 'every': 0.8}, {'path': ['q2', 'pool', 'c', 'pg'], 'from': reuse, 'to': T('So, instead of opening', t), 'every': 0.8, 'color': 'green'}],
    'notes': [{'text': 'Finished → free for the next request', 'at': reuse, 'x': 0.5, 'y': 0.05, 'color': 'green', 'size': 30}]},
    transition=X(), sfx=sfx(*pops(t, t + 0.2, t + 0.5, vol=0.5), ('blip', reuse)))

t = T('So, instead of opening', t)
mlr, ctrl, cpool = T('much larger number', t), T('controlled pool', t), T('This is called connection pooling', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Connection pooling', 'title': 'Thousands of requests, few connections', 'columns': 1, 'size': 1.05, 'groups': [
    {'title': 'Without a pooler', 'color': 'red', 'items': [{'text': 'Thousands of real PostgreSQL connections', 'icon': 'db', 'at': t + 0.3, 'crossAt': ctrl}]},
    {'title': 'With PgBouncer', 'color': 'green', 'items': [{'text': 'Many more requests handled', 'icon': 'bolt', 'at': mlr, 'checkAt': mlr + 0.7}, {'text': 'Through a small controlled pool', 'icon': 'queue', 'at': ctrl, 'checkAt': ctrl + 0.7}]}],
    'footer': {'text': 'This is called connection pooling.', 'at': cpool}},
    transition=X(), sfx=sfx(('pop', t + 0.3, 0.6), ('shutter', ctrl, 0.45), ('blip', mlr + 0.7), ('blip', ctrl + 0.7), ('pop', cpool, 0.6)))

t = T('The important thing here', t)
beat(t, 'anim', 'title', motion='blur-in', kicker='The takeaway', title='More servers shouldn’t mean unlimited connections', transition=X(), sfx=sfx(('swell', t + 0.2)))

t = T("doesn't mean you should keep", t)
v.talk(t, 'MANAGE HOW SERVERS TALK TO THE DATABASE')

# ───────────── Stage 3: too many reads ─────────────
t = T('Now comes the Stage', t)
v.paper_chapter(t, 3, 'Too Many Reads Slow Down the Database', 'too many reads', 'wipe')

t = T("So let's move to another problem", t)
v.talk(t, 'STAGE 3 · TOO MANY READS')

t = T('Think about how Instagram works', t)
custom(t, 'explain', 'Tiles', {'kicker': 'A normal Instagram session', 'title': 'Almost everything is a read', 'columns': 1, 'size': 1.1, 'groups': [{'items': [
    {'text': 'Open the app', 'icon': 'globe', 'at': T('You open the application', t)},
    {'text': 'Refresh your feed', 'icon': 'chart', 'at': T('refresh your feed', t)},
    {'text': 'Scroll through photos', 'icon': 'cloud', 'at': T('scroll through photos', t)},
    {'text': 'Open someone’s profile', 'icon': 'users', 'at': T("open someone's profile", t)},
    {'text': 'Check their posts', 'icon': 'box', 'at': T('check their posts', t)}]}],
    'footer': {'text': 'Most of these operations read data.', 'at': T('Most of these operations', t)}},
    transition=X(), sfx=sfx(*pops(T('You open the application', t), T('refresh your feed', t), T('scroll through photos', t), T("open someone's profile", t), T('check their posts', t), vol=0.55), ('blip', T('Most of these operations', t))))

t = T('And this is where things get interesting', t)
rmf = T('reads can be much more frequent', t)
custom(t, 'explain', 'Tiles', {'kicker': 'For a social media platform', 'title': 'Reads far outnumber writes', 'columns': 1, 'groups': [{'items': [
    {'text': 'Writes: a few new uploads', 'icon': 'cloud', 'at': t + 0.6, 'color': 'cyan'},
    {'text': 'Reads: far more views', 'icon': 'users', 'at': rmf, 'color': 'amber', 'litAt': rmf + 0.8}]}]},
    transition=X(), sfx=sfx(('pop', t + 0.6, 0.55), ('pop', rmf, 0.6), ('blip', rmf + 0.8)))

t = T('One user might upload', t)
many = T('thousands of other users', t)
custom(t, 'explain', 'Flow', {'kicker': 'Reads vs writes', 'title': 'One upload, thousands of views', 'nodes': [
    {'id': 'up', 'label': 'One user', 'sub': 'uploads a photo', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 240, 'at': t},
    {'id': 'ph', 'label': 'Photo', 'icon': 'cloud', 'x': 0.45, 'y': 0.5, 'w': 210, 'at': T('upload a photo', t) + 0.3},
    {'id': 'v1', 'label': 'Viewer', 'icon': 'users', 'x': 0.85, 'y': 0.12, 'w': 180, 'at': many},
    {'id': 'v2', 'label': 'Viewer', 'icon': 'users', 'x': 0.85, 'y': 0.5, 'w': 180, 'at': many + 0.3},
    {'id': 'v3', 'label': 'Viewer', 'icon': 'users', 'x': 0.85, 'y': 0.88, 'w': 180, 'at': many + 0.6}],
    'edges': [{'from': 'up', 'to': 'ph', 'at': T('upload a photo', t) + 0.3}, {'from': 'ph', 'to': 'v1', 'at': many}, {'from': 'ph', 'to': 'v2', 'at': many + 0.3}, {'from': 'ph', 'to': 'v3', 'at': many + 0.6}],
    'packets': [{'path': ['up', 'ph'], 'from': T('upload a photo', t) + 0.6, 'to': many, 'every': 1.8, 'color': 'amber'}] + [{'path': ['ph', k], 'from': many + 0.9 + i * 0.1, 'to': T('So, even if your application', t), 'every': 0.35, 'color': 'cyan'} for i, k in enumerate(['v1', 'v2', 'v3'])],
    'notes': [{'text': '1 write  →  thousands of reads', 'at': many + 1.4, 'x': 0.5, 'y': 0.98, 'color': 'amber', 'size': 36}]},
    transition=X(), sfx=sfx(('pop', t + 0.2, 0.6), *pops(many, many + 0.3, many + 0.6, vol=0.5), ('blip', many + 1.4)))

t = T('So, even if your application', t)
init, both, cons = T('Initially, all these operations', t), T('both reads and writes', t), T('read operations start consuming', t)
custom(t, 'explain', 'Flow', {'kicker': 'One database for everything', 'title': 'The primary takes every read', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 220, 'at': t},
    {'id': 'pg', 'label': 'Primary PostgreSQL', 'icon': 'db', 'x': 0.65, 'y': 0.5, 'w': 330, 'at': t + 0.3, 'pulse': True, 'litAt': cons,
     'tags': [{'text': 'writes', 'at': both, 'color': 'cyan'}, {'text': 'reads', 'at': both + 0.4, 'color': 'amber'}]}],
    'edges': [{'from': 'u', 'to': 'pg'}],
    'packets': [{'path': ['u', 'pg'], 'from': t + 0.6, 'to': init, 'every': 0.5}, {'path': ['u', 'pg'], 'from': init, 'to': T("Now, here's one way", t), 'every': 0.14, 'hop': 0.7}],
    'notes': [{'text': 'Read load keeps growing', 'at': cons, 'x': 0.65, 'y': 0.95, 'color': 'red', 'size': 36}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', t + 0.3, 0.5), ('riser', cons - 1.2, 0.5), ('shutter', cons + 0.6, 0.5)))

t = T("Now, here's one way", t)
rr, cp = T('read replicas', t), T('maintains a copy', t)
custom(t, 'explain', 'Flow', {'kicker': 'Read replicas', 'title': 'Copies of the primary database', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'w': 240, 'at': t},
    {'id': 'pri', 'label': 'Primary database', 'sub': 'writes', 'icon': 'db', 'x': 0.66, 'y': 0.16, 'w': 320, 'at': t + 0.2},
    {'id': 'r1', 'label': 'Read replica 1', 'icon': 'db', 'x': 0.66, 'y': 0.52, 'w': 300, 'at': rr},
    {'id': 'r2', 'label': 'Read replica 2', 'icon': 'db', 'x': 0.66, 'y': 0.88, 'w': 300, 'at': rr + 0.4}],
    'edges': [{'from': 'app', 'to': 'pri'}, {'from': 'pri', 'to': 'r1', 'dashed': True, 'label': 'copy', 'at': cp}, {'from': 'pri', 'to': 'r2', 'dashed': True, 'label': 'copy', 'at': cp + 0.3}],
    'packets': [{'path': ['app', 'pri'], 'from': t + 0.5, 'to': T('Your application can then send', t), 'every': 0.5, 'color': 'amber'}, {'path': ['pri', 'r1'], 'from': cp + 0.6, 'to': T('Your application can then send', t), 'every': 0.9, 'color': 'green'}, {'path': ['pri', 'r2'], 'from': cp + 0.9, 'to': T('Your application can then send', t), 'every': 0.9, 'color': 'green'}]},
    transition=X(), sfx=sfx(*pops(t, t + 0.2, rr, rr + 0.4, vol=0.55), ('whoosh', cp, 0.5)))

t = T('Your application can then send', t)
wr, rd, dist = T('the write goes to the primary', t), T('that read can be handled by a replica', t), T('distributes the read workload', t)
custom(t, 'explain', 'Flow', {'kicker': 'Splitting the traffic', 'title': 'Writes → primary. Reads → replicas.', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'w': 240, 'at': t},
    {'id': 'pri', 'label': 'Primary database', 'icon': 'db', 'x': 0.66, 'y': 0.16, 'w': 320, 'at': t, 'tags': [{'text': 'writes', 'at': wr, 'color': 'amber'}]},
    {'id': 'r1', 'label': 'Read replica 1', 'icon': 'db', 'x': 0.66, 'y': 0.52, 'w': 300, 'at': t, 'tags': [{'text': 'reads', 'at': rd, 'color': 'green'}]},
    {'id': 'r2', 'label': 'Read replica 2', 'icon': 'db', 'x': 0.66, 'y': 0.88, 'w': 300, 'at': t}],
    'edges': [{'from': 'app', 'to': 'pri', 'at': wr - 0.3}, {'from': 'app', 'to': 'r1', 'at': t + 0.3}, {'from': 'app', 'to': 'r2', 'at': t + 0.5}, {'from': 'pri', 'to': 'r1', 'dashed': True}, {'from': 'pri', 'to': 'r2', 'dashed': True}],
    'packets': [{'path': ['app', 'r1'], 'from': t + 0.6, 'to': T("Of course, replicas aren't always", t), 'every': 0.5, 'color': 'green'}, {'path': ['app', 'r2'], 'from': t + 0.9, 'to': T("Of course, replicas aren't always", t), 'every': 0.5, 'color': 'green'}, {'path': ['app', 'pri'], 'from': wr, 'to': T("Of course, replicas aren't always", t), 'every': 1.6, 'color': 'amber'}],
    'notes': [{'text': 'The read load is spread out', 'at': dist, 'x': 0.4, 'y': 1.0, 'color': 'green', 'size': 32}]},
    transition=X(), sfx=sfx(('blip', wr, 0.6), ('blip', rd, 0.6), ('whoosh', dist, 0.5)))

t = T("Of course, replicas aren't always", t)
dl, wrt, good = T('small replication delay', t), T('immediately after a write', t), T('works extremely well', t)
custom(t, 'explain', 'Flow', {'kicker': 'The trade-off', 'title': 'Replicas can lag a little', 'nodes': [
    {'id': 'pri', 'label': 'Primary', 'sub': 'just written', 'icon': 'db', 'x': 0.14, 'y': 0.5, 'w': 260, 'at': t},
    {'id': 'rep', 'label': 'Read replica', 'sub': 'catching up…', 'icon': 'db', 'x': 0.7, 'y': 0.5, 'w': 290, 'at': t + 0.3, 'tags': [{'text': 'small delay', 'at': dl, 'color': 'amber'}]}],
    'edges': [{'from': 'pri', 'to': 'rep', 'dashed': True, 'label': 'replication'}],
    'packets': [{'path': ['pri', 'rep'], 'from': t + 0.8, 'to': good, 'every': 1.5, 'hop': 1.3, 'color': 'amber'}],
    'notes': [{'text': 'Reading right after a write? Mind the delay.', 'at': wrt, 'outAt': good, 'x': 0.42, 'y': 0.95, 'color': 'amber', 'size': 32},
              {'text': 'Great for read-heavy workloads ✓', 'at': good, 'x': 0.42, 'y': 0.95, 'color': 'green', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', t + 0.3, 0.5), ('blip', dl, 0.6), ('blip', good, 0.7)))

t = T('Instagram also made use of caching', t)
v.talk(t, 'CACHING · MEMCACHED')

t = T("Here's the idea", t)
same = T('same popular photo', t)
custom(t, 'explain', 'Flow', {'kicker': 'Without caching', 'title': 'The same query, again and again', 'nodes': [
    {'id': 'u', 'label': 'Thousands of users', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 290, 'at': t, 'tags': [{'text': 'same popular photo', 'at': same, 'color': 'cyan'}]},
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.5, 'y': 0.5, 'w': 240, 'at': t + 0.3},
    {'id': 'db', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.86, 'y': 0.5, 'w': 240, 'at': t + 0.6, 'pulse': True}],
    'edges': [{'from': 'u', 'to': 'app'}, {'from': 'app', 'to': 'db'}],
    'packets': [{'path': ['u', 'app', 'db'], 'from': t + 1, 'to': T('But do you really need', t), 'every': 0.22, 'hop': 0.7}],
    'notes': [{'text': 'Same query, over and over', 'at': T('over and over again', t), 'x': 0.5, 'y': 0.95, 'color': 'red', 'size': 38}]},
    transition=X(), sfx=sfx(*pops(t, t + 0.3, t + 0.6, vol=0.5), ('shutter', T('over and over again', t), 0.5)))

t = T('But do you really need', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='Ask yourself', title='Why ask the database every single time?', transition=X(), sfx=sfx(('swell', t + 0.2)))

t = T('Probably not', t)
cache_t, chk, hit, miss, red = T('store frequently accessed', t), T('first checks the cache', t), T('returns the cached result', t), T("If it's not available", t), T('This reduces repeated', t)
custom(t, 'explain', 'Flow', {'kicker': 'Caching', 'title': 'Check the cache first', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'w': 250, 'at': t},
    {'id': 'cache', 'label': 'Memcached', 'sub': 'in memory', 'icon': 'cache', 'x': 0.6, 'y': 0.16, 'w': 280, 'at': cache_t, 'tags': [{'text': 'cache hit', 'at': hit, 'color': 'green'}]},
    {'id': 'db', 'label': 'PostgreSQL', 'icon': 'db', 'x': 0.6, 'y': 0.84, 'w': 260, 'at': t + 0.3, 'tags': [{'text': 'cache miss', 'at': miss, 'color': 'amber'}]}],
    'edges': [{'from': 'app', 'to': 'cache', 'at': cache_t + 0.3}, {'from': 'app', 'to': 'db', 'at': t + 0.3}],
    'packets': [{'path': ['app', 'cache'], 'from': chk, 'to': hit, 'every': 0.8}, {'path': ['cache', 'app'], 'from': hit, 'to': miss, 'every': 0.8, 'color': 'green'},
                {'path': ['app', 'db', 'app', 'cache'], 'from': miss, 'to': red, 'every': 2.4, 'hop': 0.7, 'color': 'amber'}],
    'notes': [{'text': 'Fewer repeated queries · faster responses', 'at': red, 'x': 0.5, 'y': 0.99, 'color': 'green', 'size': 32}]},
    transition=X(), sfx=sfx(('pop', cache_t, 0.7), ('blip', hit, 0.6), ('pop', miss, 0.6), ('blip', red, 0.6)))

t = T('So now Instagram had multiple ways', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Handling database reads', 'title': 'Two tools for reads', 'columns': 1, 'size': 1.2, 'groups': [{'items': [
    {'text': 'Read replicas', 'sub': 'distribute the database queries', 'icon': 'db', 'at': T('Read replicas to distribute', t)},
    {'text': 'Caching', 'sub': 'avoid repeating queries', 'icon': 'cache', 'at': T('and also caching', t)}]}]},
    transition=X(), sfx=sfx(('pop', T('Read replicas to distribute', t), 0.7), ('pop', T('and also caching', t), 0.7)))

t = T('But there was still a problem', t)
hr, hc, strug = T('help with reads', t), T('helps reduce reads', t), T('starts struggling', t)
custom(t, 'explain', 'Flow', {'kicker': 'But there was still a problem', 'title': 'What about the primary?', 'nodes': [
    {'id': 'rep', 'label': 'Read replicas', 'icon': 'db', 'x': 0.14, 'y': 0.2, 'w': 280, 'at': t, 'healAt': hr + 0.5},
    {'id': 'cache', 'label': 'Caching', 'icon': 'cache', 'x': 0.14, 'y': 0.8, 'w': 240, 'at': t, 'healAt': hc + 0.5},
    {'id': 'pri', 'label': 'Primary database', 'icon': 'db', 'x': 0.7, 'y': 0.5, 'w': 330, 'at': t, 'failAt': strug,
     'tags': [{'text': 'writes', 'at': T('struggling with writes', t), 'color': 'red'}, {'text': 'stored data', 'at': T('total amount of stored data', t), 'color': 'red'}]}],
    'edges': [{'from': 'rep', 'to': 'pri', 'dashed': True}, {'from': 'cache', 'to': 'pri', 'dashed': True}],
    'notes': [{'text': 'Next: stage 4', 'at': T("That's where the next stage", t), 'x': 0.7, 'y': 0.95, 'color': 'amber', 'size': 34}]},
    transition=X(), sfx=sfx(('blip', hr + 0.5, 0.6), ('blip', hc + 0.5, 0.6), ('shutter', strug, 0.7), ('swell', T("That's where the next stage", t), 0.5)))

# ───────────── Stage 4: the photos table became too large ─────────────
t = T('And our stage', t)
v.paper_chapter(t, 4, 'The Photos Table Became Too Large', 'became too large', 'zoom-through')

t = T('The amount of data it was storing', t)
v.talk(t, 'STAGE 4 · THE PHOTOS TABLE')

t = T("Now, here's something important", t)
actual, ids_, own, cap_, meta, grow = T('actual image files', t), T('their IDs', t), T('ownership', t), T('captions', t), T('other metadata', t), T('metadata table kept growing', t)
custom(t, 'explain', 'Flow', {'kicker': 'What PostgreSQL stores', 'title': 'Photo metadata, not the images', 'nodes': [
    {'id': 'pg', 'label': 'PostgreSQL', 'sub': 'photos table', 'icon': 'db', 'x': 0.16, 'y': 0.5, 'w': 270, 'at': t, 'litAt': grow,
     'tags': [{'text': 'IDs', 'at': ids_, 'color': 'cyan'}, {'text': 'ownership', 'at': own, 'color': 'cyan'}, {'text': 'captions', 'at': cap_, 'color': 'cyan'}, {'text': 'metadata', 'at': meta, 'color': 'cyan'}]},
    {'id': 'files', 'label': 'Original image files', 'sub': 'handled separately', 'icon': 'cloud', 'x': 0.74, 'y': 0.5, 'w': 330, 'at': actual}],
    'edges': [{'from': 'pg', 'to': 'files', 'dashed': True, 'at': actual + 0.4, 'label': 'not stored here'}],
    'notes': [{'text': 'The metadata table keeps growing', 'at': grow, 'x': 0.16, 'y': 0.97, 'color': 'amber', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', actual, 0.6), *pops(ids_, own, cap_, meta, vol=0.45), ('blip', grow, 0.6)))

t = T('Eventually, Instagram decided', t)
beat(t, 'anim', 'title', motion='split-words', kicker='Eventually, Instagram decided to', title='Separate the photo data from everything else', transition=X(), sfx=sfx(('swell', t + 0.2)))
t = T('This approach is called', t)
beat(t, 'anim', 'title', motion='blur-in', kicker='This approach is called', title='Vertical partitioning', transition='fade', sfx=sfx(('pop', t + 0.4, 0.7)))

t = T('Imagine your original database', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Everything in one database', 'title': 'One database, many tables', 'columns': 2, 'size': 1.1, 'groups': [{'items': [
    {'text': 'Users', 'icon': 'users', 'at': T('users,', t)},
    {'text': 'Comments', 'icon': 'code', 'at': T('comments,', t)},
    {'text': 'Likes', 'icon': 'bolt', 'at': T('likes,', t)},
    {'text': 'Photos', 'icon': 'cloud', 'at': T('photos and other', t), 'litAt': T('growing much faster', t)},
    {'text': 'Other app data', 'icon': 'box', 'at': T('other application data', t)}]}],
    'footer': {'text': 'The photo tables grow fastest.', 'at': T('growing much faster', t)}},
    transition=X(), sfx=sfx(*pops(T('users,', t), T('comments,', t), T('likes,', t), T('photos and other', t), T('other application data', t), vol=0.55), ('blip', T('growing much faster', t))))

t = T('Instead of keeping all these tables', t)
sepdb, mainh, photoh = T('to a separate database', t), T('Your main database handles', t), T('separate database handles', t)
custom(t, 'explain', 'Flow', {'kicker': 'Vertical partitioning', 'title': 'Move the photo tables out', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'w': 240, 'at': t},
    {'id': 'main', 'label': 'Main database', 'icon': 'db', 'x': 0.68, 'y': 0.2, 'w': 330, 'at': t, 'tags': [{'text': 'users & other data', 'at': mainh, 'color': 'cyan'}]},
    {'id': 'photo', 'label': 'Photo database', 'icon': 'db', 'x': 0.68, 'y': 0.8, 'w': 330, 'at': sepdb, 'tags': [{'text': 'photo-related data', 'at': photoh, 'color': 'amber'}]}],
    'edges': [{'from': 'app', 'to': 'main'}, {'from': 'app', 'to': 'photo', 'at': sepdb + 0.3}],
    'packets': [{'path': ['app', 'main'], 'from': t + 0.5, 'to': T("Instagram used Django's database routing", t), 'every': 0.8, 'color': 'cyan'}, {'path': ['app', 'photo'], 'from': sepdb + 0.8, 'to': T("Instagram used Django's database routing", t), 'every': 0.8, 'color': 'amber'}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', sepdb, 0.7), ('whoosh', sepdb + 0.2, 0.5), ('blip', mainh, 0.5), ('blip', photoh, 0.5)))

t = T("Instagram used Django's database routing", t)
rp, ru, ind = T('routes the query', t), T('goes to the main database', t), T('scale independently', t)
custom(t, 'explain', 'Flow', {'kicker': 'Django database routing', 'title': 'The router picks the database', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.08, 'y': 0.5, 'w': 230, 'at': t},
    {'id': 'router', 'label': 'Django DB router', 'icon': 'code', 'x': 0.4, 'y': 0.5, 'w': 300, 'at': t + 0.3, 'pulse': True},
    {'id': 'main', 'label': 'Main database', 'icon': 'db', 'x': 0.86, 'y': 0.2, 'w': 280, 'at': t},
    {'id': 'photo', 'label': 'Photo database', 'icon': 'db', 'x': 0.86, 'y': 0.8, 'w': 280, 'at': t}],
    'edges': [{'from': 'app', 'to': 'router'}, {'from': 'router', 'to': 'main'}, {'from': 'router', 'to': 'photo'}],
    'packets': [{'path': ['app', 'router', 'photo'], 'from': rp - 0.6, 'to': ru, 'every': 0.9, 'color': 'amber'}, {'path': ['app', 'router', 'main'], 'from': ru - 0.3, 'to': ind, 'every': 0.9, 'color': 'cyan'}],
    'notes': [{'text': 'Each part scales on its own', 'at': ind, 'x': 0.5, 'y': 0.98, 'color': 'green', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t + 0.3, 0.6), ('blip', rp, 0.5), ('blip', ru, 0.5), ('blip', ind, 0.6)))

t = T("But this solution didn't last forever", t)
v.talk(t, 'THE PHOTO DATABASE KEPT GROWING')

t = T('the photo database eventually grew', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='Mike Krieger · 2012 presentation', prefix='>', value=60, suffix=' GB', label='the photo database', transition='fade', sfx=sfx(('blip', T('60 GB', t)), ('swell', t + 0.2, 0.5)))

t = T("And here's where they hit", t)
gc, big = T('getting close', t), T('68 GB of RAM', t)
custom(t, 'explain', 'Gauges', {'kicker': 'An interesting limitation', 'title': 'Almost no headroom left', 'items': [
    {'label': 'Photo database', 'value': '60+ GB', 'at': t + 0.3, 'to': 0.5, 'redAt': T('Think about that', t)},
    {'label': 'Largest EC2 machine (RAM)', 'value': '68 GB', 'at': big, 'to': 0.97}],
    'footer': {'text': 'Close to the biggest machine they could get.', 'at': gc}},
    transition=X(), sfx=sfx(('blip', big, 0.6), ('riser', T('Think about that', t) - 0.5, 0.5), ('shutter', gc + 0.8, 0.5)))

t = T("They couldn't simply keep upgrading", t)
beat(t, 'anim', 'title', motion='mask-up', kicker='At some point', title='One machine is no longer enough', transition=X(), sfx=sfx(('shutter', T('no longer enough', t), 0.6), ('swell', t + 0.2, 0.5)))

# ───────────── Stage 5: sharding ─────────────
t = T('Now here comes the Stage', t)
v.paper_chapter(t, 5, 'One Database Wasn’t Enough: Sharding', "One database wasn't enough", 'wipe')

t = T('Now comes one of the most important', t)
beat(t, 'anim', 'title', motion='blur-in', kicker='The most important part of the journey', title='Distribute the data across multiple servers', transition=X(), sfx=sfx(('swell', t + 0.3)))
t = T('This technique is called', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='This technique is called', title='Database sharding', transition='fade', sfx=sfx(('pop', t + 0.5, 0.7)))

t = T('Imagine you have a database containing', t)
grp = T('smaller groups', t)
custom(t, 'explain', 'Flow', {'kicker': 'Sharding', 'title': 'Split the data across machines', 'nodes': [
    {'id': 'big', 'label': 'All photos', 'sub': 'millions of users', 'icon': 'db', 'x': 0.12, 'y': 0.5, 'w': 290, 'at': t},
    {'id': 'm1', 'label': 'Machine 1', 'icon': 'server', 'x': 0.7, 'y': 0.14, 'w': 260, 'at': grp, 'tags': [{'text': 'a smaller group', 'at': grp + 0.6, 'color': 'cyan'}]},
    {'id': 'm2', 'label': 'Machine 2', 'icon': 'server', 'x': 0.7, 'y': 0.5, 'w': 260, 'at': grp + 0.4, 'tags': [{'text': 'a smaller group', 'at': grp + 1.0, 'color': 'cyan'}]},
    {'id': 'm3', 'label': 'Machine 3', 'icon': 'server', 'x': 0.7, 'y': 0.86, 'w': 260, 'at': grp + 0.8, 'tags': [{'text': 'a smaller group', 'at': grp + 1.4, 'color': 'cyan'}]}],
    'edges': [{'from': 'big', 'to': 'm1', 'at': grp}, {'from': 'big', 'to': 'm2', 'at': grp + 0.4}, {'from': 'big', 'to': 'm3', 'at': grp + 0.8}],
    'packets': [{'path': ['big', k], 'from': grp + 1.2 + i * 0.25, 'to': T('For example, you could divide users', t), 'every': 1.0} for i, k in enumerate(['m1', 'm2', 'm3'])]},
    transition=X(), sfx=sfx(('pop', t, 0.5), *pops(grp, grp + 0.4, grp + 0.8, vol=0.6), ('whoosh', grp, 0.5)))

t = T('For example, you could divide users', t)
cert, oth, part = T('Users with certain IDs', t), T('while other users go', t), T('only a portion', t)
custom(t, 'explain', 'Flow', {'kicker': 'Divide users by ID', 'title': 'Each database holds a portion', 'nodes': [
    {'id': 'u', 'label': 'User ID', 'icon': 'users', 'x': 0.1, 'y': 0.5, 'w': 220, 'at': t},
    {'id': 'd1', 'label': 'Database 1', 'icon': 'db', 'x': 0.68, 'y': 0.2, 'w': 290, 'at': cert, 'tags': [{'text': 'some user IDs', 'at': cert + 0.4, 'color': 'amber'}]},
    {'id': 'd2', 'label': 'Database 2', 'icon': 'db', 'x': 0.68, 'y': 0.8, 'w': 290, 'at': oth, 'tags': [{'text': 'other user IDs', 'at': oth + 0.4, 'color': 'cyan'}]}],
    'edges': [{'from': 'u', 'to': 'd1', 'at': cert}, {'from': 'u', 'to': 'd2', 'at': oth}],
    'packets': [{'path': ['u', 'd1'], 'from': cert + 0.6, 'to': T("But there's a problem with this approach", t), 'every': 0.8, 'color': 'amber'}, {'path': ['u', 'd2'], 'from': oth + 0.6, 'to': T("But there's a problem with this approach", t), 'every': 0.8, 'color': 'cyan'}],
    'notes': [{'text': 'Only a portion of the data each', 'at': part, 'x': 0.5, 'y': 0.97, 'color': 'green', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', cert, 0.7), ('pop', oth, 0.7), ('blip', part, 0.6)))

t = T("But there's a problem with this approach", t)
ros, addn, wh = T('running out of storage', t), T('add another database server', t), T('What happens now', t)
custom(t, 'explain', 'Flow', {'kicker': 'A few months later', 'title': 'One database is running out of room', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.08, 'y': 0.5, 'w': 190, 'at': t},
    {'id': 'd1', 'label': 'Database 1', 'icon': 'db', 'x': 0.45, 'y': 0.2, 'w': 280, 'at': t + 0.3},
    {'id': 'd2', 'label': 'Database 2', 'icon': 'db', 'x': 0.45, 'y': 0.8, 'w': 280, 'at': t + 0.6, 'litAt': ros, 'tags': [{'text': 'out of storage / memory', 'at': ros, 'color': 'red'}]},
    {'id': 'd3', 'label': 'Database 3', 'sub': 'new server', 'icon': 'db', 'x': 0.88, 'y': 0.5, 'w': 260, 'at': addn}],
    'edges': [{'from': 'u', 'to': 'd1'}, {'from': 'u', 'to': 'd2'}, {'from': 'u', 'to': 'd3', 'dashed': True, 'at': addn + 0.3}],
    'packets': [{'path': ['u', 'd1'], 'from': t + 0.9, 'to': wh, 'every': 0.8}, {'path': ['u', 'd2'], 'from': t + 1.1, 'to': wh, 'every': 0.4, 'color': 'amber'}],
    'notes': [{'text': 'What happens now?', 'at': wh, 'x': 0.5, 'y': 0.97, 'color': 'amber', 'size': 40}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('shutter', ros, 0.6), ('pop', addn, 0.7), ('swell', wh, 0.5)))

t = T('If your sharding strategy', t)
custom(t, 'anim', 'Reshuffle', {'addAt': T('adding another server', t), 'moveAt': T('change the mapping', t), 'costAt': T('redistribute a huge amount', t)},
       transition=X(), sfx=sfx(('pop', T('adding another server', t), 0.7), ('whoosh', T('change the mapping', t), 0.6), ('shutter', T('redistribute a huge amount', t), 0.7)))

t = T('Instagram came up with a clever solution', t)
few, thou = T('Instead of creating only a few', t), T('they created thousands', t)
custom(t, 'anim', 'Tiles', {'kicker': 'Instagram’s clever solution', 'title': 'Fixed shards vs logical shards', 'columns': 1, 'size': 1.3, 'groups': [{'items': [
    {'text': 'A few fixed shards, one per physical server', 'icon': 'server', 'at': few, 'crossAt': thou},
    {'text': 'Thousands of smaller logical shards', 'icon': 'box', 'at': thou, 'checkAt': thou + 1.0}]}]},
    transition=X(), sfx=sfx(('swell', t + 0.2, 0.5), ('pop', few, 0.6), ('shutter', thou, 0.45), ('pop', thou, 0.7), ('blip', thou + 1.0, 0.6)))

t = T('Let me explain the difference', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Two kinds of shard', 'title': 'Physical vs logical', 'columns': 1, 'size': 1.15, 'groups': [
    {'title': 'Physical shard', 'color': 'amber', 'items': [{'text': 'An actual database server', 'icon': 'server', 'at': T('A physical shard is', t)}]},
    {'title': 'Logical shard', 'color': 'cyan', 'items': [{'text': 'A smaller partition of your data', 'icon': 'box', 'at': T('logical shard is simply', t)}]}]},
    transition=X(), sfx=sfx(('pop', T('A physical shard is', t), 0.7), ('pop', T('logical shard is simply', t), 0.7)))

t = T('Instagram created thousands of logical', t)
custom(t, 'anim', 'Shards', {'logicAt': t + 0.5, 'physAt': T('two physical database servers', t), 'mapAAt': T('first four logical shards', t), 'mapBAt': T('remaining four', t),
                             'fullAt': T('Server B becomes full', t), 'cAt': T('to a new database server', t), 'moveAt': T('move two logical shards', t), 'mapAt': T('update the mapping', t)},
       transition=X(), sfx=sfx(*pops(*[t + 0.5 + 0.12 * i for i in range(0, 8, 2)], vol=0.4), ('pop', T('two physical database servers', t), 0.7), ('whoosh', T('first four logical shards', t), 0.5), ('whoosh', T('remaining four', t), 0.5),
                              ('shutter', T('Server B becomes full', t), 0.6), ('pop', T('to a new database server', t), 0.6), ('whoosh', T('move two logical shards', t), 0.6), ('blip', T('update the mapping', t) + 0.4)))

t = T('Your application can continue routing', t)
nore, simply = T("don't have to redistribute", t), T('simply moving selected logical shards', t)
custom(t, 'explain', 'Flow', {'kicker': 'Routing requests', 'title': 'The shard map finds the server', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.08, 'y': 0.5, 'w': 230, 'at': t},
    {'id': 'map', 'label': 'Shard map', 'sub': 'logical shard → server', 'icon': 'gear', 'x': 0.42, 'y': 0.5, 'w': 330, 'at': t + 0.3, 'pulse': True},
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'x': 0.88, 'y': 0.14, 'w': 200, 'at': t},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'x': 0.88, 'y': 0.5, 'w': 200, 'at': t},
    {'id': 'c', 'label': 'Server C', 'icon': 'db', 'x': 0.88, 'y': 0.86, 'w': 200, 'at': t}],
    'edges': [{'from': 'app', 'to': 'map'}, {'from': 'map', 'to': 'a'}, {'from': 'map', 'to': 'b'}, {'from': 'map', 'to': 'c'}],
    'packets': [{'path': ['app', 'map', k], 'from': t + 0.8 + i * 0.3, 'to': T('Instagram used PostgreSQL schemas', t), 'every': 0.9} for i, k in enumerate(['a', 'b', 'c'])],
    'notes': [{'text': 'No need to redistribute all your users', 'at': nore, 'outAt': simply, 'x': 0.45, 'y': 0.97, 'color': 'green', 'size': 32},
              {'text': 'Just move selected logical shards', 'at': simply, 'x': 0.45, 'y': 0.97, 'color': 'amber', 'size': 34}]},
    transition=X(), sfx=sfx(('pop', t + 0.3, 0.6), ('blip', nore, 0.6), ('whoosh', simply, 0.5)))

t = T('Instagram used PostgreSQL schemas', t)
own_t, easy = T('its own set of tables', t), T('easier to manage and move', t)
custom(t, 'explain', 'Flow', {'kicker': 'Organising the shards', 'title': 'One PostgreSQL schema per shard', 'nodes': [
    {'id': 'pg', 'label': 'PostgreSQL server', 'icon': 'db', 'x': 0.14, 'y': 0.5, 'w': 300, 'at': t},
    {'id': 's1', 'label': 'Logical shard 1', 'sub': 'its own schema', 'icon': 'box', 'x': 0.7, 'y': 0.14, 'w': 320, 'at': T('Each logical shard could', t), 'tags': [{'text': 'its own tables', 'at': own_t, 'color': 'cyan'}]},
    {'id': 's2', 'label': 'Logical shard 2', 'sub': 'its own schema', 'icon': 'box', 'x': 0.7, 'y': 0.5, 'w': 320, 'at': T('Each logical shard could', t) + 0.4, 'tags': [{'text': 'its own tables', 'at': own_t + 0.3, 'color': 'cyan'}]},
    {'id': 's3', 'label': 'Logical shard 3', 'sub': 'its own schema', 'icon': 'box', 'x': 0.7, 'y': 0.86, 'w': 320, 'at': T('Each logical shard could', t) + 0.8, 'tags': [{'text': 'its own tables', 'at': own_t + 0.6, 'color': 'cyan'}]}],
    'edges': [{'from': 'pg', 'to': 's1', 'at': T('Each logical shard could', t)}, {'from': 'pg', 'to': 's2', 'at': T('Each logical shard could', t) + 0.4}, {'from': 'pg', 'to': 's3', 'at': T('Each logical shard could', t) + 0.8}],
    'notes': [{'text': 'Easy to manage and move between servers', 'at': easy, 'x': 0.5, 'y': 1.0, 'color': 'green', 'size': 30}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), *pops(T('Each logical shard could', t), T('Each logical shard could', t) + 0.4, T('Each logical shard could', t) + 0.8, vol=0.6), ('blip', easy, 0.6)))

t = T('And this is a really important system design lesson', t)
v.talk(t, 'A REAL SYSTEM DESIGN LESSON')

t = T("Don't tie your logical", t)
beat(t, 'anim', 'title', motion='blur-in', kicker='A system design lesson', title='Don’t tie data distribution to physical servers', transition=X(), sfx=sfx(('swell', t + 0.3)))

t = T('By creating more logical shards', t)
v.talk(t, 'MORE LOGICAL SHARDS = MORE FLEXIBILITY')

# ───────────── Stage 6: unique IDs across databases ─────────────
t = T('here comes the stage six', t)
v.paper_chapter(t, 6, 'Generating Unique IDs Across Databases', 'generating unique IDs', 'zoom-through')

t = T('Remember how PostgreSQL normally', t)
beat(t, 'explain', 'code', motion='type-code', fileName='photos.sql', code='CREATE TABLE photos (\n  id BIGSERIAL PRIMARY KEY,\n  user_id BIGINT,\n  caption TEXT\n);',
     highlights=[{'lines': [2], 'at': T('auto-incrementing primary key', t)}], transition=X(), sfx=sfx(('blip', T('auto-incrementing primary key', t))))

t = T('Your first photo gets ID 1', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Auto-incrementing IDs', 'title': 'Every new row gets the next number', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'First photo → ID 1', 'icon': 'cloud', 'at': t + 0.2},
    {'text': 'Next photo → ID 2', 'icon': 'cloud', 'at': T('The next one gets ID 2', t)},
    {'text': 'Then → ID 3 …', 'icon': 'cloud', 'at': T('Then ID 3', t)}]}],
    'footer': {'text': 'Works perfectly in one database.', 'at': T('This works perfectly fine', t)}},
    transition=X(), sfx=sfx(('pop', t + 0.2, 0.6), ('pop', T('The next one gets ID 2', t), 0.6), ('pop', T('Then ID 3', t), 0.6), ('blip', T('This works perfectly fine', t))))

t = T('But what happens when you have multiple', t)
pa, pb, same_id = T('first photo inserted into Server A', t), T('Server B might also', t), T('with the same ID', t)
custom(t, 'explain', 'Flow', {'kicker': 'Two shards', 'title': 'Each server counts on its own', 'nodes': [
    {'id': 'sa', 'label': 'Server A', 'sub': 'own sequence', 'icon': 'db', 'x': 0.14, 'y': 0.22, 'w': 280, 'at': T('Imagine you have two database servers', t), 'failAt': same_id},
    {'id': 'sb', 'label': 'Server B', 'sub': 'own sequence', 'icon': 'db', 'x': 0.14, 'y': 0.78, 'w': 280, 'at': T('Imagine you have two database servers', t) + 0.4, 'failAt': same_id},
    {'id': 'pa', 'label': 'Photo → ID 1', 'icon': 'cloud', 'x': 0.7, 'y': 0.22, 'w': 280, 'at': pa},
    {'id': 'pb', 'label': 'Photo → ID 1', 'icon': 'cloud', 'x': 0.7, 'y': 0.78, 'w': 280, 'at': pb}],
    'edges': [{'from': 'sa', 'to': 'pa', 'at': pa}, {'from': 'sb', 'to': 'pb', 'at': pb}],
    'packets': [{'path': ['sa', 'pa'], 'from': pa + 0.3, 'to': same_id, 'every': 1.2}, {'path': ['sb', 'pb'], 'from': pb + 0.3, 'to': same_id, 'every': 1.2}],
    'notes': [{'text': 'Two different photos. Same ID.', 'at': T('two completely different photos', t), 'x': 0.5, 'y': 0.5, 'color': 'red', 'size': 40}]},
    transition=X(), sfx=sfx(('pop', pa, 0.6), ('pop', pb, 0.6), ('shutter', same_id, 0.8), ('shutter', same_id + 0.3, 0.5)))

t = T('Your application needs a way', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='The requirement', title='Unique IDs across all databases, no central server', transition=X(), sfx=sfx(('swell', t + 0.2)))

t = T('Instagram came up with a very interesting solution', t)
v.talk(t, 'A VERY INTERESTING SOLUTION')

t = T('They designed a custom 64-bit', t)
custom(t, 'anim', 'IdBits', {'barAt': t + 0.2, 'timeAt': T('The first 41 bits', t), 'shardAt': T('The next 13 bits', t), 'seqAt': T('And the final 10 bits', t)},
       transition=X(), sfx=sfx(('pop', t + 0.2, 0.6), ('whoosh', T('divided those 64 bits', t), 0.5), ('pop', T('The first 41 bits', t), 0.7), ('pop', T('The next 13 bits', t), 0.7), ('pop', T('And the final 10 bits', t), 0.7), ('blip', T('1,024 possible sequence values', t), 0.6)))

t = T("Now, let's put everything together", t)
custom(t, 'explain', 'Tiles', {'kicker': 'Put together', 'title': 'Every ID carries three facts', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'A new photo is inserted', 'icon': 'cloud', 'at': t + 0.6, 'color': 'amber'},
    {'text': 'When the photo was created', 'icon': 'clock', 'at': T('When the photo was created', t)},
    {'text': 'Which logical shard created it', 'icon': 'db', 'at': T('Which logical shard created it', t)},
    {'text': 'Its sequence number', 'icon': 'chart', 'at': T('And its sequence number', t)}]}]},
    transition=X(), sfx=sfx(('pop', t + 0.6, 0.6), ('pop', T('When the photo was created', t), 0.7), ('pop', T('Which logical shard created it', t), 0.7), ('pop', T('And its sequence number', t), 0.7)))

t = T("And here's another interesting detail", t)
beat(t, 'explain', 'code', motion='line-by-line', fileName='next_id.sql',
     code="CREATE FUNCTION next_id() RETURNS bigint AS $$\nDECLARE\n  our_epoch bigint := 1314220021721;\n  shard_id int := 5;\n  seq_id bigint;\n  now_ms bigint;\nBEGIN\n  seq_id := nextval('table_id_seq') % 1024;\n  now_ms := floor(extract(epoch FROM clock_timestamp()) * 1000);\n  RETURN ((now_ms - our_epoch) << 23)\n       | (shard_id << 10)\n       | seq_id;\nEND;\n$$ LANGUAGE plpgsql;",
     highlights=[{'lines': [10, 11, 12], 'at': T("PostgreSQL's internal programming language", t)}], transition=X(), sfx=sfx(('blip', T("PostgreSQL's internal programming language", t))))

t = T("They didn't need to introduce", t)
avoid, fail = T('avoid adding more infrastructure', t), T('more things that could fail', t)
custom(t, 'explain', 'Tiles', {'kicker': 'No extra service', 'title': 'Generated inside PostgreSQL', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'A separate ID service', 'icon': 'server', 'at': t + 0.3, 'crossAt': avoid},
    {'text': 'Less infrastructure', 'icon': 'gear', 'at': avoid, 'checkAt': avoid + 0.7},
    {'text': 'Fewer things that can fail', 'icon': 'shield', 'at': fail, 'checkAt': fail + 0.7}]}]},
    transition=X(), sfx=sfx(('pop', t + 0.3, 0.6), ('shutter', avoid, 0.45), ('blip', avoid + 0.7), ('blip', fail + 0.7)))

t = T('And because the timestamp occupies', t)
msb, newer, srt = T('most significant bits', t), T('newer records generally', t), T('sorting by ID', t)
custom(t, 'explain', 'Tiles', {'kicker': 'A bonus', 'title': 'IDs are roughly time-ordered', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'The timestamp sits in the top bits', 'icon': 'clock', 'at': msb},
    {'text': 'Newer records get larger IDs', 'icon': 'chart', 'at': newer},
    {'text': 'Sort by ID to fetch the newest', 'icon': 'check', 'at': srt}]}]},
    transition=X(), sfx=sfx(('pop', msb, 0.6), ('pop', newer, 0.6), ('blip', srt, 0.6)))

t = T("But there's one thing worth understanding", t)
idl, phys, mapu, keep = T('identifies the logical shard', t), T('not necessarily the physical server', t), T('shard mapping', t), T('keeping the routing information', t)
custom(t, 'explain', 'Flow', {'kicker': 'Reading the shard ID', 'title': 'Logical shard ≠ physical server', 'nodes': [
    {'id': 'id', 'label': 'Photo ID', 'sub': 'time · shard · sequence', 'icon': 'code', 'x': 0.14, 'y': 0.5, 'w': 330, 'at': t, 'tags': [{'text': 'logical shard', 'at': idl, 'color': 'cyan'}]},
    {'id': 'map', 'label': 'Shard mapping', 'icon': 'gear', 'x': 0.5, 'y': 0.5, 'w': 290, 'at': mapu, 'pulse': True},
    {'id': 'ph', 'label': 'Physical database', 'icon': 'db', 'x': 0.88, 'y': 0.5, 'w': 290, 'at': phys, 'tags': [{'text': 'which server?', 'at': phys + 0.3, 'color': 'amber'}]}],
    'edges': [{'from': 'id', 'to': 'map', 'at': mapu}, {'from': 'map', 'to': 'ph', 'at': mapu + 0.4}],
    'packets': [{'path': ['id', 'map', 'ph'], 'from': mapu + 0.8, 'to': T("And that's a pretty elegant solution", t), 'every': 0.9}],
    'notes': [{'text': 'The routing info lives inside the ID', 'at': keep, 'x': 0.5, 'y': 0.95, 'color': 'green', 'size': 36}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', mapu, 0.6), ('pop', phys, 0.6), ('blip', keep, 0.6)))

# ───────────── The result ─────────────
t = T('comes the result', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='The result', title='PostgreSQL kept scaling', transition=X(), sfx=sfx(('swell', t + 0.3)))

t = T('Instagram went from running', t)
mult, cach, repl, shr, keepit = T('multiple application servers', t), T('caching layers', t), T('read replicas', t), T('thousands of logical database shards', t), T("didn't have to throw away", t)
custom(t, 'anim', 'Flow', {'kicker': 'From one machine to this', 'title': 'The architecture, grown up', 'nodes': [
    {'id': 'sm', 'label': 'Single machine', 'icon': 'server', 'x': 0.5, 'y': 0.5, 'w': 300, 'at': t, 'outAt': mult},
    {'id': 'app', 'label': 'Application servers', 'icon': 'server', 'x': 0.14, 'y': 0.5, 'w': 330, 'at': mult},
    {'id': 'cache', 'label': 'Caching layers', 'icon': 'cache', 'x': 0.5, 'y': 0.14, 'w': 300, 'at': cach},
    {'id': 'rep', 'label': 'Read replicas', 'icon': 'db', 'x': 0.5, 'y': 0.86, 'w': 300, 'at': repl},
    {'id': 'shards', 'label': 'PostgreSQL shards', 'sub': 'thousands of logical shards', 'icon': 'db', 'x': 0.86, 'y': 0.5, 'w': 360, 'at': shr}],
    'edges': [{'from': 'app', 'to': 'cache', 'at': cach}, {'from': 'app', 'to': 'rep', 'at': repl}, {'from': 'app', 'to': 'shards', 'at': shr}],
    'packets': [{'path': ['app', 'cache'], 'from': cach + 0.5, 'to': keepit + 2, 'every': 0.9, 'color': 'cyan'}, {'path': ['app', 'rep'], 'from': repl + 0.5, 'to': keepit + 2, 'every': 0.9, 'color': 'green'}, {'path': ['app', 'shards'], 'from': shr + 0.5, 'to': keepit + 2, 'every': 0.7}],
    'notes': [{'text': 'And they kept PostgreSQL', 'at': keepit, 'x': 0.5, 'y': 0.5, 'color': 'green', 'size': 46}]},
    transition=X(), sfx=sfx(('whoosh', mult, 0.5), ('pop', mult, 0.6), ('pop', cach, 0.6), ('pop', repl, 0.6), ('pop', shr, 0.7), ('swell', keepit, 0.5)))

t = T('In December 2012', t)
beat(t, 'anim', 'title', motion='blur-in', kicker='December 2012', title='The engineering blog post', body='Their sharding and ID generation approach, explained', transition=X(), sfx=sfx(('swell', t + 0.3, 0.5)))

t = T('At that point, they reported', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='Reported at the time · per second', prefix='>', value=25, suffix=' photo uploads', label='and about 90 likes, every second', transition=X(), sfx=sfx(('blip', T('25 photo uploads', t)), ('blip', T('90 likes', t))))

t = T('And the interesting thing', t)
v.talk(t, 'POSTGRESQL WAS STILL THE PRIMARY DATABASE')

t = T("Of course, Instagram's infrastructure", t)
cas = T('Cassandra', t)
custom(t, 'explain', 'Flow', {'kicker': 'Evolving over the years', 'title': 'Other tools for specific workloads', 'nodes': [
    {'id': 'pg', 'label': 'PostgreSQL', 'sub': 'still the primary database', 'icon': 'db', 'x': 0.2, 'y': 0.5, 'w': 360, 'at': t},
    {'id': 'cas', 'label': 'Cassandra', 'sub': 'specific workloads', 'icon': 'db', 'x': 0.76, 'y': 0.5, 'w': 330, 'at': cas}],
    'edges': [{'from': 'pg', 'to': 'cas', 'dashed': True, 'at': cas + 0.3}],
    'packets': [{'path': ['pg', 'cas'], 'from': cas + 0.8, 'to': T("But the important lesson isn't", t), 'every': 1.0, 'color': 'cyan'}]},
    transition=X(), sfx=sfx(('pop', t, 0.5), ('pop', cas, 0.7)))

t = T("But the important lesson isn't", t)
beat(t, 'anim', 'title', motion='mask-up', kicker='The important lesson', title='PostgreSQL doesn’t solve every problem', transition=X(), sfx=sfx(('swell', t + 0.3)))
t = T("It's that you don't always need", t)
beat(t, 'anim', 'title', motion='blur-in', kicker='It’s that', title='You don’t always need to replace your technology', body='just because your application is growing', transition=X(), sfx=sfx(('swell', t + 0.3)))

t = T('Sometimes, the real solution', t)
v.talk(t, 'UNDERSTAND THE BOTTLENECK FIRST')

# ───────────── Conclusion ─────────────
t = T('Now here comes the completion', t)
l1, l2, l3 = T('First, start simple', t), T('Second, understand database connections', t), T('separate reads from writes', t)
custom(t, 'explain', 'Tiles', {'kicker': 'What we can learn', 'title': 'Instagram’s scaling lessons', 'columns': 1, 'size': 1.15, 'groups': [{'items': [
    {'text': 'Start simple', 'icon': 'box', 'at': l1, 'checkAt': l1 + 1.0},
    {'text': 'Understand database connections', 'icon': 'queue', 'at': l2, 'checkAt': l2 + 1.0},
    {'text': 'Separate reads from writes', 'icon': 'db', 'at': l3, 'checkAt': l3 + 1.0}]}]},
    transition=X(), sfx=sfx(('pop', l1, 0.6), ('blip', l1 + 1.0, 0.5), ('pop', l2, 0.6), ('blip', l2 + 1.0, 0.5), ('pop', l3, 0.6), ('blip', l3 + 1.0, 0.5)))

t = T('Fourth, understand the difference', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Fourth lesson', 'title': 'Two kinds of partitioning', 'columns': 1, 'size': 1.1, 'groups': [
    {'title': 'Vertical partitioning', 'color': 'amber', 'at': T('vertical partitioning', t), 'items': [{'text': 'Separates different types of data', 'icon': 'box', 'at': T('separates different types of data', t)}]},
    {'title': 'Horizontal partitioning (sharding)', 'color': 'cyan', 'at': T('horizontal partitioning', t), 'items': [{'text': 'Spreads similar data across servers', 'icon': 'db', 'at': T('distributes similar data', t)}]}]},
    transition=X(), sfx=sfx(('pop', T('vertical partitioning', t), 0.5), ('pop', T('horizontal partitioning', t), 0.5), ('pop', T('separates different types of data', t), 0.7), ('pop', T('distributes similar data', t), 0.7)))

t = T('And finally, think carefully', t)
beat(t, 'anim', 'title', motion='split-words', kicker='Finally', title='Think carefully about how you generate IDs', transition=X(), sfx=sfx(('swell', t + 0.3)))
t = T("Instagram's 64-bit ID system", t)
beat(t, 'anim', 'title', motion='mask-up', kicker='Instagram’s 64-bit ID', title='One simple design, several problems solved', transition=X(), sfx=sfx(('blip', t + 0.4, 0.6)))

t = T('But perhaps the biggest lesson', t)
v.talk(t, 'THE BIGGEST LESSON OF THE STORY')
t = T("Don't look for a new database", t)
beat(t, 'anim', 'title', motion='blur-in', kicker='The biggest lesson', title='Don’t switch databases just because yours struggles', transition='fade', sfx=sfx(('swell', t + 0.3)))
t = T("First, find out exactly", t)
beat(t, 'anim', 'title', motion='split-words', kicker='Before you switch', title='First, find out exactly what’s causing the problem', transition=X(), sfx=sfx(('blip', t + 0.4, 0.6)))

t = T('It might be your connections', t)
b1, b2, b3, b4, b5 = T('your connections', t), T('your read queries', t), T('your indexes', t), T('your storage', t), T('distributing your data', t)
custom(t, 'anim', 'Tiles', {'kicker': 'It might be…', 'title': 'Find the real bottleneck', 'columns': 2, 'size': 1.2, 'groups': [{'items': [
    {'text': 'Your connections', 'icon': 'queue', 'at': b1},
    {'text': 'Your read queries', 'icon': 'chart', 'at': b2},
    {'text': 'Your indexes', 'icon': 'code', 'at': b3},
    {'text': 'Your storage', 'icon': 'db', 'at': b4},
    {'text': 'How you distribute data', 'icon': 'lb', 'at': b5}]}]},
    transition=X(), sfx=sfx(*pops(b1, b2, b3, b4, b5, vol=0.6)))

t = T('And once you understand', t)
beat(t, 'anim', 'title', motion='mask-up', kicker='Once you know the real bottleneck', title='Choose the right solution', transition=X(), sfx=sfx(('swell', t + 0.3)))
t = T("That's what a good system design", t)
beat(t, 'anim', 'title', motion='blur-in', kicker='That’s what', title='Good system design is all about', transition=X(), sfx=sfx(('swell', t + 0.3)))

t = T('If you enjoyed this video', t)
custom(t, 'talk', 'Subscribe', {'subAt': T('like and subscribe', t), 'askAt': T('let me know in the comments', t), 'byeAt': T('Thank you so much', t),
    'question': 'Which part of Instagram’s architecture did you find the most interesting?'},
    transition='fade', sfx=sfx(('pop', T('like and subscribe', t)), ('blip', T('like and subscribe', t) + 1.4), ('pop', T('let me know in the comments', t))))

# Labels that mean a brand without naming it (tried before beatkit's default keyword list).
v.save(logos=[('main database', 'postgres'), ('photo database', 'postgres'), ('primary database', 'postgres'), ('read replica', 'postgres'),
              ('django', 'django'),('physical database', 'postgres'), ('server a', 'postgres'), ('server b', 'postgres'), ('server c', 'postgres')])
