"""episodes/instagram-postgresql-scaling/gen_beats.py
Run from the studio folder:  python episodes/instagram-postgresql-scaling/gen_beats.py
Then:  node scripts/check-beats.mjs instagram-postgresql-scaling
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'scripts'))
from beatkit import Video, sfx  # noqa: E402

v = Video('instagram-postgresql-scaling', title='How Instagram Scaled to Billions of Users Using PostgreSQL')
T, beat, custom = v.T, v.beat, v.custom
v.paper('What We Can Learn From Instagram', [
    'Start simple, don’t over-engineer early',
    'Manage your database connections',
    'Separate reads from writes',
    'Know vertical partitioning',
    'Understand database sharding',
    'Think carefully about ID generation',
])

# ───────────── Opening ─────────────
t = 0.0
v.talk(t, transition='cut')

t = T('something interesting')
v.talk(t, 'ONE OF THE LARGEST PLATFORMS IN THE WORLD')

t = T('In its early days')
custom(t, 'anim', 'Flow', {'kicker': 'Instagram, 2010', 'title': 'One machine, one database', 'nodes': [
    {'id': 'app', 'label': 'Django', 'icon': 'django', 'x': 0.32, 'y': 0.45, 'at': t},
    {'id': 'pg', 'label': 'PostgreSQL', 'sub': 'primary database', 'icon': 'db', 'logo': 'postgres', 'x': 0.72, 'y': 0.45, 'at': T('with PostgreSQL as its primary', t)},
    {'id': 'box', 'label': 'Single physical machine', 'icon': 'server', 'x': 0.5, 'y': 0.86, 'w': 420, 'at': t}],
    'edges': [{'from': 'app', 'to': 'pg'}],
    'packets': [{'path': ['app', 'pg'], 'from': t + 0.6, 'to': T('as the platform started growing', t), 'every': 0.7}]},
    transition='fade', sfx=sfx(('pop', T('with PostgreSQL as its primary', t))))

t = T('as the platform started growing', t)
fails = [T("servers couldn't handle", t), T('connections became', t), T('read requests started', t), T('biggest available database', t)]
custom(t, 'anim', 'Tiles', {'kicker': 'One scaling problem after another', 'title': 'Four problems hit at once', 'groups': [{'items': [
    {'text': 'Servers couldn’t handle the traffic', 'icon': 'server', 'at': fails[0]},
    {'text': 'Database connections became a problem', 'icon': 'queue', 'at': fails[1]},
    {'text': 'Too many reads on the database', 'icon': 'chart', 'at': fails[2]},
    {'text': 'Even the biggest machine wasn’t enough', 'icon': 'db', 'at': fails[3]}]}]},
    transition='slide-up', sfx=sfx(*[('shutter', f, 0.6) for f in fails]))

t = T('they went through several', t)
v.talk(t)

t = T('Hey guys', t)
chip1, chip2 = T('worked with several', t), T('hundreds of thousands', t)
custom(t, 'talk', 'NameCard', {'name': 'Adil', 'role': 'Software Developer', 'chips': [
    {'text': 'Worked with companies worldwide', 'icon': 'globe', 'at': chip1},
    {'text': 'Products serving 100,000s of users', 'icon': 'users', 'at': chip2}]},
    transition='fade', sfx=sfx(('pop', chip1), ('pop', chip2)))

t = T('So In this video', t)
custom(t, 'explain', 'Tiles', {'kicker': 'In this video', 'title': 'Instagram’s scaling journey, step by step', 'columns': 2, 'groups': [{'items': [
    {'text': 'One machine → EC2', 'icon': 'server', 'at': t + 0.3},
    {'text': 'Connection pooling', 'icon': 'queue', 'at': t + 0.6},
    {'text': 'Read replicas & caching', 'icon': 'bolt', 'at': t + 0.9},
    {'text': 'Vertical partitioning', 'icon': 'db', 'at': t + 1.2},
    {'text': 'Sharding', 'icon': 'gear', 'at': t + 1.5},
    {'text': 'Unique ID generation', 'icon': 'code', 'at': t + 1.8}]}]},
    transition='slide-up', sfx=sfx(('pop', t + 0.3), ('pop', t + 0.6), ('pop', t + 0.9), ('pop', t + 1.2), ('pop', t + 1.5), ('pop', t + 1.8)))

t = T("Let's start from the beginning", t)
v.talk(t, transition='fade')

# ───────────── Stage 1 ─────────────
t = T('So here comes the Stage 1', t)
v.paper_chapter(t, 1, 'The First Server Couldn’t Handle the Traffic', 'Stage 1', 'wipe', head=True)

t = T('the engineering team kept things', t)
v.talk(t, 'STAGE 1 · ONE MACHINE')

t = T('They had a Django application', t)
custom(t, 'explain', 'Flow', {'kicker': 'Instagram’s first setup', 'title': 'Everything on one physical machine', 'nodes': [
    {'id': 'app', 'label': 'Django', 'icon': 'django', 'x': 0.3, 'y': 0.4, 'at': t},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'logo': 'postgres', 'x': 0.68, 'y': 0.4, 'at': T('a PostgreSQL as their database', t)},
    {'id': 'box', 'label': 'Less powerful than Mike’s MacBook Pro', 'icon': 'server', 'x': 0.5, 'y': 0.84, 'w': 480, 'at': T('entire setup was running on a single', t)}],
    'edges': [{'from': 'app', 'to': 'pg'}]},
    transition='iris', sfx=sfx(('pop', T('a PostgreSQL as their database', t))))

t = T("And this wasn't even", t)
beat(t, 'split', 'quote', title='less powerful than his MacBook Pro', body='Mike Krieger, Instagram co-founder', motion='mask-up',
     transition='fade', sfx=sfx(('blip', T('MacBook Pro', t))))

t = T('But that was enough', t)
v.talk(t, transition='wipe')

t = T('Then came October', t)
v.talk(t)

sign = T('around 25,000 people', t)
t = T('Instagram launched', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='October 2010 · first 24 hours', prefix='', value=25000, suffix=' sign-ups', label='in the first 24 hours', transition='iris', sfx=sfx(('blip', sign), ('blip', sign + 1.0)))

t = T("That's a massive number", t)
v.talk(t)

t = T('And suddenly, the infrastructure', t)
fail = T('Requests were failing', t)
custom(t, 'explain', 'Flow', {'kicker': 'Launch day', 'title': 'Far more traffic than expected', 'nodes': [
    {'id': 'u', 'label': 'New users', 'icon': 'users', 'x': 0.12, 'y': 0.45, 'at': t},
    {'id': 'app', 'label': 'Single server', 'icon': 'server', 'x': 0.65, 'y': 0.45, 'w': 240, 'at': t + 0.2, 'failAt': fail}],
    'edges': [{'from': 'u', 'to': 'app', 'failAt': fail}],
    'packets': [{'path': ['u', 'app'], 'from': t + 0.4, 'to': fail, 'every': 0.25}],
    'notes': [{'text': 'Requests failing, errors returned', 'at': fail + 0.3, 'x': 0.5, 'y': 0.9, 'color': 'red', 'size': 30}]},
    transition='slide-up', sfx=sfx(('riser', t + 0.3), ('shutter', fail)))

t = T('Interestingly, not every problem', t)
v.talk(t)

t = T('Some of the early issues', t)
fav, os_, mem = T('a favicon', t), T('operating system limits', t), T('memory usage', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Surprisingly simple issues', 'title': 'Not every problem was the database', 'groups': [{'items': [
    {'text': 'Django errors on missing favicon', 'icon': 'code', 'at': fav, 'checkAt': fav + 0.8},
    {'text': 'Operating system limits', 'icon': 'gear', 'at': os_, 'checkAt': os_ + 0.8},
    {'text': 'Memory usage', 'icon': 'chart', 'at': mem, 'checkAt': mem + 0.6},
    {'text': 'Server configuration', 'icon': 'server', 'at': T('application server configuration', t), 'checkAt': T('application server configuration', t) + 0.8}]}]},
    transition='fade', sfx=sfx(('pop', fav), ('pop', os_), ('pop', mem)))

t = T('your first bottleneck', t)
beat(t, 'split', 'title', motion='blur-in', kicker='An important lesson', title='Your first bottleneck isn’t always the database.', transition='iris', sfx=sfx(('swell', t + 0.2)))

t = T("it's something as simple", t)
v.talk(t, transition='iris')

t = T('Eventually, Instagram moved', t)
flex = T('much more flexibility', t)
custom(t, 'anim', 'Flow', {'kicker': 'The fix', 'title': 'Moving to Amazon EC2', 'nodes': [
    {'id': 'box', 'label': 'Single physical machine', 'icon': 'server', 'x': 0.14, 'y': 0.45, 'w': 260, 'at': t, 'outAt': T('increase their server capacity', t)},
    {'id': 'ec2', 'label': 'Amazon EC2', 'sub': 'cloud VMs', 'icon': 'cloud', 'logo': 'aws', 'x': 0.68, 'y': 0.45, 'w': 260, 'at': T('EC2 allowed them', t),
     'tags': [{'text': 'scale as needed', 'at': flex, 'color': 'green'}]}],
    'edges': [{'from': 'box', 'to': 'ec2', 'at': T('EC2 allowed them', t)}]},
    transition='fade', sfx=sfx(('pop', T('EC2 allowed them', t)), ('blip', flex)))

# ───────────── Stage 2 ─────────────
t = T('So here we come to our Stage 2', t)
v.paper_chapter(t, 2, 'Too Many Database Connections', 'Stage 2', 'zoom-through')

t = T('Think about how a typical', t)
v.talk(t, 'STAGE 2 · DATABASE CONNECTIONS')

t = T('Now imagine running multiple', t)
each = T('creates database connections', t)
custom(t, 'explain', 'Flow', {'kicker': 'More app servers', 'title': 'Each server opens its own connections', 'nodes': [
    {'id': 'a1', 'label': 'App 1', 'icon': 'server', 'x': 0.14, 'y': 0.2, 'at': t},
    {'id': 'a2', 'label': 'App 2', 'icon': 'server', 'x': 0.14, 'y': 0.5, 'at': t + 0.1},
    {'id': 'a3', 'label': 'App 3', 'icon': 'server', 'x': 0.14, 'y': 0.8, 'at': t + 0.2},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'logo': 'postgres', 'x': 0.72, 'y': 0.5, 'w': 220, 'at': t}],
    'edges': [{'from': 'a1', 'to': 'pg', 'at': each}, {'from': 'a2', 'to': 'pg', 'at': each + 0.1}, {'from': 'a3', 'to': 'pg', 'at': each + 0.2}]},
    transition='iris', sfx=sfx(('pop', each)))

t = T('And as you increase the number', t)
custom(t, 'explain', 'Gauges', {'kicker': 'Growing fast', 'title': 'Connections climbing into the thousands', 'items': [
    {'label': 'Active queries', 'at': t + 0.2, 'to': 0.2},
    {'label': 'Idle connections', 'at': t + 0.4, 'to': 0.35, 'redAt': T('hundreds or even thousands', t)}],
    'footer': {'text': 'Most of them aren’t even doing anything.', 'at': T('Most of those connections', t)}},
    transition='slide-up', sfx=sfx(('riser', T('hundreds or even thousands', t) - 0.3), ('blip', T('Most of those connections', t))))

t = T('Instead of allowing every', t)
pgb = T('One popular solution is PgBouncer', t)
custom(t, 'explain', 'Flow', {'kicker': 'Connection pooling', 'title': 'PgBouncer sits in the middle', 'nodes': [
    {'id': 'a1', 'label': 'App 1', 'icon': 'server', 'x': 0.1, 'y': 0.2, 'at': t},
    {'id': 'a2', 'label': 'App 2', 'icon': 'server', 'x': 0.1, 'y': 0.5, 'at': t + 0.1},
    {'id': 'a3', 'label': 'App 3', 'icon': 'server', 'x': 0.1, 'y': 0.8, 'at': t + 0.2},
    {'id': 'pgb', 'label': 'PgBouncer', 'sub': 'pooled connections', 'icon': 'queue', 'x': 0.5, 'y': 0.5, 'w': 220, 'at': pgb},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'logo': 'postgres', 'x': 0.86, 'y': 0.5, 'w': 220, 'at': pgb + 0.1}],
    'edges': [{'from': 'a1', 'to': 'pgb'}, {'from': 'a2', 'to': 'pgb'}, {'from': 'a3', 'to': 'pgb'}, {'from': 'pgb', 'to': 'pg'}],
    'packets': [{'path': [v_, 'pgb', 'pg'], 'from': pgb + 0.3 + k * 0.2, 'to': T('that connection can be reused', t), 'every': 0.7} for k, v_ in enumerate(['a1', 'a2', 'a3'])]},
    transition='fade', sfx=sfx(('pop', pgb)))

t = T('adding more application servers', t)
beat(t, 'split', 'title', motion='split-words', kicker='The rule', title='More app servers ≠ unlimited database connections.', transition='iris', sfx=sfx(('swell', t + 0.2)))

t = T('Sometimes, you need to manage', t)
v.talk(t)

# ───────────── Stage 3 ─────────────
t = T('Now comes the Stage 3', t)
v.paper_chapter(t, 3, 'Too Many Reads Were Slowing Down the Database', 'Stage 3', 'wipe')

t = T('Think about how Instagram works', t)
v.talk(t, 'STAGE 3 · TOO MANY READS')

t = T('For a social media platform', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Reads vs writes', 'title': 'Reads are far more frequent', 'groups': [{'items': [
    {'text': 'One upload', 'icon': 'bolt', 'at': T('One user might upload', t)},
    {'text': 'Thousands of views', 'icon': 'users', 'at': T('thousands of other users', t)}]}]},
    transition='iris', sfx=sfx(('pop', T('One user might upload', t)), ('pop', T('thousands of other users', t))))

t = T('Instead of sending every read', t)
repl = T('you can introduce read replicas', t)
custom(t, 'explain', 'Flow', {'kicker': 'Read replicas', 'title': 'Primary writes, replicas read', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.14, 'y': 0.5, 'at': t},
    {'id': 'p', 'label': 'Primary', 'sub': 'writes', 'icon': 'db', 'logo': 'postgres', 'x': 0.55, 'y': 0.2, 'at': t},
    {'id': 'r1', 'label': 'Replica', 'sub': 'reads', 'icon': 'db', 'x': 0.88, 'y': 0.2, 'at': repl},
    {'id': 'r2', 'label': 'Replica', 'sub': 'reads', 'icon': 'db', 'x': 0.88, 'y': 0.8, 'at': repl + 0.1,
     'tags': [{'text': 'small replication delay', 'at': T('a small replication delay', t), 'color': 'amber'}]}],
    'edges': [{'from': 'app', 'to': 'p'}, {'from': 'p', 'to': 'r1', 'dashed': True, 'label': 'replicate'}, {'from': 'p', 'to': 'r2', 'dashed': True},
              {'from': 'app', 'to': 'r1', 'color': 'cyan'}, {'from': 'app', 'to': 'r2', 'color': 'cyan'}]},
    transition='slide-up', sfx=sfx(('pop', repl), ('blip', T('a small replication delay', t))))

t = T('And Instagram also made use', t)
memc = T('One technology they used was Memcached', t)
hit = T('it returns the cached result', t)
miss = T("fetches it from the database and stores it in the cache", t)
custom(t, 'explain', 'Flow', {'kicker': 'Caching', 'title': 'Memcached checks before the database', 'nodes': [
    {'id': 'app', 'label': 'Application', 'icon': 'server', 'x': 0.14, 'y': 0.5, 'at': t},
    {'id': 'mc', 'label': 'Memcached', 'icon': 'bolt', 'logo': 'redis', 'x': 0.55, 'y': 0.3, 'at': memc},
    {'id': 'pg', 'label': 'PostgreSQL', 'icon': 'db', 'logo': 'postgres', 'x': 0.88, 'y': 0.72, 'at': memc + 0.1}],
    'edges': [{'from': 'app', 'to': 'mc', 'label': 'check cache'}, {'from': 'mc', 'to': 'pg', 'dashed': True, 'label': 'on miss', 'at': miss}],
    'notes': [{'text': 'hit → cached result', 'at': hit, 'x': 0.55, 'y': 0.05, 'color': 'green', 'size': 26},
              {'text': 'miss → fetch + store', 'at': miss, 'x': 0.75, 'y': 0.95, 'color': 'amber', 'size': 26}]},
    transition='iris', sfx=sfx(('pop', memc), ('blip', hit), ('blip', miss)))

t = T('But there was still a problem', t)
strug = T('starts struggling with writes', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Progress so far', 'title': 'Reads are handled — but writes remain', 'groups': [{'items': [
    {'text': 'Read replicas distribute queries', 'icon': 'db', 'at': t + 0.3, 'checkAt': t + 0.9},
    {'text': 'Caching avoids repeat reads', 'icon': 'bolt', 'at': t + 1.1, 'checkAt': t + 1.7},
    {'text': 'Primary still struggles with writes', 'icon': 'question', 'at': strug, 'color': 'red'}]}]},
    transition='fade', sfx=sfx(('blip', t + 0.9), ('blip', t + 1.7), ('shutter', strug, 0.6)))

# ───────────── Stage 4 ─────────────
t = T('and our Stage 4', t)
v.paper_chapter(t, 4, 'The Photos Table Became Too Large', 'Stage 4', 'zoom-through')

t = T('As Instagram grew', t)
v.talk(t, 'STAGE 4 · THE PHOTOS TABLE')

t = T('The original image files are handled separately', t)
tbl1 = T('for users', t)
tbl2 = T('comments', tbl1)
tbl3 = T('likes', tbl2)
tbl4 = T('photos, and other', tbl3)
custom(t, 'explain', 'Flow', {'kicker': 'Images vs metadata', 'title': 'Images are stored separately', 'nodes': [
    {'id': 'files', 'label': 'Image files', 'icon': 'box', 'x': 0.16, 'y': 0.4, 'at': t},
    {'id': 'pg', 'label': 'PostgreSQL', 'sub': 'metadata only', 'icon': 'db', 'logo': 'postgres', 'x': 0.78, 'y': 0.4, 'w': 240, 'at': T('The database stores information', t),
     'tags': [{'text': 'IDs · ownership · captions', 'at': T('IDs, ownership, captions', t), 'color': 'cyan'},
              {'text': 'Users', 'at': tbl1, 'color': 'amber'}, {'text': 'Comments', 'at': tbl2, 'color': 'amber'},
              {'text': 'Likes', 'at': tbl3, 'color': 'amber'}, {'text': 'Photos', 'at': tbl4, 'color': 'amber'}]}]},
    transition='fade', sfx=sfx(('pop', T('The database stores information', t)), ('pop', tbl1), ('pop', tbl2), ('pop', tbl3), ('pop', tbl4)))

t = T('Instead of keeping all these', t)
custom(t, 'explain', 'Flow', {'kicker': 'Vertical partitioning', 'title': 'Split by type of data', 'groups': [
    {'label': 'Main database', 'x': 0.0, 'y': 0.04, 'w': 0.46, 'h': 0.92, 'at': t},
    {'label': 'Photo database', 'x': 0.54, 'y': 0.04, 'w': 0.46, 'h': 0.92, 'at': T('a separate database handles', t), 'color': 'amber'}],
    'nodes': [
        {'id': 'main', 'label': 'Users, comments, likes', 'icon': 'users', 'x': 0.23, 'y': 0.5, 'w': 240, 'at': t},
        {'id': 'photo', 'label': 'Photo metadata', 'icon': 'db', 'logo': 'postgres', 'x': 0.77, 'y': 0.5, 'w': 240, 'at': T('a separate database handles', t)},
        {'id': 'app', 'label': 'Django routing', 'icon': 'django', 'x': 0.5, 'y': 0.92, 'w': 220, 'at': T("Instagram used Django's database routing", t)}],
    'edges': [{'from': 'app', 'to': 'main'}, {'from': 'app', 'to': 'photo'}]},
    transition='slide-up', sfx=sfx(('pop', T('a separate database handles', t))))

t = T("According to Mike Krieger's", t)
beat(t, 'anim', 'stat', motion='count-up', kicker='Mike Krieger, 2012 presentation', prefix='', value=60, suffix=' GB', label='photo database size', transition='iris', sfx=sfx(('blip', T('beyond 60 GB', t))))

t = T('an interesting limitation', t)
v.talk(t)

t = T('At that time, the largest', t)
custom(t, 'explain', 'Gauges', {'kicker': 'Closing in on the limit', 'title': 'Photo DB vs. largest EC2 RAM', 'items': [
    {'label': 'Photo database', 'at': t + 0.2, 'to': 0.5, 'value': '60 GB', 'redAt': T('Think about that', t)},
    {'label': 'Largest EC2 RAM', 'at': t + 0.4, 'to': 1.0, 'value': '68 GB'}],
    'footer': {'text': 'They couldn’t just keep upgrading forever.', 'at': T('keep upgrading the server forever', t)}},
    transition='iris', sfx=sfx(('riser', T('Think about that', t) - 0.3), ('blip', T('keep upgrading the server forever', t))))

t = T('At some point, one machine', t)
beat(t, 'split', 'title', motion='mask-up', kicker='A hard limit', title='At some point, one machine was no longer enough.', transition='fade', sfx=sfx(('swell', t + 0.2)))

# ───────────── Stage 5 ─────────────
t = T('Now here comes the Stage 5', t)
v.paper_chapter(t, 5, 'One Database Wasn’t Enough: Sharding', 'Stage 5', 'wipe')

t = T('Now comes one of the most important', t)
v.talk(t, 'STAGE 5 · SHARDING')

t = T('For example, you could divide', t)
custom(t, 'explain', 'Flow', {'kicker': 'Database sharding', 'title': 'Split users across servers', 'nodes': [
    {'id': 'u', 'label': 'Users', 'icon': 'users', 'x': 0.12, 'y': 0.5, 'at': t},
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'logo': 'postgres', 'x': 0.68, 'y': 0.2, 'at': t + 0.2},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'logo': 'postgres', 'x': 0.68, 'y': 0.8, 'at': T('while other users go to another', t)}],
    'edges': [{'from': 'u', 'to': 'a', 'label': 'IDs 1-N'}, {'from': 'u', 'to': 'b', 'label': 'IDs N+'}]},
    transition='fade', sfx=sfx(('pop', T('while other users go to another', t))))

t = T("But there's a problem with this", t)
remap = T('can change the mapping', t)
custom(t, 'explain', 'Flow', {'kicker': 'Adding a server', 'title': 'Remapping is expensive', 'nodes': [
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'x': 0.15, 'y': 0.3, 'at': t},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'x': 0.15, 'y': 0.75, 'at': t + 0.1},
    {'id': 'c', 'label': 'New Server', 'icon': 'db', 'x': 0.85, 'y': 0.5, 'w': 220, 'at': T('you decide to add another', t), 'failAt': remap}],
    'edges': [{'from': 'a', 'to': 'c', 'dashed': True, 'color': 'red', 'at': remap}, {'from': 'b', 'to': 'c', 'dashed': True, 'color': 'red', 'at': remap}],
    'notes': [{'text': 'redistribute a huge amount of data', 'at': remap + 0.3, 'x': 0.5, 'y': 0.95, 'color': 'red', 'size': 28}]},
    transition='iris', sfx=sfx(('shutter', remap)))

t = T('Instead of creating only a few', t)
log8 = T('eight logical shards but only two', t)
mapAB = T('the remaining four to the Server B', t)
custom(t, 'explain', 'Flow', {'kicker': 'Instagram’s fix', 'title': 'Thousands of logical shards, few physical servers', 'nodes': [
    {'id': 'l1', 'label': 'Shard 1-4', 'icon': 'box', 'x': 0.12, 'y': 0.25, 'at': log8},
    {'id': 'l2', 'label': 'Shard 5-8', 'icon': 'box', 'x': 0.12, 'y': 0.72, 'at': log8 + 0.1},
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'logo': 'postgres', 'x': 0.82, 'y': 0.25, 'w': 220, 'at': log8},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'logo': 'postgres', 'x': 0.82, 'y': 0.72, 'w': 220, 'at': mapAB}],
    'edges': [{'from': 'l1', 'to': 'a'}, {'from': 'l2', 'to': 'b', 'at': mapAB}]},
    transition='fade', sfx=sfx(('pop', log8), ('pop', mapAB)))

t = T('Now, what happens when Server B becomes full', t)
mv = T('you could move two logical shards', t)
upd = T('update the mapping between logical', t)
custom(t, 'anim', 'Flow', {'kicker': 'Growing without remapping everything', 'title': 'Move shards, update the mapping', 'nodes': [
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'x': 0.14, 'y': 0.2, 'at': t},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'x': 0.14, 'y': 0.75, 'at': t + 0.1},
    {'id': 's', 'label': 'Shards 7-8', 'icon': 'box', 'x': 0.5, 'y': 0.75, 'at': t + 0.2, 'moveTo': {'x': 0.86, 'y': 0.5, 'at': mv, 'dur': 1.0}},
    {'id': 'c', 'label': 'Server C', 'icon': 'db', 'x': 0.86, 'y': 0.5, 'w': 220, 'at': mv}],
    'edges': [{'from': 'b', 'to': 's'}, {'from': 's', 'to': 'c', 'at': mv + 1.0}],
    'notes': [{'text': 'only the mapping changes', 'at': upd, 'x': 0.5, 'y': 0.95, 'color': 'green', 'size': 28}]},
    transition='slide-up', sfx=sfx(('whoosh', mv), ('blip', upd)))

t = T('Instagram used PostgreSQL schemas', t)
v.talk(t, 'LOGICAL SHARDS LIVE IN POSTGRESQL SCHEMAS')

t = T("Don't tie your logical data", t)
beat(t, 'split', 'title', motion='split-words', kicker='A system design lesson', title='Don’t tie your data distribution to your server count.', transition='iris', sfx=sfx(('swell', t + 0.2)))

t = T('But even after solving', t)
v.talk(t)

# ───────────── Stage 6 ─────────────
t = T('So here comes the Stage 6', t)
v.paper_chapter(t, 6, 'Generating Unique IDs Across Multiple Databases', 'Stage 6', 'wipe')

t = T('You can create a table', t)
beat(t, 'explain', 'code', motion='type-code', fileName='schema.sql', code="CREATE TABLE photos (\n  id SERIAL PRIMARY KEY,\n  owner_id BIGINT,\n  caption TEXT\n);\n-- every new row:\n-- next available number", transition='slide-up', sfx=sfx(('blip', t + 0.5)))

t = T('But what happens when you have', t)
collide = T('with the same ID', t)
custom(t, 'explain', 'Flow', {'kicker': 'Two shards, two sequences', 'title': 'Both generate ID 1', 'nodes': [
    {'id': 'a', 'label': 'Server A', 'icon': 'db', 'x': 0.18, 'y': 0.3, 'at': t, 'tags': [{'text': 'photo → ID 1', 'at': T('might receive ID 1', t)}]},
    {'id': 'b', 'label': 'Server B', 'icon': 'db', 'x': 0.18, 'y': 0.75, 'at': t + 0.1, 'tags': [{'text': 'photo → ID 1', 'at': T('might also receive ID 1', t)}], 'failAt': collide}],
    'notes': [{'text': 'two different photos, same ID', 'at': collide + 0.3, 'x': 0.65, 'y': 0.5, 'color': 'red', 'size': 30}]},
    transition='iris', sfx=sfx(('pop', T('might receive ID 1', t)), ('shutter', collide)))

t = T('a custom 64-bit ID system', t)
custom(t, 'anim', 'IdBits', {'barAt': t + 0.3, 'timeAt': T('The first 41 bits', t), 'shardAt': T('The next 13 bits', t), 'seqAt': T('the final 10 bits represent', t)},
       transition='slide-up', sfx=sfx(('pop', T('The first 41 bits', t)), ('pop', T('The next 13 bits', t)), ('pop', T('the final 10 bits represent', t))))

t = T('Instagram generated these IDs directly', t)
custom(t, 'explain', 'Tiles', {'kicker': 'No extra service', 'title': 'Generated inside PostgreSQL itself', 'groups': [{'items': [
    {'text': 'PL/pgSQL, no separate service', 'icon': 'code', 'at': t + 0.3, 'checkAt': T('separate ID generation service', t)},
    {'text': 'IDs are roughly time-ordered', 'icon': 'clock', 'at': T('roughly time-ordered', t), 'checkAt': T('roughly time-ordered', t) + 0.6}]}]},
    transition='fade', sfx=sfx(('blip', T('separate ID generation service', t)), ('blip', T('roughly time-ordered', t) + 0.6)))

t = T('The application can use its shard', t)
custom(t, 'explain', 'Flow', {'kicker': 'Routing a request', 'title': 'Shard ID → physical server', 'nodes': [
    {'id': 'id', 'label': 'Generated ID', 'sub': 'shard bits', 'icon': 'code', 'x': 0.14, 'y': 0.5, 'at': t},
    {'id': 'map', 'label': 'Shard mapping', 'icon': 'gear', 'x': 0.5, 'y': 0.5, 'at': t + 0.3},
    {'id': 'srv', 'label': 'Physical server', 'icon': 'db', 'logo': 'postgres', 'x': 0.86, 'y': 0.5, 'at': T('that logical shard', t)}],
    'edges': [{'from': 'id', 'to': 'map'}, {'from': 'map', 'to': 'srv'}]},
    transition='iris', sfx=sfx(('pop', T('that logical shard', t))))

t = T("And that's a pretty elegant", t)
v.talk(t)

# ───────────── The Result ─────────────
t = T('PostgreSQL Kept Scaling Now', t)
custom(t, 'anim', 'Ladder', {'step': 4, 'title': 'From one machine to a real architecture', 'items': [
    {'text': 'Multiple app servers', 'icon': 'server', 'at': t + 0.2},
    {'text': 'Caching layers', 'icon': 'bolt', 'at': t + 0.4},
    {'text': 'Read replicas', 'icon': 'db', 'at': t + 0.6},
    {'text': 'Thousands of logical shards', 'icon': 'gear', 'at': t + 0.8}]},
    transition='fade', sfx=sfx(('pop', t + 0.2), ('pop', t + 0.4), ('pop', t + 0.6), ('pop', t + 0.8)))

t = T('At that point, they reported', t)
beat(t, 'anim', 'stat', motion='count-up', kicker='December 2012', prefix='>', value=25, suffix=' uploads/s', label='and 90 likes every second', transition='iris', sfx=sfx(('blip', T('25 photo uploads', t))))

t = T('PostgreSQL was still their primary', t)
v.talk(t)

t = T('They introduced other technologies', t)
cass = T('systems like Cassandra', t)
custom(t, 'explain', 'Tiles', {'kicker': 'Still, PostgreSQL stayed primary', 'title': 'New tools for specific workloads', 'groups': [{'items': [
    {'text': 'Cassandra for specific workloads', 'icon': 'db', 'logo': 'mongodb', 'at': cass},
    {'text': 'PostgreSQL stayed the primary database', 'icon': 'db', 'logo': 'postgres', 'at': cass + 0.8, 'color': 'green'}]}]},
    transition='fade', sfx=sfx(('pop', cass)))

t = T("It's that you don't always need", t)
beat(t, 'split', 'title', motion='blur-in', kicker='The real lesson', title='You don’t need to replace your tech just because you’re growing.', transition='iris', sfx=sfx(('swell', t + 0.2)))

t = T('understand your bottleneck', t)
v.talk(t)

# ───────────── Conclusion ─────────────
t = T('Conclusion So, what can we learn', t)
v.paper_recap(t, ['start simple', 'understand database connections', 'separate reads from writes', 'vertical partitioning', 'horizontal partitioning', 'generate IDs when working with distributed'])

t = T('But perhaps the biggest lesson', t)
beat(t, 'split', 'title', motion='split-words', kicker='The biggest lesson', title='Don’t look for a new database — find the real cause.', transition='fade', sfx=sfx(('swell', t + 0.2)))

t = T('First, find out exactly', t)
v.talk(t, transition='iris')

t = T('If you enjoyed this video', t)
custom(t, 'talk', 'Subscribe', {'subAt': T('like and subscribe', t), 'askAt': T('let me know in the comments', t), 'byeAt': T('Thank you so much', t),
    'question': 'Which part of Instagram’s architecture did you find the most interesting?'}, transition='fade',
    sfx=sfx(('pop', T('like and subscribe', t)), ('blip', T('like and subscribe', t) + 1.4), ('pop', T('let me know in the comments', t))))

v.save(logos=[('django', 'django'), ('amazon ec2', 'aws'), ('memcached', 'redis'), ('cassandra', 'mongodb'), ('postgresql', 'postgres')],
       face={'focusX': 0.47, 'focusY': 0.38})
