How Instagram Scaled to Billions of Users Using PostgreSQL








Script:


Instagram is one of the largest social media platforms in the world today, serving billions of users.


But here's something interesting.


Instagram didn't start with a massive infrastructure running across hundreds of servers. In its early days, the entire application was running on a single machine, with PostgreSQL as its primary database.


And as the platform started growing, they faced one scaling problem after another.


Their servers couldn't handle the traffic. Database connections became a problem. Read requests started putting too much pressure on the database. And eventually, even the biggest available database machine wasn't enough.


But instead of immediately switching to a completely different database technology, Instagram kept finding ways to improve PostgreSQL.


They went through several stages of scaling, and some of the solutions they came up with are still worth learning from today.


I'm Adil, a software developer. I've worked with several companies across the world, and I've also been involved in building products that serve thousands of users.


In this video, I want to walk you through Instagram's scaling journey and explain how they solved these problems step by step.


Let's start from the beginning.


Stage 1: The First Server Couldn't Handle the Traffic


When Instagram was first being developed, the engineering team kept things pretty simple.


They had a Django application, PostgreSQL as their database, and the entire setup was running on a single physical machine.


And this wasn't even a particularly powerful machine.


In one of his engineering presentations, Instagram co-founder Mike Krieger mentioned that the machine was less powerful than his MacBook Pro.


But that was enough for an early-stage application.


They didn't need a complicated architecture. They just needed something that worked.


Then came October 2010.


Instagram launched, and within the first 24 hours, around 25,000 people signed up.


That's a massive number of users for a newly launched application.


And suddenly, the infrastructure started struggling.


The server was receiving far more traffic than the team had expected. Requests were failing, the application was returning errors, and the team had to start fixing production issues almost immediately.


Interestingly, not every problem was related to the database.


Some of the early issues were surprisingly simple, including Django generating unnecessary errors when the application couldn't find a favicon.


They also had to deal with operating system limits, memory usage, and application server configuration.


This is an important lesson.


When your application starts receiving more traffic, your first bottleneck isn't necessarily your database or your application code.


Sometimes, it's something as simple as an operating system limit or a badly configured server.


Eventually, Instagram moved its infrastructure to Amazon EC2.


EC2 allowed them to run their application on cloud-based virtual machines and increase their server capacity as needed.


This gave them much more flexibility than relying on a single physical machine.


But moving to the cloud was only the beginning.


As Instagram continued growing, the next problem started appearing.


Stage 2: Too Many Database Connections


As the application grew, Instagram needed more application servers to handle incoming requests.


And that introduced a new problem.


Think about how a typical backend application communicates with PostgreSQL.


Your application server receives a request, performs some database queries, gets the result, and sends a response back to the user.


Now imagine running multiple application servers.


Each server creates database connections to perform its work.


And as you increase the number of servers, the total number of database connections can grow very quickly.


Here's the problem with PostgreSQL.


Unlike some database systems that use a different connection-handling model, PostgreSQL normally creates a separate server process for each client connection.


That process consumes memory and other system resources.


So, imagine you have ten application servers, and each one opens a large number of database connections.


Suddenly, PostgreSQL has to manage hundreds or even thousands of connections.


Most of those connections might not even be doing anything at a particular moment.


They're simply sitting there waiting for the next query.


And that's a huge waste of resources.


So, what can you do?


Instead of allowing every application server to maintain its own large number of direct database connections, you introduce something called a connection pooler.


One popular solution is PgBouncer.


Think of PgBouncer as a middle layer between your application servers and PostgreSQL.


Your application servers connect to PgBouncer, and PgBouncer manages a smaller pool of actual PostgreSQL connections.


When an application needs to execute a query, PgBouncer assigns it an available database connection.


Once the query is finished, that connection can be reused by another request.


So, instead of opening thousands of actual PostgreSQL connections, you can handle a much larger number of application requests using a controlled pool of database connections.


This is called connection pooling.


And it's particularly useful when you're running multiple application servers.


The important thing here is that adding more application servers doesn't mean you should keep increasing your database connections without limits.


Sometimes, you need to manage how those servers communicate with your database more efficiently.


Stage 3: Too Many Reads Were Slowing Down the Database


Now let's move to another problem.


Think about how Instagram works.


You open the application, refresh your feed, scroll through photos, open someone's profile, and check their posts.


Most of these operations involve reading data.


And this is where things get interesting.


For a social media platform, reads can be much more frequent than writes.


One user might upload a photo, but thousands of other users might view that same photo.


So, even if your application isn't receiving that many new uploads, the number of database read operations can become enormous.


Initially, all these operations go to the same primary PostgreSQL database.


And as traffic grows, that database has to handle both reads and writes.


Eventually, read operations start consuming a large portion of its resources.


Now, here's one way to solve this problem.


Instead of sending every read request to the primary database, you can introduce read replicas.


A read replica is basically another database server that maintains a copy of the primary database.


The primary database handles writes, and those changes are continuously replicated to the other database servers.


Your application can then send read queries to these replicas instead of sending everything to the primary.


For example, when a user uploads a photo, the write goes to the primary database.


But when another user opens a profile or requests some existing data, that read can be handled by a replica.


This distributes the read workload across multiple database servers.


Of course, replicas aren't always perfectly up to date.


There can be a small replication delay, so your application needs to consider that when reading data immediately after a write.


But for many read-heavy operations, this approach works extremely well.


And Instagram also made use of caching.


One technology they used was Memcached.


Here's the idea.


Imagine thousands of users are requesting the same popular photo or the same frequently accessed data.


Without caching, your application might execute the same database query over and over again.


But do you really need to ask the database for the same information every single time?


Probably not.


Instead, you can store frequently accessed data in memory.


When a request comes in, your application first checks the cache.


If the data is available, it returns the cached result.


If it's not available, the application fetches it from the database and stores it in the cache for future requests.


This reduces repeated database queries and helps improve response times.


So now Instagram had multiple ways to handle database reads:


Read replicas to distribute database queries, and caching to avoid repeating queries unnecessarily.


But there was still a problem.


Read replicas help with reads.


Caching helps reduce reads.


But what happens when the primary database itself starts struggling with writes and the total amount of stored data?


That's where the next stage begins.


Stage 4: The Photos Table Became Too Large


As Instagram grew, the amount of data it was storing increased rapidly.


And one of the biggest parts of that data was related to photos.


Now, here's something important.


Instagram doesn't necessarily store the actual image files directly inside PostgreSQL.


The original image files are handled separately.


The database stores information about those photos, such as their IDs, ownership, captions, and other metadata.


And as more users uploaded photos, this metadata table kept growing.


Eventually, Instagram decided to separate the photo-related data from the rest of its application data.


This approach is called vertical partitioning.


Let me explain.


Imagine your original database contains tables for users, comments, likes, photos, and other application data.


Everything lives inside the same database.


Now, suppose the photos-related tables are growing much faster than everything else.


Instead of keeping all these tables on the same database server, you can move the photo-related tables to a separate database.


So now you have something like this:


Your main database handles users and other application data.


A separate database handles photo-related data.


Your application simply decides which database to use based on the type of data it's accessing.


Instagram used Django's database routing capabilities to make this easier.


For example, when the application needs photo-related data, it routes the query to the photo database.


And when it needs user-related data, it goes to the main database.


This reduces the pressure on the original database and allows different parts of the system to scale independently.


But this solution didn't last forever.


The photo database continued growing.


According to Mike Krieger's 2012 presentation, the photo database eventually grew beyond 60 GB.


And here's where they hit an interesting limitation.


At that time, the largest EC2 machine they were considering had around 68 GB of RAM.


Think about that.


Their database was already getting close to the memory capacity of the largest machine available to them.


They couldn't simply keep upgrading the server forever.


At some point, one machine was no longer enough.


So, they needed a different approach.


Stage 5: One Database Wasn't Enough — Sharding


Now comes one of the most important parts of Instagram's scaling journey.


They needed to distribute their data across multiple database servers.


This technique is called database sharding.


Let's understand how it works.


Imagine you have a database containing photos from millions of users.


Instead of keeping all those photos on one database server, you divide the data into smaller groups and distribute those groups across multiple machines.


For example, you could divide users based on their IDs.


Users with certain IDs go to one database, while other users go to another database.


This way, each database is responsible for only a portion of the total data.


But there's a problem with this approach.


Let's say you have two database servers.


You distribute your users between them.


Now, a few months later, one database starts running out of storage or memory.


So, you decide to add another database server.


What happens now?


If your sharding strategy is based directly on the number of physical servers, adding another server can change the mapping of user IDs to databases.


That means you may have to redistribute a huge amount of existing data.


And moving that much data between database servers is expensive and complicated.


You don't want to do that every time you add another machine.


Instagram came up with a clever solution.


Instead of creating only a few fixed shards based on the number of physical servers, they created thousands of smaller logical shards.


Let me explain the difference.


A physical shard is an actual database server.


A logical shard is simply a smaller partition of your data.


Instagram created thousands of logical shards and mapped them to a much smaller number of physical database servers.


For example, imagine you have eight logical shards but only two physical database servers.


You could map the first four logical shards to Server A and the remaining four to Server B.


Now, what happens when Server B becomes full?


You can move some of its logical shards to a new database server.


For example, you could move two logical shards from Server B to Server C.


And then update the mapping between logical shards and physical servers.


Your application can continue routing requests to the correct database using this mapping.


The important part is that you don't have to redistribute all your users or recalculate the entire sharding strategy.


You're simply moving selected logical shards between physical machines.


Instagram used PostgreSQL schemas to organize these logical shards.


Each logical shard could have its own set of tables inside a PostgreSQL schema.


This made it easier to manage and move data between database servers.


And this is a really important system design lesson.


Don't tie your logical data distribution directly to the number of physical servers you currently have.


By creating more logical shards than physical machines, you give yourself much more flexibility when your infrastructure grows.


But even after solving the storage and distribution problem, Instagram had one more challenge.


And this one was particularly interesting.


Stage 6: Generating Unique IDs Across Multiple Databases


Remember how PostgreSQL normally generates IDs?


You create a table, define an auto-incrementing primary key, and every new row gets the next available number.


For example:


Your first photo gets ID 1.


The next one gets ID 2.


Then ID 3, and so on.


This works perfectly fine when all your data is stored in one database.


But what happens when you have multiple database shards?


Imagine you have two database servers.


Both servers have their own auto-incrementing sequences.


The first photo inserted into Server A might receive ID 1.


And the first photo inserted into Server B might also receive ID 1.


Now you have two completely different photos with the same ID.


That's a problem.


Your application needs a way to generate unique IDs across all database servers without constantly asking one central server to generate them.


Instagram came up with a very interesting solution.


They designed a custom 64-bit ID system.


And the clever part is that they divided those 64 bits into three separate sections.


Let's break it down.


The first 41 bits represent time.


More specifically, the number of milliseconds since a custom starting date, also known as an epoch.


This means the ID contains information about when the record was created.


The next 13 bits represent the logical shard ID.


This tells the application which logical shard generated that ID.


Since 13 bits can represent up to 8,192 different values, there's plenty of room for thousands of logical shards.


And the final 10 bits represent a sequence number.


This is used to generate multiple unique IDs within the same shard and millisecond.


Ten bits provide 1,024 possible sequence values.


So, a single logical shard can generate up to 1,024 IDs per millisecond using this scheme.


Now, let's put everything together.


When a new photo is inserted, the database generates an ID containing three pieces of information:


When the photo was created.


Which logical shard created it.


And its sequence number.


And here's another interesting detail.


Instagram generated these IDs directly inside PostgreSQL using PL/pgSQL, PostgreSQL's internal programming language.


They didn't need to introduce a completely separate ID generation service.


This was important because they wanted to avoid adding more infrastructure and more things that could fail.


And because the timestamp occupies the most significant bits, the IDs are roughly time-ordered.


That means newer records generally have larger IDs.


So, sorting by ID can also be useful when retrieving newer records.


But there's one thing worth understanding.


The shard ID inside the generated ID identifies the logical shard, not necessarily the physical server.


The application can use its shard mapping to determine which physical database currently holds that logical shard.


This gives Instagram a way to generate unique IDs across multiple databases while keeping the routing information inside the ID itself.


And that's a pretty elegant solution.


The Result: PostgreSQL Kept Scaling


Now, let's look at the bigger picture.


Instagram went from running its entire application on a single machine to operating an architecture with multiple application servers, caching layers, read replicas, and thousands of logical database shards.


And they didn't have to throw away PostgreSQL to get there.


In December 2012, Instagram's engineering team published an article explaining their sharding and ID generation approach.


At that point, they reported handling more than 25 photo uploads and 90 likes every second.


And the interesting thing is that PostgreSQL was still their primary database.


Of course, Instagram's infrastructure continued evolving over the years. They introduced other technologies for specific workloads, including systems like Cassandra.


But the important lesson isn't that PostgreSQL can solve every database problem.


It's that you don't always need to replace your existing technology just because your application is growing.


Sometimes, the real solution is to understand your bottleneck and improve the way you're using the tools you already have.


Conclusion


So, what can we learn from Instagram's scaling journey?


First, start simple. You don't need a complicated infrastructure when you're building your first version.


Second, understand database connections. Adding more application servers without managing database connections properly can create another bottleneck.


Third, separate reads from writes when your workload requires it. Read replicas and caching can significantly reduce the pressure on your primary database.


Fourth, understand the difference between vertical partitioning and horizontal partitioning.


Vertical partitioning separates different types of data.


Horizontal partitioning, or sharding, distributes similar data across multiple database servers.


And finally, think carefully about how you generate IDs when working with distributed databases.


Instagram's 64-bit ID system is a great example of solving multiple problems with one relatively simple design.


But perhaps the biggest lesson from this entire story is this:


Don't look for a new database just because your current database is struggling. First, find out exactly what's causing the problem.


It might be your connections, your read queries, your indexes, your storage, or the way you're distributing your data.


And once you understand the actual bottleneck, you can choose the right solution.


That's what good system design is all about.


If you enjoyed this video, make sure to like and subscribe to Programming with Adil.


And let me know in the comments: Which part of Instagram's architecture did you find the most interesting?


Thank you so much for watching.


I'll see you in the next one!