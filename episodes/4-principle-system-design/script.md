# 4 System Design Principles Every Developer Should Know

System design is something that a lot of developers, especially beginners, struggle with. And honestly, one of the biggest reasons is that they don't always know how to approach a problem or decide which solution makes the most sense.

There are usually multiple ways to solve the same problem. But knowing which approach to choose, when to use a particular technology, and how to build something that can actually scale is what makes the difference.

I'm Adil, a software developer. I've worked with several companies across the world, and I've also been involved in building products that serve thousands of users.

So, in this video, I want to share four practical system design principles that I've learned and applied while building real-world applications.

We'll talk about scaling your infrastructure, handling failures, optimizing costs, and making better architectural decisions as your application grows.

Let's get started.

## Principle 1: Keep Your Architecture Simple

One thing I've noticed is that developers often introduce too many technologies into their projects, even when they don't really need them.

We love trying new tools.

Let's add Redis for caching. Maybe DynamoDB for some data. Kafka for background jobs. And perhaps another service to handle something else.

Everything looks great when you're designing the architecture.

But managing all these services in production is a completely different story.

Every service you add is another thing you need to monitor, maintain, and troubleshoot.

And things will eventually break. Servers go down, networks fail, and even managed services have outages.

So, before adding another service to your architecture, ask yourself one simple question:

Can I handle this with something I already have?

Let's take a practical example.

Imagine your backend is receiving around 500 requests per second during peak hours, and you need to implement rate limiting.

The first thing that might come to your mind is Redis.

You set up a Redis cluster, connect it to your backend, and start storing request counts.

But wait. If you're already using PostgreSQL, do you really need another service for this?

PostgreSQL has a feature called Unlogged Tables.

Normally, PostgreSQL writes database changes to something called the Write-Ahead Log, or WAL. This helps it recover data if the database crashes.

Unlogged tables skip that process, which makes writes faster.

There's one trade-off, though. If PostgreSQL restarts unexpectedly, the data inside those tables gets cleared.

But think about rate limiting. If your server restarts and you lose a few seconds of request counts, is that really a big problem?

Probably not.

For a moderate workload, PostgreSQL might be perfectly capable of handling those operations.

And just like that, you may not need another Redis cluster.

Less infrastructure to manage, fewer things to monitor, and one less monthly bill.

The same idea applies to background jobs.

If you're processing around 30 to 50 jobs per second, you probably don't need Kafka or RabbitMQ right away.

You can build a simple job queue directly inside PostgreSQL using `FOR UPDATE SKIP LOCKED`.

This allows multiple workers to pick up different jobs safely without processing the same job at the same time.

Now, I'm not saying Redis, Kafka, or RabbitMQ are bad technologies.

They're great tools.

But use them when you actually need them, not just because someone mentioned them in a system design tutorial.

When your workload grows and your existing setup starts becoming a bottleneck, that's the time to introduce something better.

Until then, keep things simple.

## Principle 2: Find and Fix Single Points of Failure

Let's talk about something that's extremely important in production: Single Points of Failure, also known as SPOFs.

A single point of failure is basically one component that can bring down your entire application if it stops working.

And as a backend developer, you need to think about these things before they become real problems.

Let's walk through a typical production architecture.

First, the load balancer.

Let's say all your incoming traffic goes through Cloudflare's load balancer.

This gives you a reliable entry point for your application, along with other edge networking features.

Second, your application servers.

Behind the load balancer, you have multiple virtual machines running your backend.

Now, imagine one server is powerful enough to handle all your traffic.

Does that mean you should run only one server?

Absolutely not.

Because if that machine goes down, your entire application goes down with it.

Instead, run at least two or three application servers, depending on your workload.

Configure health checks so that if one server becomes unhealthy, traffic can automatically move to the others.

Your users might not even notice that one of your servers has failed.

Third, your database connection pooler.

This is something developers sometimes overlook.

Imagine you have three application servers, and all of them connect to PostgreSQL through a single PgBouncer instance.

Your application servers are redundant. Everything looks good.

But what happens if that one PgBouncer instance crashes?

All three application servers suddenly lose their database connections.

Your entire application can become unavailable even though your application servers are still running.

So, if your connection pooler is critical to your architecture, make sure it doesn't become another single point of failure.

Fourth, your database.

This is probably the most important part of the entire setup.

If you're using a managed database, make sure High Availability is enabled when your application requires it.

With a properly configured HA setup, you have a standby database ready to take over if the primary database fails.

Depending on the provider and configuration, automatic failover can take seconds or minutes.

Of course, you don't have to make everything redundant from day one.

But you should always know which component can bring down your application.

And if you can't afford redundancy yet, at least make sure you can replace that component quickly.

The goal isn't to build an architecture where nothing can ever fail.

The goal is to make sure one failure doesn't bring everything down.

## Principle 3: Upgrade Your Architecture as You Grow

One of the biggest mistakes developers make is designing their application for millions of users before they even have a hundred.

You don't need a Google-scale architecture for a project that has ten users.

Your architecture should grow with your application.

Let's break this down into a few stages.

### At around 10 requests per second
Keep everything simple.

One application server connected directly to your database might be more than enough.

Focus on building features, improving the product, and getting your first users.

Don't waste time solving problems you don't have.

### At around 100 requests per second
Now you can start using Cloudflare in front of your application.

You get features like SSL, DDoS protection, caching, and rate limiting without having to build everything yourself.

### At around 1,000 requests per second
This is where availability becomes more important.

You can introduce multiple application servers behind a load balancer.

Even if one server is powerful enough to handle all your traffic, having multiple servers protects you against individual machine failures.

### At around 10,000 requests per second
Now it's probably time to look at more advanced infrastructure.

You might need dedicated caching layers, database read replicas, better connection pooling, and horizontal autoscaling.

At this stage, database performance becomes increasingly important.

### At around 100,000 requests per second
Now you're dealing with a completely different level of infrastructure.

Small performance improvements can make a huge difference to your monthly bills.

You might need to optimize your database architecture, reduce unnecessary network calls, and rewrite some performance-critical services in languages like Go or Rust.

---

But remember, these numbers are just examples. There is no universal rule that says you need Redis at 1,000 requests per second or Rust at 100,000.

Your actual requirements depend on your workload, hardware, database queries, and application design.

And this brings me to another important point.

Don't just guess when it's time to upgrade.

Keep an eye on your metrics.

Know your peak requests per second, database CPU usage, memory consumption, p99 latency, and slowest database queries.

When those numbers start showing that your current architecture is struggling, that's when you should start making changes.

Build for your current requirements, but keep your architecture ready for future growth.

## Principle 4: Don't Depend Too Much on Managed Services

Let's talk about cloud providers.

AWS, Google Cloud, and Azure offer hundreds of different services.

But if you look at the bigger picture, most applications fundamentally need three things:

Compute, storage, and networking.

You can build a huge number of applications using just these building blocks.

So why do cloud providers offer so many additional services?

Because they make development and infrastructure management easier.

But there's another side to this.

The more you depend on provider-specific services, the harder it can become to move your application somewhere else.

This is called vendor lock-in.

For example, if your application runs on standard virtual machines or containers, moving to another cloud provider is usually much easier.

But if your entire application depends on proprietary serverless functions, triggers, and cloud-specific integrations, migrating can become a much bigger project.

Imagine another provider offers you thousands of dollars in startup credits.

You might want to move your infrastructure there to save money.

But if your entire codebase is tightly connected to your current provider, that migration could take weeks or even months.

That's why I prefer keeping the core application infrastructure as portable as possible.

Now, don't misunderstand me.

I'm not saying you should self-host everything.

There are a few things I'd rather pay someone else to manage.

1. **Databases:** PostgreSQL, Redis, and even vector databases. Running a highly available database in production requires a lot of experience. You have to think about backups, replication, monitoring, recovery, and hardware failures. Unless you have a dedicated team for database operations, a managed database can save you a lot of time and trouble.
2. **Cron jobs and schedulers:** Your monitoring and recovery systems shouldn't completely depend on the infrastructure they're supposed to monitor. Imagine your main application cluster goes down, and the script responsible for checking its health is running inside that same cluster. That script goes down too. That's why I prefer keeping critical monitoring and scheduling systems independent of the main application infrastructure.
3. **Edge networking:** Things like load balancers, DDoS protection, and Web Application Firewalls. For public-facing applications, having a global network handle malicious traffic before it reaches your servers is extremely valuable.

These are areas where managed services can make a lot of sense.

But for your actual application compute, standard VMs and containers can give you more control and flexibility.

You also have more freedom to compare providers and move when your requirements change.

The idea is simple: use managed services where they provide real value, but don't make your entire application dependent on one provider without a good reason.

## Conclusion

So, let's quickly go through everything we discussed today.

- **First, keep your architecture simple.** Don't introduce new services unless you actually need them.
- **Second, identify single points of failure.** Make sure one server or service going down doesn't take your entire application offline.
- **Third, upgrade your architecture as your application grows.** Don't build for millions of users when you haven't even reached a thousand.
- **And finally, be careful with managed services.** Use them where they make your life easier, but keep your core infrastructure as portable as possible.

Remember, good system design isn't about using the most technologies or having the most complicated architecture.

It's about making the right decisions for the problems you're actually trying to solve.

If you enjoyed this video, make sure to like and subscribe to the channel.

And let me know in the comments: What's one infrastructure decision you would make differently after watching this video?

Thank you so much for watching.

I'll see you in the next one!
